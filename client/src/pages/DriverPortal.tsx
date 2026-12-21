import { Loader2, MapPin, PackageCheck, Truck } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";

const statusLabel: Record<string, string> = { notified: "Nueva", accepted: "Aceptada", picked_up: "En reparto", delivered: "Entregada" };
const nextStatus: Record<string, "accepted" | "picked_up" | "delivered"> = { notified: "accepted", accepted: "picked_up", picked_up: "delivered" };
const nextLabel: Record<string, string> = { notified: "Aceptar entrega", accepted: "Marcar recogida", picked_up: "Confirmar entrega" };

export default function DriverPortal() {
  const { user, loading } = useAuth();
  const query = trpc.delivery.myAssignments.useQuery(undefined, { enabled: user?.role === "driver" });
  const utils = trpc.useUtils();
  const update = trpc.delivery.updateAssignment.useMutation({ onSuccess: () => utils.delivery.myAssignments.invalidate() });
  if (loading) return <Shell><Loading /></Shell>;
  if (!user || user.role !== "driver") return <Shell><main className="mx-auto max-w-3xl px-4 py-16 text-center"><h1 className="text-2xl font-bold">Acceso exclusivo para repartidores</h1><p className="mt-2 text-slate-600">Inicia sesión con una cuenta habilitada para gestionar entregas.</p></main></Shell>;
  const assignments = (query.data ?? []) as Array<Record<string, unknown>>;
  return <Shell><main className="mx-auto max-w-5xl px-4 py-8"><div className="mb-8"><p className="text-sm font-semibold uppercase tracking-wide text-blue-600">Operaciones de delivery</p><h1 className="mt-2 text-4xl font-bold">Mis entregas</h1><p className="mt-2 text-slate-600">Acepta, recoge y confirma únicamente los pedidos asignados a tu cuenta.</p></div>{query.isLoading ? <Loading /> : query.isError ? <div className="rounded-lg bg-red-50 p-4 text-red-700">No se pudieron cargar tus entregas.</div> : assignments.length === 0 ? <Card><CardContent className="py-16 text-center"><Truck className="mx-auto h-12 w-12 text-slate-300" /><p className="mt-4 font-medium">No tienes entregas asignadas</p><p className="mt-1 text-sm text-slate-500">Cuando una tienda te avise de un pedido, aparecerá aquí.</p></CardContent></Card> : <div className="grid gap-5 md:grid-cols-2">{assignments.map(item => { const status = String(item.status); const action = nextStatus[status]; return <Card key={String(item.id)}><CardHeader><div className="flex items-start justify-between gap-3"><div><CardTitle>Orden #{String(item.orderId)}</CardTitle><CardDescription>{String(item.storeName ?? "Tienda MiPyME")}</CardDescription></div><span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold text-blue-800">{statusLabel[status] ?? status}</span></div></CardHeader><CardContent className="space-y-3"><div className="flex gap-2 text-sm text-slate-700"><MapPin className="h-4 w-4 shrink-0 text-slate-400" /><span>{String(item.deliveryAddress ?? "Dirección no disponible")}</span></div><div className="flex justify-between border-t pt-3 text-sm"><span>Total del pedido</span><strong>₲{Number(item.totalAmount ?? 0).toLocaleString("es-PY")}</strong></div>{action && <Button className="w-full" disabled={update.isPending} onClick={() => update.mutate({ assignmentId: Number(item.id), status: action })}>{update.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}{nextLabel[status]}</Button>}{status === "delivered" && <p className="flex items-center gap-2 text-sm font-medium text-green-700"><PackageCheck className="h-4 w-4" />Entrega completada</p>}</CardContent></Card>; })}</div>}</main></Shell>;
}

function Shell({ children }: { children: React.ReactNode }) { return <div className="min-h-screen bg-slate-50"><Navbar />{children}<Footer /></div>; }
function Loading() { return <div className="py-16 text-center"><Loader2 className="mx-auto h-8 w-8 animate-spin" /><p className="mt-3 text-slate-600">Cargando entregas...</p></div>; }
