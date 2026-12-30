import { useRef, useState } from "react";
import { FileUp, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";

const normalize = (value: string) => value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim().toLowerCase();
const aliases: Record<string, string> = { nombre: "name", producto: "name", name: "name", sku: "sku", codigo: "sku", codigo_producto: "sku", descripcion: "description", description: "description", precio: "price", price: "price", stock: "stock", existencia: "stock", categoria: "category", category: "category", imagen: "imageUrl", image: "imageUrl", imageurl: "imageUrl", activo: "isActive", estado: "isActive" };
function parseLine(line: string, delimiter: string) { const cells: string[] = []; let current = ""; let quoted = false; for (let i = 0; i < line.length; i++) { const char = line[i]; if (char === '"' && line[i + 1] === '"') { current += '"'; i++; } else if (char === '"') quoted = !quoted; else if (char === delimiter && !quoted) { cells.push(current.trim()); current = ""; } else current += char; } cells.push(current.trim()); return cells; }
function parseNumber(value: string | undefined) { if (!value?.trim()) return undefined; const normalized = value.replace(/\s/g, "").includes(",") ? value.replace(/\./g, "").replace(",", ".") : value.replace(/,/g, ""); const number = Number(normalized); return Number.isFinite(number) ? Math.round(number) : undefined; }
function parseBoolean(value: string | undefined) { if (!value?.trim()) return undefined; return !["0", "no", "false", "inactivo", "inactive"].includes(normalize(value)); }

export default function BulkProductImport() {
  const inputRef = useRef<HTMLInputElement>(null);
  const utils = trpc.useUtils();
  const [fileName, setFileName] = useState("");
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<Array<{ rowNumber: number; message: string }>>([]);
  const importProducts = trpc.products.bulkImport.useMutation({ onSuccess: result => { void utils.products.listMine.invalidate(); void utils.products.mineSummary.invalidate(); void utils.inventory.overview.invalidate(); void utils.inventory.summary.invalidate(); setMessage(`Importación terminada: ${result.created} creados, ${result.updated} actualizados y ${result.errors.length} con error.`); setErrors(result.errors); } });
  const handleFile = async (file?: File) => {
    if (!file) return;
    setFileName(file.name); setMessage(""); setErrors([]);
    const text = await file.text(); const lines = text.replace(/^\uFEFF/, "").split(/\r?\n/).filter(line => line.trim());
    if (lines.length < 2) { setMessage("El archivo debe incluir encabezados y al menos una fila."); return; }
    const delimiter = (lines[0].match(/\t/g)?.length ?? 0) > (lines[0].match(/,/g)?.length ?? 0) ? "\t" : ",";
    const headers = parseLine(lines[0], delimiter).map(header => aliases[normalize(header)] ?? normalize(header));
    if (!headers.includes("name")) { setMessage("Falta la columna obligatoria nombre/name."); return; }
    const items = lines.slice(1, 1001).map((line, index) => { const values = parseLine(line, delimiter); const row: Record<string, string> = {}; headers.forEach((header, column) => { row[header] = values[column] ?? ""; }); return { rowNumber: index + 2, name: row.name ?? "", sku: row.sku || undefined, description: row.description || undefined, price: parseNumber(row.price), stock: parseNumber(row.stock), category: row.category || undefined, imageUrl: row.imageUrl || undefined, isActive: parseBoolean(row.isActive) }; });
    await importProducts.mutateAsync({ items });
  };
  return <Card className="mb-6"><CardHeader><CardTitle className="flex items-center gap-2"><FileUp className="h-5 w-5" />Importación masiva</CardTitle><CardDescription>Sube un CSV o TSV de hasta 1.000 filas. Encabezados admitidos: nombre, sku, descripción, precio, stock, categoría, imagen y activo. Para crear se requieren nombre, precio y categoría.</CardDescription></CardHeader><CardContent className="space-y-3"><input ref={inputRef} type="file" accept=".csv,.tsv,text/csv,text/tab-separated-values" className="hidden" onChange={event => void handleFile(event.target.files?.[0])} /><Button variant="outline" disabled={importProducts.isPending} onClick={() => inputRef.current?.click()}>{importProducts.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <FileUp className="mr-2 h-4 w-4" />}Seleccionar CSV/TSV</Button>{fileName && <span className="ml-3 text-sm text-slate-600">{fileName}</span>}<p className="text-xs text-slate-500">Ejemplo: <code>nombre,sku,precio,stock,categoria,activo</code>. Si existe el SKU, se actualiza; sin SKU se busca por nombre. Las celdas vacías conservan el valor actual.</p>{message && <p className="rounded-lg bg-blue-50 p-3 text-sm text-blue-800">{message}</p>}{errors.length > 0 && <div className="max-h-40 overflow-auto rounded-lg bg-red-50 p-3 text-sm text-red-800"><p className="font-semibold">Errores por fila</p>{errors.map(error => <div key={`${error.rowNumber}-${error.message}`}>Fila {error.rowNumber}: {error.message}</div>)}</div>}</CardContent></Card>;
}
