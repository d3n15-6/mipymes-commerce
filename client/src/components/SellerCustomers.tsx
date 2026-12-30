import { ChangeEvent, useRef, useState } from "react";
import { keepPreviousData } from "@tanstack/react-query";
import Pager from "@/components/Pager";
import { useDebounced } from "@/lib/useDebounced";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Download, FileUp, Loader2, Mail, MapPin, Phone, Plus, Search, ShoppingBag, UserRound } from "lucide-react";

type CustomerForm = { name: string; email: string; phone: string; address: string; city: string; notes: string };
const emptyForm: CustomerForm = { name: "", email: "", phone: "", address: "", city: "", notes: "" };

export default function SellerCustomers() {
  const utils = trpc.useUtils();
  const createCustomer = trpc.customers.create.useMutation({ onSuccess: async () => { await utils.customers.list.invalidate(); toast.success("Cliente agregado correctamente"); setForm(emptyForm); setShowForm(false); }, onError: error => toast.error(error.message) });
  const importCustomers = trpc.customers.import.useMutation({ onSuccess: async result => { await utils.customers.list.invalidate(); toast.success(`${result.imported} clientes importados`); }, onError: error => toast.error(error.message) });
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | "orders" | "manual">("all");
  const [form, setForm] = useState<CustomerForm>(emptyForm);
  const [showForm, setShowForm] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const debouncedSearch = useDebounced(search);
  const customersQuery = trpc.customers.list.useQuery({ page, pageSize, search: debouncedSearch || undefined, filter }, { placeholderData: keepPreviousData });
  const customers = customersQuery.data?.items ?? [];

  const saveCustomer = () => {
    if (!form.name.trim()) return toast.error("Ingresa el nombre del cliente");
    if (form.email.trim() && !form.email.includes("@")) return toast.error("Ingresa un correo válido");
    createCustomer.mutate({ ...form, name: form.name.trim(), email: form.email.trim() });
  };

  const importCsv = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const lines = String(reader.result ?? "").split(/\r?\n/).filter(Boolean);
      if (lines.length < 2) return toast.error("El CSV debe incluir encabezados y al menos un cliente");
      const headers = parseCsvLine(lines[0]).map(value => value.trim().toLowerCase());
      const index = (names: string[]) => names.map(name => headers.indexOf(name)).find(value => value >= 0) ?? -1;
      const columns = { name: index(["name", "nombre"]), email: index(["email", "correo"]), phone: index(["phone", "telefono", "teléfono"]), address: index(["address", "direccion", "dirección"]), city: index(["city", "ciudad"]), notes: index(["notes", "notas"]) };
      if (columns.name < 0) return toast.error("El CSV debe tener una columna name o nombre");
      const rows = lines.slice(1).map(line => { const values = parseCsvLine(line); return { name: values[columns.name]?.trim() ?? "", email: valueAt(values, columns.email), phone: valueAt(values, columns.phone), address: valueAt(values, columns.address), city: valueAt(values, columns.city), notes: valueAt(values, columns.notes) }; }).filter(row => row.name);
      if (rows.length === 0) return toast.error("No se encontraron clientes válidos");
      importCustomers.mutate({ rows });
    };
    reader.readAsText(file);
  };

  return <Card><CardHeader className="gap-4 md:flex-row md:items-center md:justify-between"><div><CardTitle>Clientes</CardTitle><CardDescription>Clientes que realizaron pedidos y contactos registrados para tu tienda.</CardDescription></div><div className="flex flex-wrap gap-2"><input ref={fileRef} type="file" accept=".csv,text/csv" className="hidden" onChange={importCsv} /><Button variant="outline" disabled={importCustomers.isPending} onClick={() => fileRef.current?.click()}><FileUp className="mr-2 h-4 w-4" />Importar CSV</Button><Button className="bg-emerald-600 hover:bg-emerald-700" onClick={() => setShowForm(value => !value)}><Plus className="mr-2 h-4 w-4" />Agregar cliente</Button></div></CardHeader><CardContent>
    {showForm && <div className="mb-6 rounded-xl border bg-slate-50 p-4"><div className="mb-4 flex items-center justify-between"><div><h3 className="font-semibold">Nuevo cliente</h3><p className="text-sm text-slate-500">Registra un contacto que todavía no tiene pedidos.</p></div><Button variant="ghost" size="sm" onClick={() => setShowForm(false)}>Cerrar</Button></div><div className="grid gap-3 sm:grid-cols-2"><Input placeholder="Nombre completo *" value={form.name} onChange={event => setForm({ ...form, name: event.target.value })} /><Input placeholder="Correo electrónico" type="email" value={form.email} onChange={event => setForm({ ...form, email: event.target.value })} /><Input placeholder="Teléfono" value={form.phone} onChange={event => setForm({ ...form, phone: event.target.value })} /><Input placeholder="Ciudad" value={form.city} onChange={event => setForm({ ...form, city: event.target.value })} /><Input placeholder="Dirección" value={form.address} onChange={event => setForm({ ...form, address: event.target.value })} /><Input placeholder="Notas" value={form.notes} onChange={event => setForm({ ...form, notes: event.target.value })} /></div><Button className="mt-4" disabled={createCustomer.isPending} onClick={saveCustomer}>{createCustomer.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Guardar cliente</Button></div>}
    <div className="mb-5 flex flex-col gap-2 sm:flex-row"><div className="relative flex-1"><Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" /><Input className="pl-9" placeholder="Buscar por nombre, correo, teléfono o ciudad" value={search} onChange={event => { setSearch(event.target.value); setPage(1); }} /></div><select className="rounded-md border px-3 py-2 text-sm" value={filter} onChange={event => { setFilter(event.target.value as typeof filter); setPage(1); }}><option value="all">Todos los clientes</option><option value="orders">Con pedidos</option><option value="manual">Agregados o importados</option></select></div>
    {customersQuery.isLoading ? <Loader2 className="mx-auto my-10 h-6 w-6 animate-spin" /> : customersQuery.isError ? <p className="rounded-lg bg-red-50 p-4 text-red-700">No se pudieron cargar los clientes.</p> : customers.length === 0 ? <p className="py-12 text-center text-slate-500">No hay clientes que coincidan con el filtro.</p> : <div className="overflow-x-auto"><table className="w-full min-w-[850px]"><thead><tr className="border-b text-left text-sm"><th className="px-3 py-3">Cliente</th><th className="px-3 py-3">Contacto</th><th className="px-3 py-3">Ubicación</th><th className="px-3 py-3">Pedidos</th><th className="px-3 py-3">Total comprado</th><th className="px-3 py-3">Origen</th></tr></thead><tbody>{customers.map(customer => <tr key={customer.id} className="border-b hover:bg-slate-50"><td className="px-3 py-4"><div className="flex items-center gap-3"><div className="rounded-full bg-blue-50 p-2 text-blue-700"><UserRound className="h-4 w-4" /></div><div><p className="font-medium">{customer.name}</p>{customer.lastOrderAt && <p className="text-xs text-slate-500">Último pedido: {new Date(customer.lastOrderAt).toLocaleDateString("es-PY")}</p>}</div></div></td><td className="px-3 py-4 text-sm text-slate-600"><div className="space-y-1">{customer.email && <p className="flex items-center gap-1"><Mail className="h-3.5 w-3.5" />{customer.email}</p>}{customer.phone && <p className="flex items-center gap-1"><Phone className="h-3.5 w-3.5" />{customer.phone}</p>}</div></td><td className="px-3 py-4 text-sm text-slate-600">{customer.city || customer.address ? <span className="flex items-start gap-1"><MapPin className="mt-0.5 h-3.5 w-3.5" />{[customer.city, customer.address].filter(Boolean).join(" · ")}</span> : "—"}</td><td className="px-3 py-4"><span className="inline-flex items-center gap-1"><ShoppingBag className="h-4 w-4 text-slate-400" />{customer.totalOrders}</span></td><td className="px-3 py-4 font-medium">₲{customer.totalSpent.toLocaleString("es-PY")}</td><td className="px-3 py-4"><span className="rounded-full bg-slate-100 px-2 py-1 text-xs">{customer.source === "order" ? "Pedido" : customer.source === "import" ? "Importado" : "Manual"}</span></td></tr>)}</tbody></table></div>}
    {customersQuery.data && <Pager page={customersQuery.data.page} pageCount={customersQuery.data.pageCount} total={customersQuery.data.total} pageSize={customersQuery.data.pageSize} noun="clientes" busy={customersQuery.isFetching} onPage={setPage} onPageSize={size => { setPageSize(size); setPage(1); }} />}
    <div className="mt-5 flex items-center justify-between border-t pt-4 text-sm text-slate-500"><span>Plantilla para importar clientes</span><a href="data:text/csv;charset=utf-8,name,email,phone,city%0A" download="plantilla-clientes.csv" className="inline-flex items-center gap-1 text-blue-600 hover:underline"><Download className="h-4 w-4" />Descargar plantilla CSV</a></div>
  </CardContent></Card>;
}

function valueAt(values: string[], index: number) { return index >= 0 ? values[index]?.trim() || undefined : undefined; }
function parseCsvLine(line: string) { const values: string[] = []; let value = ""; let quoted = false; for (let index = 0; index < line.length; index += 1) { const character = line[index]; if (character === '"' && line[index + 1] === '"') { value += '"'; index += 1; } else if (character === '"') quoted = !quoted; else if (character === "," && !quoted) { values.push(value); value = ""; } else value += character; } values.push(value); return values; }
