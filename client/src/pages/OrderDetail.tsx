import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AlertCircle, ArrowLeft, CheckCircle2, Clock3, CreditCard, MapPin, Package, Truck, UserRound } from "lucide-react";
import { Link, useRoute } from "wouter";
import { paymentMethodLabel } from "@shared/payments";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { toast } from "sonner";
import type { ReactNode } from "react";

const statusLabels: Record<string, string> = {
  pending: "Pendiente",
  confirmed: "Confirmada",
  preparing: "Preparando",
  shipped: "En camino",
  delivered: "Entregada",
  completed: "Completada",
  cancelled: "Cancelada",
  refunded: "Reembolsada",
};

const money = (value: number | null | undefined) => `₲ ${Number(value || 0).toLocaleString("es-PY")}`;
const dateTime = (value: string | Date | null | undefined) => value ? format(new Date(value), "dd/MM/yyyy HH:mm", { locale: es }) : "—";

export default function OrderDetail() {
  const { user } = useAuth();
  const [, params] = useRoute("/orders/:id");
  const orderId = Number(params?.id);
  const utils = trpc.useUtils();
  const { data, isLoading, error } = trpc.orders.getDetails.useQuery(
    { orderId },
    { enabled: !!user && Number.isInteger(orderId) && orderId > 0 },
  );
  const cancel = trpc.orders.updateStatus.useMutation({
    onSuccess: () => {
      toast.success("Pedido cancelado");
      utils.orders.getDetails.invalidate({ orderId });
      utils.orders.getByBuyer.invalidate();
    },
    onError: (mutationError) => toast.error(mutationError.message),
  });

  if (!user) {
    return <PageShell><EmptyState title="Inicia sesión para ver el pedido" description="Necesitas estar autenticado para acceder al detalle de tus órdenes." /> </PageShell>;
  }
  if (isLoading) {
    return <PageShell><div className="flex justify-center py-24"><div className="h-12 w-12 animate-spin rounded-full border-b-2 border-blue-600" /></div></PageShell>;
  }
  if (error || !data) {
    return <PageShell><EmptyState title="No se pudo cargar el pedido" description={error?.message || "La orden no existe o no tienes permiso para verla."} /></PageShell>;
  }

  const { order, customer, items, history } = data as any;
  const status = order.status || "pending";
  const timeline = history?.length ? history : [{ toStatus: status, note: "Pedido registrado", createdAt: order.createdAt }];
  const canCancel = status === "pending" && order.buyerId === user.id;
  const paymentName = paymentMethodLabel(order.paidMethod || order.paymentMethod || "");

  return (
    <PageShell>
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <Link href="/orders" className="mb-3 inline-flex items-center gap-1 text-sm text-blue-700 hover:underline"><ArrowLeft className="h-4 w-4" /> Volver a mis órdenes</Link>
            <p className="text-sm text-slate-500">Marketplace / Detalle de pedido</p>
            <h1 className="text-3xl font-bold tracking-tight text-slate-900">Detalle de la orden #{order.id}</h1>
            <p className="mt-1 text-sm text-slate-500">Creada el {dateTime(order.createdAt)}</p>
          </div>
          <div className="flex items-center gap-3">
            <Badge className="px-3 py-1 text-sm">{statusLabels[status] || status}</Badge>
            {canCancel && <Button variant="outline" disabled={cancel.isPending} onClick={() => { if (window.confirm(`¿Cancelar la orden #${order.id}?`)) cancel.mutate({ orderId: order.id, status: "cancelled" }); }}>Cancelar pedido</Button>}
          </div>
        </div>

        <div className="grid gap-6 xl:grid-cols-[minmax(0,2fr)_minmax(280px,1fr)]">
          <div className="space-y-6">
            <Card>
              <CardHeader className="flex-row items-center justify-between space-y-0"><CardTitle>Productos del pedido</CardTitle><span className="text-sm text-slate-500">{items.length} producto(s)</span></CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[620px] text-sm">
                    <thead className="border-b bg-slate-50 text-left text-xs uppercase text-slate-500"><tr><th className="p-3">Producto</th><th className="p-3">Precio</th><th className="p-3">Cantidad</th><th className="p-3 text-right">Total</th></tr></thead>
                    <tbody className="divide-y">
                      {items.map((item: any) => <tr key={item.id}>
                        <td className="p-3"><div className="flex items-center gap-3"><div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-slate-100">{item.imageUrl ? <img src={item.imageUrl} alt={item.productName || "Producto"} className="h-full w-full object-cover" /> : <Package className="h-6 w-6 text-slate-400" />}</div><span className="font-medium text-slate-800">{item.productName || "Producto no disponible"}</span></div></td>
                        <td className="p-3">{money(item.priceAtPurchase)}</td><td className="p-3">{item.quantity}</td><td className="p-3 text-right font-semibold">{money(Number(item.priceAtPurchase || 0) * Number(item.quantity || 0))}</td>
                      </tr>)}
                    </tbody>
                  </table>
                </div>
                <div className="mt-5 flex justify-end border-t pt-4"><dl className="w-full max-w-sm space-y-2 text-sm"><div className="flex justify-between"><dt className="text-slate-500">Subtotal</dt><dd>{money(order.subtotal)}</dd></div><div className="flex justify-between"><dt className="text-slate-500">Descuento</dt><dd className="text-green-700">-{money(order.discount)}</dd></div><div className="flex justify-between"><dt className="text-slate-500">Envío</dt><dd>{Number(order.shipping || 0) ? money(order.shipping) : "Gratis"}</dd></div><div className="flex justify-between border-t pt-3 text-base font-bold"><dt>Total</dt><dd className="text-blue-700">{money(order.totalAmount)}</dd></div></dl></div>
              </CardContent>
            </Card>

            <Card><CardHeader><CardTitle className="flex items-center gap-2"><Truck className="h-5 w-5 text-blue-600" /> Estado del pedido</CardTitle></CardHeader><CardContent><div className="space-y-5">{timeline.map((event: any, index: number) => <div key={event.id || `${event.toStatus}-${index}`} className="relative flex gap-3"><div className={`z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${index === timeline.length - 1 ? "bg-blue-600 text-white" : "bg-blue-100 text-blue-700"}`}>{index === timeline.length - 1 ? <CheckCircle2 className="h-5 w-5" /> : <Clock3 className="h-5 w-5" />}</div>{index < timeline.length - 1 && <div className="absolute left-[17px] top-9 h-full w-px bg-blue-100" />}<div><p className="font-semibold text-slate-800">{statusLabels[event.toStatus] || event.toStatus}</p><p className="text-sm text-slate-500">{dateTime(event.createdAt)}</p>{event.note && <p className="mt-1 text-sm text-slate-600">{event.note}</p>}</div></div>)}</div></CardContent></Card>
          </div>

          <aside className="space-y-6">
            <Card><CardHeader><CardTitle className="flex items-center gap-2"><UserRound className="h-5 w-5 text-slate-500" /> Cliente</CardTitle></CardHeader><CardContent className="space-y-2 text-sm"><p className="font-semibold text-slate-900">{customer?.name || "Cliente"}</p><p className="text-slate-600">{customer?.email || "Correo no disponible"}</p>{order.phone && <p className="text-slate-600">{order.phone}</p>}</CardContent></Card>
            <Card><CardHeader><CardTitle className="flex items-center gap-2"><MapPin className="h-5 w-5 text-slate-500" /> Dirección de entrega</CardTitle></CardHeader><CardContent className="text-sm text-slate-700"><p>{order.deliveryAddress || "No especificada"}</p>{order.notes && <p className="mt-3 border-t pt-3 text-slate-500">Nota: {order.notes}</p>}</CardContent></Card>
            <Card><CardHeader><CardTitle className="flex items-center gap-2"><CreditCard className="h-5 w-5 text-slate-500" /> Detalles del pago</CardTitle></CardHeader><CardContent className="space-y-3 text-sm"><Info label="Método" value={paymentName || "No especificado"} /><Info label="Estado" value={order.paymentStatus === "paid" ? "Cobrado" : "Pendiente de cobro"} valueClass={order.paymentStatus === "paid" ? "text-green-700" : "text-amber-700"} />{(order.paymentId || order.paymentReference || order.pagoparTransactionHash) && <Info label="Transacción" value={order.paymentId || order.paymentReference || order.pagoparTransactionHash} />}<Info label="Monto total" value={money(order.totalAmount)} /></CardContent></Card>
            <Card><CardHeader><CardTitle className="flex items-center gap-2"><Package className="h-5 w-5 text-slate-500" /> Logística</CardTitle></CardHeader><CardContent className="text-sm text-slate-600"><p>Entrega gestionada por la tienda</p><p className="mt-1">Estado: <span className="font-medium text-slate-900">{statusLabels[status] || status}</span></p></CardContent></Card>
          </aside>
        </div>
      </main>
    </PageShell>
  );
}

function Info({ label, value, valueClass = "text-slate-900" }: { label: string; value: string; valueClass?: string }) {
  return <div className="flex items-start justify-between gap-3"><span className="text-slate-500">{label}</span><span className={`text-right font-medium ${valueClass}`}>{value}</span></div>;
}

function PageShell({ children }: { children: ReactNode }) { return <div className="min-h-screen bg-slate-50"><Navbar />{children}<Footer /></div>; }
function EmptyState({ title, description }: { title: string; description: string }) { return <div className="mx-auto max-w-xl px-4 py-24 text-center"><AlertCircle className="mx-auto mb-4 h-14 w-14 text-red-400" /><h1 className="text-2xl font-bold text-slate-900">{title}</h1><p className="mt-2 text-slate-600">{description}</p><Link href="/orders" className="mt-6 inline-block text-blue-700 hover:underline">Volver a mis órdenes</Link></div>; }
