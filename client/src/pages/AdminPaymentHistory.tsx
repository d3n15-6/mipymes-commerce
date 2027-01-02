import { useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import AdminSidebar from "@/components/AdminSidebar";
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { Search, Receipt } from "lucide-react";

const statusConfig = {
  approved: { label: "Aprobado", className: "bg-emerald-100 text-emerald-800" },
  pending: { label: "Pendiente", className: "bg-amber-100 text-amber-800" },
  rejected: { label: "Rechazado", className: "bg-red-100 text-red-800" },
  active: { label: "Activo", className: "bg-slate-100 text-slate-700" },
};

type Payment = {
  id: number; storeName: string; city: string; subdomain: string; amount: number; plan: string;
  method: string; reference: string; status: keyof typeof statusConfig; paidAt: string | null; notes: string;
};

// Datos de ejemplo: reemplazar por una consulta tRPC cuando existan las suscripciones.
const MOCK_PAYMENTS: Payment[] = [
  { id: 1, storeName: "Supermercado El Sol", city: "Ayolas", subdomain: "elsol.marketpy.com", amount: 450000, plan: "Empresarial", method: "Transferencia SIPAP (Banco Atlas)", reference: "88492019", status: "approved", paidAt: "2026-12-28T14:30:00", notes: "+30 días añadidos" },
  { id: 2, storeName: "Supermercado Paraná", city: "Ayolas", subdomain: "parana.marketpy.com", amount: 150000, plan: "Pro", method: "Alias RUC (Ueno)", reference: "44019283", status: "approved", paidAt: "2026-12-27T09:15:00", notes: "Renovación mensual" },
  { id: 3, storeName: "Autoservicio Don Carlos", city: "Ayolas", subdomain: "doncarlos.marketpy.com", amount: 150000, plan: "Pro", method: "Transferencia SIPAP", reference: "88492020", status: "pending", paidAt: null, notes: "Comprobante subido hace 2h" },
  { id: 4, storeName: "Bazar Ña María", city: "Encarnación", subdomain: "namaria.marketpy.com", amount: 150000, plan: "Pro", method: "Alias RUC (Itaú)", reference: "44019284", status: "rejected", paidAt: null, notes: "Comprobante ilegible" },
  { id: 5, storeName: "Tienda Moda Centro", city: "Asunción", subdomain: "modacentro.marketpy.com", amount: 0, plan: "Gratis", method: "-", reference: "-", status: "active", paidAt: null, notes: "Plan freemium" },
  { id: 6, storeName: "Minimarket Los Amigos", city: "Ciudad del Este", subdomain: "losamigos.marketpy.com", amount: 150000, plan: "Pro", method: "Transferencia SIPAP", reference: "99218833", status: "approved", paidAt: "2026-12-15T16:45:00", notes: "Pago anticipado" },
];

export default function AdminPaymentHistory() {
  const { user, loading, logout } = useAuth();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [planFilter, setPlanFilter] = useState("all");

  if (loading) return null;
  if (user?.role !== "admin" || user.adminLevel !== "superadmin") {
    return (
      <div className="flex min-h-screen items-center justify-center p-6 text-center">
        <p>Esta pantalla es solo para el superadministrador.</p>
      </div>
    );
  }

  const term = search.trim().toLowerCase();
  const filtered = MOCK_PAYMENTS.filter(p =>
    [p.storeName, p.city, p.reference, p.subdomain].some(value => value.toLowerCase().includes(term)) &&
    (statusFilter === "all" || p.status === statusFilter) &&
    (planFilter === "all" || p.plan === planFilter));
  const totalApproved = filtered.filter(p => p.status === "approved").reduce((sum, p) => sum + p.amount, 0);
  const summary = [
    { title: "Total Aprobado (filtrado)", value: `Gs. ${totalApproved.toLocaleString("es-PY")}` },
    { title: "Pendientes", value: filtered.filter(p => p.status === "pending").length },
    { title: "Registros mostrados", value: filtered.length },
  ];

  return (
    <SidebarProvider defaultOpen>
      <AdminSidebar adminLevel={user.adminLevel} user={{ name: user.name, email: user.email }} onLogout={() => logout()} />
      <SidebarInset>
        <header className="sticky top-0 z-40 flex h-14 items-center gap-4 border-b bg-background px-4 lg:px-6">
          <SidebarTrigger className="-ml-1" />
          <div className="flex-1">
            <h1 className="text-lg font-semibold">Historial de Pagos</h1>
            <p className="text-xs text-slate-500">Conciliación y registro de transferencias SIPAP / Alias</p>
          </div>
        </header>
        <main className="flex-1 space-y-6 p-4 md:p-6">
          <p role="note" className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
            Datos de demostración: estos pagos y tiendas son de ejemplo.
          </p>
          <div className="grid gap-4 md:grid-cols-3">
            {summary.map(item => (
              <Card key={item.title}>
                <CardHeader className="pb-2"><CardTitle className="text-sm font-medium text-slate-500">{item.title}</CardTitle></CardHeader>
                <CardContent><p className="text-2xl font-bold">{item.value}</p></CardContent>
              </Card>
            ))}
          </div>
          <Card>
            <CardContent className="flex flex-col gap-4 pt-6 sm:flex-row sm:items-center">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <Input placeholder="Buscar por tienda, ciudad, referencia o subdominio..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9" />
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-full sm:w-40"><SelectValue placeholder="Estado" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos los estados</SelectItem>
                  {Object.entries(statusConfig).map(([value, { label }]) => <SelectItem key={value} value={value}>{label}</SelectItem>)}
                </SelectContent>
              </Select>
              <Select value={planFilter} onValueChange={setPlanFilter}>
                <SelectTrigger className="w-full sm:w-40"><SelectValue placeholder="Plan" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos los planes</SelectItem>
                  {["Gratis", "Pro", "Empresarial"].map(plan => <SelectItem key={plan} value={plan}>{plan}</SelectItem>)}
                </SelectContent>
              </Select>
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle className="flex items-center gap-2"><Receipt className="h-5 w-5" />Historial Completo de Pagos</CardTitle></CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                    <tr>{["Tienda", "Plan", "Monto", "Método", "Referencia", "Estado", "Fecha", "Notas"].map(title => <th key={title} className="px-5 py-3.5">{title}</th>)}</tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filtered.map(p => (
                      <tr key={p.id} className="hover:bg-slate-50/50">
                        <td className="px-5 py-4">
                          <div className="font-medium text-slate-900">{p.storeName}</div>
                          <div className="text-xs text-slate-500">{p.city} • {p.subdomain}</div>
                        </td>
                        <td className="px-5 py-4"><Badge variant="outline" className="font-normal">{p.plan}</Badge></td>
                        <td className="px-5 py-4 font-medium">{p.amount > 0 ? `Gs. ${p.amount.toLocaleString("es-PY")}` : "—"}</td>
                        <td className="px-5 py-4 text-slate-600">{p.method}</td>
                        <td className="px-5 py-4 font-mono text-xs">{p.reference}</td>
                        <td className="px-5 py-4">
                          <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${statusConfig[p.status].className}`}>{statusConfig[p.status].label}</span>
                        </td>
                        <td className="whitespace-nowrap px-5 py-4 text-slate-500">
                          {p.paidAt ? new Date(p.paidAt).toLocaleDateString("es-PY", { day: "2-digit", month: "short", year: "numeric" }) : "—"}
                        </td>
                        <td className="max-w-[180px] truncate px-5 py-4 text-xs text-slate-500">{p.notes}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {filtered.length === 0 && <div className="p-12 text-center text-slate-500">No se encontraron pagos con los filtros aplicados.</div>}
              </div>
            </CardContent>
          </Card>
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}
