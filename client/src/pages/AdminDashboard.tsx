import { useEffect, useMemo, useState, type ComponentType } from "react";
import { Link } from "wouter";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { toast } from "sonner";
import AdminSidebar from "@/components/AdminSidebar";
import CarrierAdmin from "@/components/CarrierAdmin";
import CategoryAdmin from "@/components/CategoryAdmin";
import GlobalCatalogProducts from "@/components/GlobalCatalogProducts";
import {
  Activity,
  AlertTriangle,
  Ban,
  BarChart3,
  CheckCircle2,
  Download,
  Eye,
  FileText,
  Laptop,
  Loader2,
  Package,
  Settings2,
  ShieldCheck,
  ShoppingCart,
  Store,
  Users,
  UserRound,
  UserRoundCheck,
} from "lucide-react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";

const money = (value: number) => `₲${Math.round(value / 1000).toLocaleString("es-PY")}k`;
const label = (value: string) => ({ desktop: "Computadora", mobile: "Teléfono", tablet: "Tablet", male: "Hombre", female: "Mujer", non_binary: "No binario", prefer_not_to_say: "Prefiero no indicarlo", unknown: "Sin registrar" }[value] || value);
const levelLabel = (value: string | undefined) => ({ superadmin: "Superadministrador", moderator: "Moderador", analyst: "Analista" }[value || "analyst"] || "Analista");
const moduleLabel = (value: string) => ({ dashboard: "Panel y métricas", moderation: "Moderación", analytics: "Analítica", administrators: "Administradores", exports: "Exportaciones" }[value] || value);
const alertLabel = (value: string) => ({ low_rating: "Rating bajo", blocked_store: "Tienda bloqueada", no_products: "Sin productos" }[value] || value);
const periodLabel = (days: number) => days === 7 ? "Últimos 7 días" : days === 90 ? "Últimos 90 días" : "Últimos 30 días";

type RankingProps = { title: string; icon: ComponentType<{ className?: string }>; rows: any[]; valueKey: string; format?: (value: number) => string };

function Ranking({ title, icon: Icon, rows, valueKey, format = (value: number) => value.toLocaleString("es-PY") }: RankingProps) {
  const max = Math.max(...rows.map((row) => Number(row[valueKey]) || 0), 1);
  return <Card><CardHeader className="pb-3"><CardTitle className="flex items-center gap-2 text-base"><Icon className="h-4 w-4 text-blue-600" />{title}</CardTitle></CardHeader><CardContent className="space-y-4">{rows.length === 0 ? <p className="text-sm text-slate-500">Sin datos suficientes todavía.</p> : rows.slice(0, 5).map((row, index) => <div key={`${row.name}-${index}`}><div className="mb-1 flex items-center justify-between gap-3 text-sm"><span className="truncate font-medium">{index + 1}. {row.name}</span><span className="whitespace-nowrap text-slate-600">{format(Number(row[valueKey]) || 0)}</span></div><div className="h-2 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-blue-600" style={{ width: `${Math.max(4, (Number(row[valueKey]) || 0) / max * 100)}%` }} /></div></div>)}</CardContent></Card>;
}

function csvCell(value: unknown) {
  return `"${String(value ?? "").replaceAll('"', '""')}"`;
}

export default function AdminDashboard() {
  const { user, loading: authLoading, logout } = useAuth();
  const isAdmin = user?.role === "admin";
  const adminLevel = user?.adminLevel || "analyst";
  const canModerate = adminLevel === "superadmin" || adminLevel === "moderator";
  const canManageAdmins = adminLevel === "superadmin";
  const [period, setPeriod] = useState<7 | 30 | 90>(30);
  const [selectedAdminId, setSelectedAdminId] = useState<number>();
  const [levelChange, setLevelChange] = useState<{ adminId: number; name: string; from: string; to: "superadmin" | "moderator" | "analyst" } | null>(null);
  const dashboard = trpc.admin.dashboard.useQuery({ days: period }, { enabled: isAdmin });
  const moderation = trpc.admin.moderation.useQuery(undefined, { enabled: isAdmin });
  const alerts = trpc.admin.alerts.useQuery(undefined, { enabled: isAdmin });
  const administrators = trpc.admin.administrators.useQuery(undefined, { enabled: isAdmin });
  const selectedAdmin = administrators.data?.find((item: any) => Number(item.id) === selectedAdminId) || administrators.data?.[0];
  const permissions = trpc.admin.permissions.useQuery(selectedAdmin ? { adminId: Number(selectedAdmin.id) } : undefined, { enabled: isAdmin && canManageAdmins && Boolean(selectedAdmin) });
  const myPermissions = trpc.admin.permissions.useQuery(user?.id ? { adminId: user.id } : undefined, { enabled: isAdmin && Boolean(user?.id) });
  const utils = trpc.useUtils();
  const setUserBlocked = trpc.admin.setUserBlocked.useMutation({ onSuccess: async () => { await Promise.all([utils.admin.moderation.invalidate(), utils.admin.dashboard.invalidate()]); toast.success("Estado del usuario actualizado"); }, onError: (error) => toast.error(error.message || "No se pudo actualizar el usuario") });
  const setSellerBlocked = trpc.admin.setSellerBlocked.useMutation({ onSuccess: async () => { await Promise.all([utils.admin.moderation.invalidate(), utils.admin.dashboard.invalidate(), utils.admin.alerts.invalidate()]); toast.success("Estado de la tienda actualizado"); }, onError: (error) => toast.error(error.message || "No se pudo actualizar la tienda") });
  const setAdminLevel = trpc.admin.setAdminLevel.useMutation({ onSuccess: async () => { await Promise.all([utils.admin.administrators.invalidate(), utils.admin.permissions.invalidate()]); toast.success("Nivel administrativo actualizado"); }, onError: (error) => toast.error(error.message || "No se pudo actualizar el nivel") });
  const setModulePermission = trpc.admin.setModulePermission.useMutation({ onSuccess: async () => { await utils.admin.permissions.invalidate(); toast.success("Permiso de módulo actualizado"); }, onError: (error) => toast.error(error.message || "No se pudo actualizar el permiso") });
  const setStorePermission = trpc.admin.setStorePermission.useMutation({ onSuccess: async () => { await utils.admin.permissions.invalidate(); toast.success("Acceso de tienda actualizado"); }, onError: (error) => toast.error(error.message || "No se pudo actualizar el acceso") });

  useEffect(() => {
    if (!selectedAdminId && administrators.data?.[0]) setSelectedAdminId(Number(administrators.data[0].id));
  }, [administrators.data, selectedAdminId]);

  const devicesTotal = useMemo(() => dashboard.data?.devices.reduce((sum: number, item: any) => sum + Number(item.count || 0), 0) || 0, [dashboard.data?.devices]);
  const gendersTotal = useMemo(() => dashboard.data?.genders.reduce((sum: number, item: any) => sum + Number(item.count || 0), 0) || 0, [dashboard.data?.genders]);
  const summary = dashboard.data?.summary;
  const salesChart = (dashboard.data?.salesByStore || []).slice(0, 8).map((row: any) => ({ ...row, shortName: String(row.name).slice(0, 14) }));
  const currentExportPermission = myPermissions.data?.modules.find((item: any) => item.module === "exports");
  const canExport = adminLevel === "superadmin" || Boolean(currentExportPermission?.canExport);

  const askReason = (action: string) => window.prompt(`Motivo de ${action} (opcional):`) || undefined;
  const exportCsv = () => {
    if (!canExport || !dashboard.data) return;
    const rows: unknown[][] = [["Sección", "Nombre", "Valor", "Período"], ["Resumen", "Ventas totales", summary?.sales || 0, periodLabel(period)], ["Resumen", "Órdenes", summary?.orders || 0, periodLabel(period)], ["Resumen", "Carritos abandonados", summary?.abandonedCarts || 0, periodLabel(period)]];
    dashboard.data.salesByStore.forEach((row: any) => rows.push(["Ventas por tienda", row.name, row.sales, periodLabel(period)]));
    dashboard.data.topProducts.forEach((row: any) => rows.push(["Productos más vendidos", `${row.name} · ${row.store}`, row.units, periodLabel(period)]));
    const csv = rows.map((row) => row.map(csvCell).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([`\uFEFF${csv}`], { type: "text/csv;charset=utf-8" }));
    const anchor = document.createElement("a"); anchor.href = url; anchor.download = `mipymes-admin-${period}d.csv`; anchor.click(); URL.revokeObjectURL(url);
    toast.success("Reporte CSV descargado");
  };
  const exportPdf = () => {
    if (!canExport) return;
    const report = document.querySelector("[data-admin-report]")?.innerHTML || "";
    const popup = window.open("", "_blank", "noopener,noreferrer");
    if (!popup) { toast.error("Permite ventanas emergentes para imprimir el reporte"); return; }
    popup.document.write(`<html><head><title>Reporte administrativo MiPyMEs Market</title><style>body{font-family:Arial,sans-serif;color:#172033;padding:28px}h1{font-size:22px}h2{font-size:16px;margin-top:22px;border-bottom:1px solid #dbe3ef;padding-bottom:6px}.grid{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}.metric{border:1px solid #dbe3ef;border-radius:8px;padding:12px}.metric p{margin:0 0 6px;color:#65738a;font-size:12px}.metric strong{font-size:20px}table{width:100%;border-collapse:collapse;font-size:12px}td,th{border-bottom:1px solid #e8edf4;text-align:left;padding:7px}@media print{button{display:none}}</style></head><body><h1>MiPyMEs Market · Reporte administrativo</h1><p>${periodLabel(period)}</p>${report}</body></html>`);
    popup.document.close(); popup.focus(); window.setTimeout(() => popup.print(), 250);
  };
  const confirmLevelChange = () => {
    if (!levelChange) return;
    setAdminLevel.mutate({ adminId: levelChange.adminId, adminLevel: levelChange.to });
    setLevelChange(null);
  };

  if (authLoading) return <div className="flex min-h-screen items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-blue-600" /></div>;
  if (!user) return <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4"><Card className="w-full max-w-md"><CardContent className="p-8 text-center"><BarChart3 className="mx-auto mb-4 h-12 w-12 text-blue-600" /><h1 className="mb-2 text-2xl font-bold">Panel administrativo</h1><p className="mb-6 text-slate-600">Inicia sesión para continuar.</p><Link href="/login"><a><Button>Iniciar sesión</Button></a></Link></CardContent></Card></div>;
  if (!isAdmin) return <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4"><Card className="w-full max-w-md"><CardContent className="p-8 text-center"><Ban className="mx-auto mb-4 h-12 w-12 text-red-500" /><h1 className="mb-2 text-2xl font-bold">Acceso restringido</h1><p className="mb-6 text-slate-600">Esta sección está reservada para administradores de MiPyMEs Market.</p><Link href="/"><a><Button variant="outline">Volver al marketplace</Button></a></Link></CardContent></Card></div>;

  return <SidebarProvider defaultOpen>
    <AdminSidebar adminLevel={adminLevel} user={{ name: user.name, email: user.email }} onLogout={() => logout()} />
    <SidebarInset className="min-h-screen bg-slate-50" data-admin-report>
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 text-slate-950 shadow-sm backdrop-blur">
        <div className="mx-auto flex min-h-16 max-w-[1600px] items-center gap-3 px-4 py-2">
          <SidebarTrigger aria-label="Abrir o contraer navegación" className="h-9 w-9 shrink-0 rounded-lg border border-slate-200" />
          <div className="min-w-0 flex-1"><p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-blue-700">Centro de control</p><h1 className="truncate text-lg font-bold sm:text-xl">Administración de MiPyMEs Market</h1></div>
          <Badge className="hidden bg-emerald-600 text-white hover:bg-emerald-600 sm:inline-flex">{levelLabel(adminLevel)}</Badge>
        </div>
      </header>
    <div className="mx-auto w-full max-w-[1600px] space-y-8 px-4 py-8">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end"><div><h2 className="text-3xl font-bold text-slate-900">Resumen operativo</h2><p className="mt-1 text-slate-600">Supervisa rendimiento, comportamiento y cumplimiento de las tiendas y usuarios.</p>{!canModerate && <Badge variant="secondary" className="mt-3">Modo solo lectura</Badge>}</div><div className="flex flex-wrap items-center gap-2 print:hidden"><label htmlFor="period" className="text-sm font-medium text-slate-600">Período</label><select id="period" value={period} onChange={(event) => setPeriod(Number(event.target.value) as 7 | 30 | 90)} className="rounded-md border border-slate-300 bg-white px-3 py-2 text-sm"><option value="7">7 días</option><option value="30">30 días</option><option value="90">90 días</option></select><Button variant="outline" size="sm" disabled={!canExport || dashboard.isLoading} onClick={exportCsv}><Download className="mr-2 h-4 w-4" />CSV</Button><Button variant="outline" size="sm" disabled={!canExport} onClick={exportPdf}><FileText className="mr-2 h-4 w-4" />PDF / imprimir</Button></div></div>
      {dashboard.isLoading ? <div className="py-20 text-center"><Loader2 className="mx-auto h-8 w-8 animate-spin text-blue-600" /></div> : dashboard.isError ? <Card><CardContent className="p-8 text-center text-red-600">No se pudieron cargar las métricas administrativas.</CardContent></Card> : <>
        <section id="admin-overview" data-admin-section className="scroll-mt-24 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-6">{[{ label: "Ventas totales", value: money(summary?.sales || 0), icon: BarChart3, tone: "text-emerald-600" }, { label: "Órdenes", value: summary?.orders || 0, icon: ShoppingCart, tone: "text-blue-600" }, { label: "Carritos abandonados", value: summary?.abandonedCarts || 0, icon: ShoppingCart, tone: "text-amber-600" }, { label: "Usuarios", value: summary?.users || 0, icon: Users, tone: "text-violet-600" }, { label: "Tiendas", value: summary?.sellers || 0, icon: Store, tone: "text-cyan-600" }, { label: "Bloqueos activos", value: summary?.blocked || 0, icon: Ban, tone: "text-red-600" }].map((item) => <Card key={item.label} className="metric"><CardContent className="p-5"><div className="flex items-center justify-between"><p className="text-sm text-slate-600">{item.label}</p><item.icon className={`h-5 w-5 ${item.tone}`} /></div><p className="mt-3 text-2xl font-bold">{item.value}</p></CardContent></Card>)}</section>
        <section className="grid grid-cols-1 gap-6 xl:grid-cols-2"><Card><CardHeader><CardTitle>Ventas por tienda</CardTitle></CardHeader><CardContent><div className="h-72">{salesChart.length ? <ResponsiveContainer width="100%" height="100%"><BarChart data={salesChart} margin={{ top: 8, right: 8, left: 0, bottom: 36 }}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="shortName" angle={-25} textAnchor="end" interval={0} height={60} /><YAxis tickFormatter={(value) => `${Number(value) / 1000}k`} /><Tooltip formatter={(value) => money(Number(value))} /><Bar dataKey="sales" fill="#2563eb" radius={[5, 5, 0, 0]} /></BarChart></ResponsiveContainer> : <p className="text-sm text-slate-500">Sin ventas registradas.</p>}</div></CardContent></Card><Ranking title="Carritos abandonados por tienda" icon={ShoppingCart} rows={dashboard.data?.abandonedCartsByStore || []} valueKey="carts" /></section>
        <section className="grid grid-cols-1 gap-6 lg:grid-cols-3"><Ranking title="Productos más vendidos" icon={Package} rows={dashboard.data?.topProducts || []} valueKey="units" /><Ranking title="Tiendas con más compras" icon={ShoppingCart} rows={dashboard.data?.mostPurchasedStores || []} valueKey="units" /><Ranking title="Tiendas más visitadas" icon={Eye} rows={dashboard.data?.mostVisitedStores || []} valueKey="visits" /></section>
        <section className="grid grid-cols-1 gap-6 lg:grid-cols-3"><Ranking title="Tiendas mejor calificadas" icon={StarIcon} rows={dashboard.data?.topRatedStores || []} valueKey="rating" format={(value) => `${value.toFixed(1)} / 5`} /><Card><CardHeader className="pb-3"><CardTitle className="flex items-center gap-2 text-base"><Activity className="h-4 w-4 text-blue-600" />Dispositivos registrados</CardTitle></CardHeader><CardContent className="space-y-4">{(dashboard.data?.devices || []).map((item: any) => <div key={item.device} className="flex items-center justify-between"><span className="flex items-center gap-2 text-sm"><Laptop className="h-4 w-4 text-slate-500" />{label(item.device)}</span><span className="font-semibold">{item.count}</span></div>)}{devicesTotal === 0 && <p className="text-sm text-slate-500">Se activará con la telemetría de visitas.</p>}</CardContent></Card><Card><CardHeader className="pb-3"><CardTitle className="flex items-center gap-2 text-base"><UserRound className="h-4 w-4 text-blue-600" />Distribución por género</CardTitle></CardHeader><CardContent className="space-y-4">{(dashboard.data?.genders || []).map((item: any) => <div key={item.gender} className="flex items-center justify-between"><span className="text-sm">{label(item.gender)}</span><span className="font-semibold">{item.count}</span></div>)}{gendersTotal === 0 && <p className="text-sm text-slate-500">Se mostrará cuando los usuarios completen su perfil.</p>}</CardContent></Card></section>
        <section id="admin-alerts" data-admin-section className="scroll-mt-24 grid grid-cols-1 gap-6 xl:grid-cols-[1.4fr_1fr]"><Card><CardHeader><CardTitle className="flex items-center gap-2"><AlertTriangle className="h-5 w-5 text-amber-500" />Alertas de cumplimiento</CardTitle></CardHeader><CardContent>{alerts.isLoading ? <Loader2 className="h-5 w-5 animate-spin text-blue-600" /> : alerts.data?.length ? <div className="space-y-3">{alerts.data.map((item: any) => <div key={`${item.alertType}-${item.sellerId}`} className="flex flex-col gap-2 rounded-lg border border-amber-100 bg-amber-50/70 p-3 sm:flex-row sm:items-center sm:justify-between"><div><div className="flex items-center gap-2"><Badge variant={item.severity === "high" ? "destructive" : "secondary"}>{alertLabel(item.alertType)}</Badge><span className="font-medium text-slate-900">{item.name}</span></div><p className="mt-1 text-sm text-slate-600">{item.detail}</p></div><Link href={`/seller/${item.sellerId}`}><a className="text-sm font-medium text-blue-700 hover:underline">Ver tienda</a></Link></div>)}</div> : <p className="text-sm text-slate-500">No hay alertas automáticas activas.</p>}</CardContent></Card><Card><CardHeader><CardTitle className="flex items-center gap-2"><ShieldCheck className="h-5 w-5 text-emerald-600" />Estado del control</CardTitle></CardHeader><CardContent className="space-y-3 text-sm text-slate-600"><p>Las alertas se calculan automáticamente a partir de rating, bloqueo y catálogo activo.</p><p>Los cambios de moderación quedan registrados en auditoría con actor, motivo y fecha.</p></CardContent></Card></section>
        {canManageAdmins && <section id="admin-access" data-admin-section className="scroll-mt-24 space-y-6"><Card><CardHeader><CardTitle className="flex items-center gap-2"><Settings2 className="h-5 w-5 text-blue-600" />Administradores y permisos</CardTitle></CardHeader><CardContent className="space-y-5"><div className="flex flex-col gap-3 rounded-lg bg-slate-50 p-4 md:flex-row md:items-center md:justify-between"><div><p className="font-medium">Selecciona un administrador para editar sus accesos</p><p className="text-sm text-slate-500">El superadministrador conserva control total del sistema.</p></div><select value={selectedAdmin ? Number(selectedAdmin.id) : ""} onChange={(event) => setSelectedAdminId(Number(event.target.value))} className="rounded-md border border-slate-300 bg-white px-3 py-2 text-sm">{administrators.data?.map((item: any) => <option key={item.id} value={item.id}>{item.name || item.email || `Administrador #${item.id}`} · {levelLabel(item.adminLevel)}</option>)}</select></div><div className="overflow-x-auto"><table className="w-full min-w-[720px] text-sm"><thead className="border-b text-left text-slate-500"><tr><th className="p-3">Administrador</th><th className="p-3">Nivel actual</th><th className="p-3">Cambiar nivel</th></tr></thead><tbody className="divide-y">{administrators.data?.map((item: any) => <tr key={item.id}><td className="p-3"><p className="font-medium">{item.name || "Sin nombre"}</p><p className="text-xs text-slate-500">{item.email || "Sin email"}</p></td><td className="p-3"><Badge variant="secondary">{levelLabel(item.adminLevel)}</Badge></td><td className="p-3"><select value={item.adminLevel || "analyst"} disabled={item.id === user.id || setAdminLevel.isPending} onChange={(event) => setLevelChange({ adminId: Number(item.id), name: item.name || item.email || `Administrador #${item.id}`, from: item.adminLevel || "analyst", to: event.target.value as "superadmin" | "moderator" | "analyst" })} className="rounded-md border border-slate-300 bg-white px-3 py-2 text-sm"><option value="superadmin">Superadministrador</option><option value="moderator">Moderador</option><option value="analyst">Analista</option></select>{item.id === user.id && <span className="ml-2 text-xs text-slate-500">Tu cuenta</span>}</td></tr>)}</tbody></table></div></CardContent></Card><div id="admin-categories" data-admin-section className="scroll-mt-24"><CategoryAdmin /></div><div id="admin-catalog" data-admin-section className="scroll-mt-24"><GlobalCatalogProducts /></div>
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-2"><Card><CardHeader><CardTitle>Matriz por módulo</CardTitle></CardHeader><CardContent className="overflow-x-auto p-0"><table className="w-full min-w-[620px] text-sm"><thead className="bg-slate-50 text-left text-slate-500"><tr><th className="p-3">Módulo</th><th className="p-3">Ver</th><th className="p-3">Gestionar</th><th className="p-3">Exportar</th></tr></thead><tbody className="divide-y">{permissions.data?.modules.map((item: any) => <tr key={item.module}><td className="p-3 font-medium">{moduleLabel(item.module)}</td>{(["canView", "canManage", "canExport"] as const).map((capability) => <td className="p-3" key={capability}><input type="checkbox" checked={Boolean(item[capability])} onChange={(event) => selectedAdmin && setModulePermission.mutate({ adminId: Number(selectedAdmin.id), module: item.module, canView: capability === "canView" ? event.target.checked : Boolean(item.canView), canManage: capability === "canManage" ? event.target.checked : Boolean(item.canManage), canExport: capability === "canExport" ? event.target.checked : Boolean(item.canExport) })} className="h-4 w-4 accent-blue-600" aria-label={`${moduleLabel(item.module)} ${capability}`} /></td>)}</tr>)}</tbody></table></CardContent></Card><Card><CardHeader><CardTitle>Matriz por tienda</CardTitle></CardHeader><CardContent className="overflow-x-auto p-0"><table className="w-full min-w-[620px] text-sm"><thead className="bg-slate-50 text-left text-slate-500"><tr><th className="p-3">Tienda</th><th className="p-3">Ver</th><th className="p-3">Gestionar</th></tr></thead><tbody className="divide-y">{permissions.data?.stores.map((item: any) => <tr key={item.sellerId}><td className="p-3 font-medium">{item.name}</td><td className="p-3"><input type="checkbox" checked={Boolean(item.canView)} onChange={(event) => selectedAdmin && setStorePermission.mutate({ adminId: Number(selectedAdmin.id), sellerId: Number(item.sellerId), canView: event.target.checked, canManage: Boolean(item.canManage) })} className="h-4 w-4 accent-blue-600" aria-label={`${item.name} ver`} /></td><td className="p-3"><input type="checkbox" checked={Boolean(item.canManage)} onChange={(event) => selectedAdmin && setStorePermission.mutate({ adminId: Number(selectedAdmin.id), sellerId: Number(item.sellerId), canView: Boolean(item.canView), canManage: event.target.checked })} className="h-4 w-4 accent-blue-600" aria-label={`${item.name} gestionar`} /></td></tr>)}</tbody></table>{!permissions.data?.stores.length && <p className="p-5 text-sm text-slate-500">No hay tiendas activas para asignar.</p>}</CardContent></Card></div></section>}
        <section id="admin-moderation" data-admin-section className="scroll-mt-24"><div className="mb-4 flex items-center gap-2"><UserRoundCheck className="h-5 w-5 text-blue-600" /><h2 className="text-2xl font-bold">Moderación y cumplimiento</h2></div><div className="grid grid-cols-1 gap-6 xl:grid-cols-2"><Card><CardHeader><CardTitle>Usuarios individuales</CardTitle></CardHeader><CardContent className="overflow-x-auto p-0"><table className="w-full text-sm"><thead className="bg-slate-50 text-left text-slate-500"><tr><th className="p-4">Usuario</th><th className="p-4">Rol</th><th className="p-4">Estado</th><th className="p-4 text-right">Acción</th></tr></thead><tbody className="divide-y">{moderation.data?.users.map((item: any) => <tr key={item.id}><td className="p-4"><p className="font-medium">{item.name || "Sin nombre"}</p><p className="text-xs text-slate-500">{item.email || "Sin email"}</p></td><td className="p-4">{item.role}</td><td className="p-4">{item.isBlocked ? <Badge variant="destructive">Bloqueado</Badge> : <Badge variant="secondary">Activo</Badge>}</td><td className="p-4 text-right">{canModerate ? <Button size="sm" variant={item.isBlocked ? "default" : "outline"} onClick={() => setUserBlocked.mutate({ userId: Number(item.id), isBlocked: !item.isBlocked, reason: askReason(item.isBlocked ? "desbloqueo" : "bloqueo") })}>{item.isBlocked ? <><CheckCircle2 className="mr-1 h-4 w-4" />Desbloquear</> : <><Ban className="mr-1 h-4 w-4" />Bloquear</>}</Button> : <span className="text-xs text-slate-500">Solo lectura</span>}</td></tr>)}</tbody></table></CardContent></Card><Card><CardHeader><CardTitle>Tiendas y MiPyMEs</CardTitle></CardHeader><CardContent className="overflow-x-auto p-0"><table className="w-full text-sm"><thead className="bg-slate-50 text-left text-slate-500"><tr><th className="p-4">Tienda</th><th className="p-4">Rating</th><th className="p-4">Estado</th><th className="p-4 text-right">Acción</th></tr></thead><tbody className="divide-y">{moderation.data?.stores.map((item: any) => <tr key={item.sellerId}><td className="p-4"><p className="font-medium">{item.name}</p><p className="text-xs text-slate-500">{item.email || "Sin email"}</p></td><td className="p-4">{Number(item.rating || 0).toFixed(1)}</td><td className="p-4">{item.isBlocked ? <Badge variant="destructive">Bloqueada</Badge> : <Badge variant="secondary">Activa</Badge>}</td><td className="p-4 text-right">{canModerate ? <Button size="sm" variant={item.isBlocked ? "default" : "outline"} onClick={() => setSellerBlocked.mutate({ sellerId: Number(item.sellerId), isBlocked: !item.isBlocked, reason: askReason(item.isBlocked ? "reactivación" : "bloqueo") })}>{item.isBlocked ? <><CheckCircle2 className="mr-1 h-4 w-4" />Reactivar</> : <><Ban className="mr-1 h-4 w-4" />Bloquear</>}</Button> : <span className="text-xs text-slate-500">Solo lectura</span>}</td></tr>)}</tbody></table></CardContent></Card></div><Card className="mt-6"><CardHeader><CardTitle>Auditoría de moderación</CardTitle></CardHeader><CardContent className="overflow-x-auto p-0"><table className="w-full text-sm"><thead className="bg-slate-50 text-left text-slate-500"><tr><th className="p-4">Fecha</th><th className="p-4">Administrador</th><th className="p-4">Acción</th><th className="p-4">Objetivo</th><th className="p-4">Motivo</th></tr></thead><tbody className="divide-y">{moderation.data?.audit?.map((item: any) => <tr key={item.id}><td className="whitespace-nowrap p-4">{new Date(item.createdAt).toLocaleString("es-PY")}</td><td className="p-4">{item.actorName || "Administrador"}</td><td className="p-4 capitalize">{item.action}</td><td className="p-4">{item.targetType} #{item.targetId}</td><td className="p-4 text-slate-600">{item.reason || "Sin motivo indicado"}</td></tr>)}</tbody></table>{!moderation.data?.audit?.length && <p className="p-6 text-sm text-slate-500">Aún no hay acciones de moderación registradas.</p>}</CardContent></Card></section>
      </>}<div id="admin-carriers" data-admin-section className="scroll-mt-24"><CarrierAdmin /></div></div>
    <AlertDialog open={Boolean(levelChange)} onOpenChange={(open) => !open && setLevelChange(null)}><AlertDialogContent><AlertDialogHeader><AlertDialogTitle>Confirmar cambio de nivel</AlertDialogTitle><AlertDialogDescription>Vas a cambiar a <strong>{levelChange?.name}</strong> de <strong>{levelLabel(levelChange?.from)}</strong> a <strong>{levelLabel(levelChange?.to)}</strong>. Este cambio modifica sus capacidades administrativas.</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel>Cancelar</AlertDialogCancel><AlertDialogAction onClick={confirmLevelChange} disabled={setAdminLevel.isPending}>{setAdminLevel.isPending ? "Guardando…" : "Confirmar cambio"}</AlertDialogAction></AlertDialogFooter></AlertDialogContent></AlertDialog>
    </SidebarInset>
  </SidebarProvider>;
}

function StarIcon(props: { className?: string }) { return <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={props.className}><path d="m12 2.5 2.94 5.96 6.58.96-4.76 4.64 1.12 6.56L12 17.52l-5.88 3.1 1.12-6.56-4.76-.96 6.58-.96L12 2.5Z" /></svg>; }
