import { useState } from "react";
import { toast } from "sonner";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import AdminSidebar from "@/components/AdminSidebar";
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PLANS } from "@shared/plans";

const gs = (value: number) => `Gs. ${value.toLocaleString("es-PY")}`;
const day = (date: Date | null) => date ? new Date(date).toLocaleDateString("es-PY", { timeZone: "America/Asuncion" }) : "—";
const states = { pending: "Pendiente", approved: "Aprobado", rejected: "Rechazado" };
const empty = { sellerId: 0, plan: "pro" as "pro" | "empresarial", method: "", reference: "" };

function Panel() {
  const utils = trpc.useUtils();
  const { data, isLoading, error } = trpc.subscriptions.overview.useQuery();
  const [form, setForm] = useState(empty);
  const [search, setSearch] = useState("");
  const onError = (e: { message: string }) => { toast.error(e.message); };
  const refresh = () => { utils.subscriptions.overview.invalidate(); };
  const register = trpc.subscriptions.register.useMutation({ onError, onSuccess: () => { setForm(empty); refresh(); } });
  const review = trpc.subscriptions.review.useMutation({ onError, onSuccess: refresh });
  if (isLoading) return <p>Cargando…</p>;
  if (error || !data) return <p role="alert">No se pudieron cargar las suscripciones: {error?.message}</p>;
  const { stores, payments } = data;
  const pending = payments.filter(p => p.status === "pending").length;
  const kpis = [
    ["Ingreso mensual de planes activos", gs(stores.reduce((sum, s) => sum + PLANS[s.plan].price, 0))],
    ["Pagos por revisar", pending],
    ["Tiendas", stores.length],
    ["Suscripciones vencidas", stores.filter(s => s.expired).length],
  ];
  const decide = (id: number, approve: boolean) => {
    if (approve) {
      if (window.confirm("¿Verificaste el dinero en tu banco?")) review.mutate({ id, approve });
      return;
    }
    const notes = window.prompt("Motivo del rechazo");
    if (notes) review.mutate({ id, approve, notes });
  };

  return (
    <Tabs defaultValue="resumen" className="space-y-4">
      <TabsList className="flex-wrap">
        <TabsTrigger value="resumen">Resumen</TabsTrigger>
        <TabsTrigger value="pagos">Pagos ({pending})</TabsTrigger>
        <TabsTrigger value="tiendas">Tiendas</TabsTrigger>
        <TabsTrigger value="planes">Planes</TabsTrigger>
      </TabsList>

      <TabsContent value="resumen" className="grid gap-4 md:grid-cols-4">
        {kpis.map(([title, value]) => <Card key={title}><CardHeader><CardTitle className="text-sm text-slate-500">{title}</CardTitle></CardHeader><CardContent className="text-2xl font-bold">{value}</CardContent></Card>)}
      </TabsContent>

      <TabsContent value="pagos" className="space-y-4">
        <Card><CardContent className="grid gap-3 pt-6 md:grid-cols-5">
          <select aria-label="Tienda" className="rounded-md border px-3 py-2" value={form.sellerId} onChange={e => setForm({ ...form, sellerId: Number(e.target.value) })}>
            <option value={0}>Elige una tienda</option>
            {stores.map(s => <option key={s.sellerId} value={s.sellerId}>{s.name}</option>)}
          </select>
          <select aria-label="Plan" className="rounded-md border px-3 py-2" value={form.plan} onChange={e => setForm({ ...form, plan: e.target.value as "pro" | "empresarial" })}>
            <option value="pro">Pro — {gs(PLANS.pro.price)}</option>
            <option value="empresarial">Empresarial — {gs(PLANS.empresarial.price)}</option>
          </select>
          <Input placeholder="Método (SIPAP, alias…)" value={form.method} onChange={e => setForm({ ...form, method: e.target.value })} />
          <Input placeholder="Nro. de referencia" value={form.reference} onChange={e => setForm({ ...form, reference: e.target.value })} />
          <Button disabled={!form.sellerId || form.method.trim().length < 2 || form.reference.trim().length < 3 || register.isPending} onClick={() => register.mutate(form)}>Registrar pago</Button>
        </CardContent></Card>
        {payments.length === 0 && <p className="text-slate-600">Todavía no hay pagos registrados.</p>}
        {payments.map(p => (
          <Card key={p.id}><CardContent className="flex flex-wrap items-center justify-between gap-3 pt-6">
            <div>
              <p className="font-semibold">{p.storeName} · {PLANS[p.plan].name} · {gs(p.amount)}</p>
              <p className="text-sm text-slate-600">{p.method} · Ref. {p.reference} · {states[p.status]}{p.periodEnd ? ` · vence ${day(p.periodEnd)}` : ""}{p.notes ? ` · ${p.notes}` : ""}</p>
            </div>
            {p.status === "pending" && <div className="flex gap-2">
              <Button size="sm" disabled={review.isPending} onClick={() => decide(p.id, true)}>Aprobar (30 días)</Button>
              <Button size="sm" variant="outline" disabled={review.isPending} onClick={() => decide(p.id, false)}>Rechazar</Button>
            </div>}
          </CardContent></Card>
        ))}
      </TabsContent>

      <TabsContent value="tiendas" className="space-y-3">
        <Input placeholder="Buscar tienda o ciudad" value={search} onChange={e => setSearch(e.target.value)} />
        <div className="overflow-x-auto rounded-lg border"><table className="w-full text-sm">
          <thead className="bg-slate-50 text-left"><tr>{["Comercio", "Plan", "Productos", "Vencimiento", "Estado"].map(t => <th key={t} className="p-3">{t}</th>)}</tr></thead>
          <tbody>{stores.filter(s => `${s.name} ${s.city ?? ""}`.toLowerCase().includes(search.toLowerCase())).map(s => (
            <tr key={s.sellerId} className="border-t">
              <td className="p-3"><span className="font-medium">{s.name}</span><br /><span className="text-slate-500">{s.city}</span></td>
              <td className="p-3">{PLANS[s.plan].name}</td>
              <td className="p-3">{s.products} / {PLANS[s.plan].productLimit ?? "Ilimitado"}</td>
              <td className="p-3">{day(s.expiresAt)}</td>
              <td className="p-3">{s.blocked ? "Bloqueada" : s.expired ? "Vencida" : "Activa"}</td>
            </tr>))}</tbody>
        </table></div>
      </TabsContent>

      <TabsContent value="planes" className="grid gap-4 md:grid-cols-3">
        {Object.values(PLANS).map(plan => <Card key={plan.name}><CardHeader><CardTitle>{plan.name}</CardTitle></CardHeader><CardContent><p className="text-2xl font-bold">{gs(plan.price)}</p><p className="text-sm text-slate-600">Productos: {plan.productLimit ?? "Ilimitados"}. Límite informativo.</p></CardContent></Card>)}
      </TabsContent>
    </Tabs>
  );
}

export default function AdminSubscriptions() {
  const { user, loading, logout } = useAuth();
  if (loading) return null;
  if (user?.role !== "admin" || user.adminLevel !== "superadmin") return <p className="p-8 text-center">Esta pantalla es solo para el superadministrador.</p>;
  return (
    <SidebarProvider defaultOpen>
      <AdminSidebar adminLevel={user.adminLevel} user={{ name: user.name, email: user.email }} onLogout={() => logout()} />
      <SidebarInset>
        <header className="flex h-14 items-center gap-3 border-b px-4"><SidebarTrigger /><h1 className="text-lg font-semibold">Suscripciones de tiendas</h1></header>
        <main className="p-4 md:p-6"><Panel /></main>
      </SidebarInset>
    </SidebarProvider>
  );
}
