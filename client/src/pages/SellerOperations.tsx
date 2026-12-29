import { useMemo, useState } from "react";
import { Link } from "wouter";
import { ClipboardList, CreditCard, Eye, Loader2, PackageCheck, Search, Truck } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import PaymentCollection from "@/components/PaymentCollection";

type Order = {
  id: number;
  createdAt: Date | string;
  totalAmount: number;
  status: string | null;
  paymentStatus: string | null;
  paymentMethod: string | null;
  cashTendered: number | null;
  paidMethod: string | null;
  paymentReference: string | null;
  paidAt: Date | string | null;
  deliveryAddress: string | null;
};

const money = (value: number) => `₲${Number(value || 0).toLocaleString("es-PY")}`;

const statusLabel: Record<string, string> = {
  pending: "Pendiente de revisión",
  confirmed: "Confirmado",
  preparing: "En preparación",
  shipped: "En camino",
  delivered: "Entregado",
  completed: "Completado",
  cancelled: "Cancelado",
  refunded: "Reembolsado",
};

const paymentLabel: Record<string, string> = {
  pending: "Pago pendiente",
  paid: "Pago registrado",
  rejected: "Pago rechazado",
};

const lanes = [
  { key: "pending", title: "Recepción", description: "Pedidos nuevos que requieren revisión.", icon: ClipboardList, color: "amber" },
  { key: "confirmed", title: "Confirmados", description: "Pedidos aceptados por la tienda.", icon: CreditCard, color: "blue" },
  { key: "preparing", title: "Preparación", description: "Pedidos que están siendo preparados.", icon: PackageCheck, color: "purple" },
  { key: "shipped", title: "Despacho", description: "Pedidos entregados al delivery o transportadora.", icon: Truck, color: "indigo" },
] as const;

export default function SellerOperations() {
  const { user, loading: authLoading } = useAuth();
  const enabled = user?.role === "seller";
  const ordersQuery = trpc.orders.getBySeller.useQuery(undefined, { enabled });
  const utils = trpc.useUtils();
  const [search, setSearch] = useState("");
  const [selectedOrderId, setSelectedOrderId] = useState<number | null>(null);

  const orders = (ordersQuery.data ?? []) as Order[];
  const detailQuery = trpc.orders.getDetails.useQuery({ orderId: selectedOrderId ?? 0 }, { enabled: enabled && selectedOrderId !== null });
  const filteredOrders = useMemo(() => {
    const needle = search.trim().toLowerCase();
    if (!needle) return orders;
    return orders.filter(order => `${order.id} ${order.paymentMethod ?? ""} ${order.deliveryAddress ?? ""}`.toLowerCase().includes(needle));
  }, [orders, search]);
  const activeOrders = orders.filter(order => !["delivered", "completed", "cancelled", "refunded"].includes(order.status ?? ""));
  const pendingPayments = orders.filter(order => (order.paymentStatus ?? "pending") === "pending" && !["cancelled", "refunded"].includes(order.status ?? ""));

  if (authLoading || (enabled && ordersQuery.isLoading)) {
    return <><Navbar /><main className="mx-auto max-w-7xl px-4 py-16 text-center"><Loader2 className="mx-auto h-8 w-8 animate-spin" /><p className="mt-3 text-slate-600">Cargando centro de operaciones...</p></main><Footer /></>;
  }

  if (!user || user.role !== "seller") {
    return <><Navbar /><main className="mx-auto max-w-7xl px-4 py-16 text-center"><h1 className="text-2xl font-bold">Acceso exclusivo para vendedores</h1><p className="mt-2 text-slate-600">Inicia sesión con una cuenta de vendedor para consultar la operación de tu tienda.</p></main><Footer /></>;
  }

  return <div className="min-h-screen bg-slate-50"><Navbar /><main className="mx-auto max-w-7xl px-4 py-8">
    <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
      <div><p className="text-sm font-semibold uppercase tracking-wider text-emerald-700">Operación de tienda</p><h1 className="mt-1 text-4xl font-bold">Centro de Operaciones</h1><p className="mt-2 max-w-3xl text-slate-600">Vista inicial para supervisar pedidos de supermercados y tiendas. En esta fase solo se consulta la cola; las acciones y la asignación de empleados se incorporarán progresivamente.</p></div>
      <Link href="/seller-dashboard"><a><Button variant="outline">Volver al panel comercial</Button></a></Link>
    </div>

    <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <Metric title="Pedidos activos" value={activeOrders.length} detail="Sin contar entregados o cancelados" />
      <Metric title="Pagos pendientes" value={pendingPayments.length} detail="Requieren validación de la tienda" />
      <Metric title="En preparación" value={orders.filter(order => order.status === "preparing").length} detail="Pedidos en armado" />
      <Metric title="Listos para despacho" value={orders.filter(order => order.status === "confirmed").length} detail="Confirmados y aún sin preparar" />
    </div>

    <Card>
      <CardHeader><CardTitle>Cola operativa</CardTitle><CardDescription>Los pedidos permanecen agrupados por su estado actual. La confirmación de pago todavía se realiza desde el detalle del pedido.</CardDescription><div className="relative max-w-md"><Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" /><Input className="pl-9" placeholder="Buscar por pedido, pago o dirección" value={search} onChange={event => setSearch(event.target.value)} /></div></CardHeader>
      <CardContent><div className="grid gap-5 xl:grid-cols-4">{lanes.map(lane => { const LaneIcon = lane.icon; const laneOrders = filteredOrders.filter(order => order.status === lane.key); return <section key={lane.key} className="min-h-56 rounded-xl border bg-slate-50 p-3"><div className="mb-3 flex items-start justify-between gap-2"><div><h2 className="flex items-center gap-2 font-semibold"><LaneIcon className="h-4 w-4 text-slate-600" />{lane.title}</h2><p className="mt-1 text-xs text-slate-500">{lane.description}</p></div><span className="rounded-full bg-white px-2 py-1 text-xs font-semibold text-slate-600">{laneOrders.length}</span></div>{laneOrders.length === 0 ? <p className="rounded-lg border border-dashed bg-white p-4 text-center text-sm text-slate-500">Sin pedidos en esta etapa.</p> : <div className="space-y-3">{laneOrders.map(order => <article key={order.id} className="rounded-lg border bg-white p-3 shadow-sm"><div className="flex items-start justify-between gap-2"><div><p className="font-semibold">Pedido #{order.id}</p><p className="text-xs text-slate-500">{new Date(order.createdAt).toLocaleString("es-PY")}</p></div><p className="font-semibold">{money(order.totalAmount)}</p></div><div className="mt-3 flex flex-wrap gap-2 text-xs"><span className="rounded-full bg-slate-100 px-2 py-1 text-slate-700">{statusLabel[order.status ?? ""] ?? "Sin estado"}</span><span className={`rounded-full px-2 py-1 ${(order.paymentStatus ?? "pending") === "paid" ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"}`}>{paymentLabel[order.paymentStatus ?? "pending"] ?? "Pago pendiente"}</span></div><p className="mt-3 truncate text-sm text-slate-600">{order.deliveryAddress || "Sin dirección de entrega"}</p><Button variant="link" className="mt-2 h-auto px-0 text-emerald-700" onClick={() => setSelectedOrderId(order.id)}><Eye className="mr-1 h-4 w-4" />Ver detalle y pago</Button></article>)}</div>}</section>; })}</div></CardContent>
    </Card>
    <Dialog open={selectedOrderId !== null} onOpenChange={open => !open && setSelectedOrderId(null)}><DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl"><DialogHeader><DialogTitle>Operación del pedido {selectedOrderId ? `#${selectedOrderId}` : ""}</DialogTitle><DialogDescription>Revisa la información del pedido y registra el cobro acordado con la tienda.</DialogDescription></DialogHeader>{detailQuery.isLoading ? <Loader2 className="mx-auto my-8 h-6 w-6 animate-spin" /> : detailQuery.isError || !detailQuery.data ? <p className="rounded-lg bg-red-50 p-4 text-red-700">No se pudo cargar el detalle del pedido.</p> : <div className="space-y-5"><div className="grid gap-3 rounded-lg bg-slate-50 p-4 sm:grid-cols-2"><Info label="Estado" value={statusLabel[detailQuery.data.order.status ?? ""] ?? "Sin estado"} /><Info label="Dirección" value={detailQuery.data.order.deliveryAddress || "Sin dirección"} /><Info label="Método elegido" value={detailQuery.data.order.paymentMethod || "Sin método"} /><Info label="Total" value={money(detailQuery.data.order.totalAmount)} /></div><PaymentCollection order={detailQuery.data.order} onDone={() => { utils.orders.getBySeller.invalidate(); detailQuery.refetch(); }} /><div><h3 className="mb-2 font-semibold">Productos</h3><div className="divide-y rounded-lg border">{detailQuery.data.items.map(item => <div key={item.id} className="flex justify-between gap-3 p-3 text-sm"><span>{item.quantity} × {item.productName || `Producto #${item.productId}`}</span><span className="font-medium">{money(item.quantity * item.priceAtPurchase)}</span></div>)}</div></div></div>}</DialogContent></Dialog>
  </main><Footer /></div>;
}

function Metric({ title, value, detail }: { title: string; value: number; detail: string }) { return <Card><CardContent className="pt-5"><p className="text-sm text-slate-600">{title}</p><p className="mt-2 text-3xl font-bold">{value}</p><p className="mt-1 text-xs text-slate-500">{detail}</p></CardContent></Card>; }
function Info({ label, value }: { label: string; value: string }) { return <div><p className="text-xs text-slate-500">{label}</p><p className="mt-1 break-words text-sm font-medium">{value}</p></div>; }
