import { useMemo, useRef, useState } from "react";
import { Download, Eye, EyeOff, FileUp, Loader2, Package, Pencil, Plus, Search } from "lucide-react";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

type Form = { name: string; sku: string; description: string; categoryId: string; unit: string; imageUrl: string; isActive: boolean };
type CatalogProduct = { id: number; categoryId: number; categoryName: string | null; sku: string | null; name: string; description: string | null; unit: string; imageUrl: string | null; isActive: number };
const emptyForm: Form = { name: "", sku: "", description: "", categoryId: "", unit: "unidad", imageUrl: "", isActive: true };
const normalize = (value: string) => value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim().toLowerCase();
const aliases: Record<string, string> = { nombre: "name", producto: "name", name: "name", sku: "sku", codigo: "sku", codigo_producto: "sku", descripcion: "description", description: "description", unidad: "unit", unit: "unit", categoria: "category", category: "category", imagen: "imageUrl", image: "imageUrl", imageurl: "imageUrl", activo: "isActive", estado: "isActive" };

function parseLine(line: string, delimiter: string) {
  const cells: string[] = [];
  let current = "";
  let quoted = false;
  for (let index = 0; index < line.length; index++) {
    const char = line[index];
    if (char === '"' && line[index + 1] === '"') { current += '"'; index++; }
    else if (char === '"') quoted = !quoted;
    else if (char === delimiter && !quoted) { cells.push(current.trim()); current = ""; }
    else current += char;
  }
  cells.push(current.trim());
  return cells;
}

function parseBoolean(value: string | undefined): boolean | undefined {
  if (!value?.trim()) return undefined;
  return !["0", "no", "false", "inactivo", "inactive"].includes(normalize(value));
}

function delimiterCount(line: string, delimiter: string) {
  let quoted = false;
  let count = 0;
  for (const char of line) {
    if (char === '"') quoted = !quoted;
    else if (char === delimiter && !quoted) count++;
  }
  return count;
}

export default function GlobalCatalogProducts() {
  const inputRef = useRef<HTMLInputElement>(null);
  const utils = trpc.useUtils();
  const productsQuery = trpc.admin.catalogProducts.useQuery();
  const categoriesQuery = trpc.admin.categories.useQuery();
  const products = (productsQuery.data ?? []) as CatalogProduct[];
  const categories = categoriesQuery.data ?? [];
  const [form, setForm] = useState<Form>(emptyForm);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [search, setSearch] = useState("");
  const [fileName, setFileName] = useState("");
  const [importResult, setImportResult] = useState<{ created: number; updated: number; errors: Array<{ rowNumber: number; message: string }> } | null>(null);
  const refresh = async () => { await utils.admin.catalogProducts.invalidate(); };
  const create = trpc.admin.createCatalogProduct.useMutation({
    onSuccess: async () => { setForm(emptyForm); setEditingId(null); await refresh(); toast.success("Producto agregado al catálogo global"); },
    onError: error => toast.error(error.message),
  });
  const update = trpc.admin.updateCatalogProduct.useMutation({
    onSuccess: async () => { setForm(emptyForm); setEditingId(null); await refresh(); toast.success("Producto de catálogo actualizado"); },
    onError: error => toast.error(error.message),
  });
  const setActive = trpc.admin.setCatalogProductActive.useMutation({
    onSuccess: async () => { await refresh(); toast.success("Estado del producto actualizado"); },
    onError: error => toast.error(error.message),
  });
  const importProducts = trpc.admin.importCatalogProducts.useMutation({
    onSuccess: async result => { setImportResult(result); await refresh(); toast.success(`Importación: ${result.created} creados, ${result.updated} actualizados y ${result.errors.length} con error`); },
    onError: error => toast.error(error.message),
  });
  const filteredProducts = useMemo(() => {
    const query = normalize(search);
    return products.filter(product => !query || product.name.toLowerCase().includes(query) || (product.sku ?? "").toLowerCase().includes(query) || (product.categoryName ?? "").toLowerCase().includes(query));
  }, [products, search]);

  const submit = () => {
    const categoryId = Number(form.categoryId);
    if (!form.name.trim() || !categoryId) { toast.error("Completa el nombre y selecciona una categoría global"); return; }
    const input = { name: form.name.trim(), sku: form.sku.trim(), description: form.description.trim(), categoryId, unit: form.unit.trim() || "unidad", imageUrl: form.imageUrl.trim(), isActive: form.isActive };
    if (editingId === null) create.mutate(input);
    else update.mutate({ ...input, id: editingId });
  };

  const editProduct = (product: CatalogProduct) => {
    setEditingId(product.id);
    setForm({ name: product.name, sku: product.sku ?? "", description: product.description ?? "", categoryId: String(product.categoryId), unit: product.unit || "unidad", imageUrl: product.imageUrl ?? "", isActive: product.isActive === 1 });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleFile = async (file?: File) => {
    if (!file) return;
    setFileName(file.name);
    setImportResult(null);
    const text = (await file.text()).replace(/^\uFEFF/, "");
    const lines = text.split(/\r?\n/).filter(line => line.trim());
    if (lines.length < 2) { toast.error("El archivo debe incluir encabezados y al menos una fila"); return; }
    if (lines.length > 1001) { toast.error("El archivo supera el límite de 1.000 filas"); return; }
    const firstLine = lines[0];
    const delimiter = delimiterCount(firstLine, "\t") > delimiterCount(firstLine, ",") ? "\t" : ",";
    const headers = parseLine(firstLine, delimiter).map(header => aliases[normalize(header)] ?? normalize(header));
    if (!headers.includes("name")) { toast.error("Falta la columna obligatoria nombre/name"); return; }
    const items = lines.slice(1).map((line, index) => {
      const values = parseLine(line, delimiter);
      const row: Record<string, string> = {};
      headers.forEach((header, column) => { row[header] = values[column] ?? ""; });
      return { rowNumber: index + 2, name: row.name ?? "", sku: row.sku || undefined, description: row.description || undefined, unit: row.unit || undefined, category: row.category || undefined, imageUrl: row.imageUrl || undefined, isActive: parseBoolean(row.isActive) };
    });
    await importProducts.mutateAsync({ items });
  };

  const downloadTemplate = () => {
    const csv = "nombre,sku,descripcion,unidad,categoria,imagen,activo\nYerba mate,SKU-001,Paquete de yerba,paquete,Bebidas,,si\n";
    const url = URL.createObjectURL(new Blob([`\uFEFF${csv}`], { type: "text/csv;charset=utf-8" }));
    const anchor = document.createElement("a"); anchor.href = url; anchor.download = "plantilla-catalogo-global.csv"; anchor.click(); URL.revokeObjectURL(url);
  };

  const cancelEdit = () => { setEditingId(null); setForm(emptyForm); };
  const saving = create.isPending || update.isPending;

  return <Card className="mb-6">
    <CardHeader>
      <CardTitle className="flex items-center gap-2"><Package className="h-5 w-5 text-blue-600" />Catálogo global de productos</CardTitle>
      <CardDescription>Administra productos de referencia para el marketplace. Este catálogo no representa publicaciones de tiendas y no contiene precio ni stock por vendedor; la incorporación de copias independientes a las tiendas es una etapa posterior.</CardDescription>
    </CardHeader>
    <CardContent className="space-y-5">
      <div className="rounded-lg border bg-slate-50 p-4">
        <h3 className="mb-3 font-semibold">{editingId === null ? "Agregar producto manualmente" : `Editar producto #${editingId}`}</h3>
        <div className="grid gap-3 md:grid-cols-2">
          <Input placeholder="Nombre del producto *" value={form.name} onChange={event => setForm({ ...form, name: event.target.value })} />
          <Input placeholder="SKU / código de referencia" value={form.sku} onChange={event => setForm({ ...form, sku: event.target.value })} />
          <select className="rounded-md border bg-white px-3 py-2 text-sm" value={form.categoryId} onChange={event => setForm({ ...form, categoryId: event.target.value })}>
            <option value="">Selecciona categoría global *</option>
            {categories.map(category => <option key={category.id} value={category.id}>{category.name}</option>)}
          </select>
          <Input placeholder="Unidad (unidad, kg, litro...)" value={form.unit} onChange={event => setForm({ ...form, unit: event.target.value })} />
          <Input className="md:col-span-2" placeholder="URL de imagen (opcional)" value={form.imageUrl} onChange={event => setForm({ ...form, imageUrl: event.target.value })} />
          <textarea className="min-h-20 rounded-md border bg-white px-3 py-2 text-sm md:col-span-2" placeholder="Descripción (opcional)" value={form.description} onChange={event => setForm({ ...form, description: event.target.value })} />
          <label className="flex items-center gap-2 text-sm text-slate-700"><input type="checkbox" checked={form.isActive} onChange={event => setForm({ ...form, isActive: event.target.checked })} />Disponible como referencia</label>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          <Button disabled={saving || categories.length === 0 || !form.name.trim()} onClick={submit}>{saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : editingId === null ? <Plus className="mr-2 h-4 w-4" /> : <Pencil className="mr-2 h-4 w-4" />}{editingId === null ? "Agregar producto" : "Guardar cambios"}</Button>
          {editingId !== null && <Button variant="outline" onClick={cancelEdit}>Cancelar edición</Button>}
        </div>
        {categories.length === 0 && <p className="mt-2 text-sm text-amber-700">Crea primero una categoría global en la sección Categorías.</p>}
      </div>

      <div className="rounded-lg border p-4">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div><h3 className="font-semibold">Importación masiva</h3><p className="text-sm text-slate-600">Carga hasta 1.000 filas en CSV o TSV. Cada producto debe tener una categoría global existente.</p></div>
          <div className="flex flex-wrap gap-2"><Button variant="outline" onClick={downloadTemplate}><Download className="mr-2 h-4 w-4" />Plantilla CSV</Button><input ref={inputRef} type="file" accept=".csv,.tsv,text/csv,text/tab-separated-values" className="hidden" onChange={event => { void handleFile(event.target.files?.[0]); event.currentTarget.value = ""; }} /><Button variant="outline" disabled={importProducts.isPending} onClick={() => inputRef.current?.click()}>{importProducts.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <FileUp className="mr-2 h-4 w-4" />}Seleccionar archivo</Button></div>
        </div>
        {fileName && <p className="mt-2 text-xs text-slate-500">Archivo: {fileName}</p>}
        <p className="mt-2 text-xs text-slate-500">Columnas: nombre, sku, descripcion, unidad, categoria, imagen, activo. El precio y el stock no se importan porque pertenecen a cada tienda. Si coincide el SKU (o el nombre cuando no hay SKU), se actualiza el registro; las celdas vacías conservan los datos existentes.</p>
        {importResult && <div className="mt-3 rounded-lg bg-blue-50 p-3 text-sm text-blue-800">{importResult.created} creados · {importResult.updated} actualizados · {importResult.errors.length} errores{importResult.errors.length > 0 && <div className="mt-2 max-h-40 overflow-auto text-red-700">{importResult.errors.map(error => <p key={`${error.rowNumber}-${error.message}`}>Fila {error.rowNumber}: {error.message}</p>)}</div>}</div>}
      </div>

      <div className="relative max-w-md"><Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" /><Input className="pl-9" placeholder="Buscar por nombre, SKU o categoría" value={search} onChange={event => setSearch(event.target.value)} /></div>
      {productsQuery.isLoading ? <div className="py-8 text-center"><Loader2 className="mx-auto h-6 w-6 animate-spin" /></div> : productsQuery.isError ? <p className="text-sm text-red-600">No se pudo cargar el catálogo global.</p> : <div className="overflow-x-auto"><table className="w-full min-w-[800px] text-sm"><thead className="border-b text-left text-slate-500"><tr><th className="p-3">Producto</th><th className="p-3">SKU</th><th className="p-3">Categoría</th><th className="p-3">Unidad</th><th className="p-3">Estado</th><th className="p-3 text-right">Acciones</th></tr></thead><tbody className="divide-y">{filteredProducts.map(product => <tr key={product.id}><td className="p-3"><p className="font-medium">{product.name}</p><p className="max-w-sm truncate text-xs text-slate-500">{product.description || "Sin descripción"}</p></td><td className="p-3 text-slate-600">{product.sku || "—"}</td><td className="p-3">{product.categoryName || "Sin categoría"}</td><td className="p-3">{product.unit}</td><td className="p-3">{product.isActive ? <span className="rounded bg-green-100 px-2 py-1 text-green-800">Activo</span> : <span className="rounded bg-slate-100 px-2 py-1 text-slate-600">Archivado</span>}</td><td className="p-3 text-right"><div className="flex justify-end gap-2"><Button size="sm" variant="outline" onClick={() => editProduct(product)} aria-label={`Editar ${product.name}`}><Pencil className="h-4 w-4" /></Button><Button size="sm" variant="outline" disabled={setActive.isPending} onClick={() => setActive.mutate({ id: product.id, isActive: product.isActive !== 1 })} aria-label={`${product.isActive ? "Archivar" : "Activar"} ${product.name}`}>{product.isActive ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</Button></div></td></tr>)}</tbody></table>{filteredProducts.length === 0 && <p className="p-5 text-center text-sm text-slate-500">{products.length === 0 ? "Aún no hay productos en el catálogo global." : "No hay productos que coincidan con la búsqueda."}</p>}</div>}
    </CardContent>
  </Card>;
}
