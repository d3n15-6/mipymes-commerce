import { useState } from "react";
import { Loader2, Plus, Trash2, Truck } from "lucide-react";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

type SellerOrder = { id: number; status: string | null; deliveryAddress?: string | null };
const eligible = (status: string | null) => status === "confirmed" || status === "preparing";

export default function DeliveryManagement() {
  const utils = trpc.useUtils();
  // Todos los pedidos de la tienda: la asignación no depende de la página ni de los filtros de "Pedidos".
  const ordersQuery = trpc.orders.getBySeller.useQuery();
  const orders = (ordersQuery.data ?? []) as SellerOrder[];
  const driversQuery = trpc.delivery.drivers.useQuery();
  const carriersQuery = trpc.delivery.carriers.useQuery();
  const assignmentsQuery = trpc.delivery.assignments.useQuery();
  const registerDriver = trpc.delivery.registerDriver.useMutation({ onSuccess: () => utils.delivery.drivers.invalidate(), onError: error => toast.error(error.message) });
  const removeDriver = trpc.delivery.removeDriver.useMutation({ onSuccess: () => { toast.success("Repartidor dado de baja"); utils.delivery.drivers.invalidate(); }, onError: error => toast.error(error.message) });
  const assignDelivery = trpc.delivery.assign.useMutation({ onSuccess: () => { utils.delivery.assignments.invalidate(); utils.orders.getBySeller.invalidate(); utils.orders.listBySeller.invalidate(); } });
  const [driverForm, setDriverForm] = useState({ email: "", name: "", phone: "", vehicleType: "motocicleta", vehiclePlate: "", coverageDepartments: "Central, Asunción" });
  const [orderId, setOrderId] = useState<number | "">("");
  const [deliveryType, setDeliveryType] = useState<"local_driver" | "carrier">("local_driver");
  const [driverId, setDriverId] = useState("");
  const [carrierId, setCarrierId] = useState("");
  const [trackingCode, setTrackingCode] = useState("");
  const [notice, setNotice] = useState("");
  const availableOrders = orders.filter(order => eligible(order.status));
  const assignments = (assignmentsQuery.data ?? []) as Array<Record<string, unknown>>;

  const submitDriver = async () => {
    if (!driverForm.name.trim() || !driverForm.phone.trim()) return;
    await registerDriver.mutateAsync({ ...driverForm, email: driverForm.email.trim() || undefined });
    setDriverForm({ ...driverForm, email: "", name: "", phone: "", vehiclePlate: "" });
    toast.success(driverForm.email.trim() ? "Invitación guardada: el repartidor debe aceptarla en el portal de repartidores" : "Repartidor registrado");
  };
  const submitAssignment = async () => {
    if (!orderId) return;
    try {
      await assignDelivery.mutateAsync({ orderId, deliveryType, driverId: deliveryType === "local_driver" ? Number(driverId) : undefined, carrierId: deliveryType === "carrier" ? Number(carrierId) : undefined, trackingCode: trackingCode || undefined });
      setNotice(`Aviso de entrega enviado para la orden #${orderId}.`);
      setTrackingCode("");
    } catch (error) { setNotice(error instanceof Error ? error.message : "No se pudo asignar el delivery."); }
  };
  return <div className="mt-6 grid gap-6 lg:grid-cols-2">
    <Card>
      <CardHeader><CardTitle className="flex items-center gap-2"><Truck className="h-5 w-5" />Asignar entrega</CardTitle><CardDescription>Solo aparecen órdenes con pago confirmado o en preparación. La asignación habilita el paso a En camino.</CardDescription></CardHeader>
      <CardContent className="space-y-4">
        <select className="w-full rounded-lg border px-3 py-2" value={orderId} onChange={e => setOrderId(e.target.value ? Number(e.target.value) : "")}><option value="">Selecciona una orden</option>{availableOrders.map(order => <option key={order.id} value={order.id}>Orden #{order.id} · {order.status === "confirmed" ? "Pago confirmado" : "Preparando"}</option>)}</select>
        <div className="grid grid-cols-2 gap-2"><Button type="button" variant={deliveryType === "local_driver" ? "default" : "outline"} onClick={() => setDeliveryType("local_driver")}>Repartidor propio</Button><Button type="button" variant={deliveryType === "carrier" ? "default" : "outline"} onClick={() => setDeliveryType("carrier")}>Transportadora nacional</Button></div>
        {deliveryType === "local_driver" ? <select className="w-full rounded-lg border px-3 py-2" value={driverId} onChange={e => setDriverId(e.target.value)}><option value="">Selecciona repartidor disponible</option>{(driversQuery.data ?? []).filter(driver => driver.isAvailable === 1).map(driver => <option key={driver.id} value={driver.id}>{driver.name} · {driver.phone} · {driver.vehicleType}</option>)}</select> : <><select className="w-full rounded-lg border px-3 py-2" value={carrierId} onChange={e => setCarrierId(e.target.value)}><option value="">Selecciona transportadora</option>{(carriersQuery.data ?? []).map(carrier => <option key={carrier.id} value={carrier.id}>{carrier.name}{carrier.coverageDepartments ? ` · ${carrier.coverageDepartments}` : ""}</option>)}</select><Input placeholder="Código de seguimiento (opcional)" value={trackingCode} onChange={e => setTrackingCode(e.target.value)} /></>}
        <Button className="w-full" disabled={assignDelivery.isPending || !orderId || (deliveryType === "local_driver" ? !driverId : !carrierId)} onClick={submitAssignment}>{assignDelivery.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Avisar para entrega</Button>
        {notice && <p className="rounded-lg bg-blue-50 p-3 text-sm text-blue-800">{notice}</p>}
        {!availableOrders.length && <p className="text-sm text-slate-500">Confirma primero el pago de una orden para habilitar su asignación.</p>}
        {assignments.length > 0 && <div className="border-t pt-4"><p className="mb-2 text-sm font-semibold">Asignaciones recientes</p>{assignments.slice(0, 4).map(item => <div key={String(item.id)} className="flex justify-between border-b py-2 text-sm"><span>#{String(item.orderId)} · {String(item.driverName ?? item.carrierName ?? "Sin asignar")}</span><span className="text-slate-500">{String(item.status)}</span></div>)}</div>}
      </CardContent>
    </Card>
    <Card>
      <CardHeader><CardTitle>Repartidores de la tienda</CardTitle><CardDescription>Registra quién recibe avisos de entregas locales y sus departamentos de cobertura.</CardDescription></CardHeader>
      <CardContent className="space-y-3"><Input type="email" placeholder="Correo del repartidor (para que use la app)" value={driverForm.email} onChange={e => setDriverForm({ ...driverForm, email: e.target.value })} /><Input placeholder="Nombre completo" value={driverForm.name} onChange={e => setDriverForm({ ...driverForm, name: e.target.value })} /><div className="grid grid-cols-2 gap-3"><Input placeholder="Teléfono" value={driverForm.phone} onChange={e => setDriverForm({ ...driverForm, phone: e.target.value })} /><Input placeholder="Vehículo" value={driverForm.vehicleType} onChange={e => setDriverForm({ ...driverForm, vehicleType: e.target.value })} /></div><Input placeholder="Matrícula (opcional)" value={driverForm.vehiclePlate} onChange={e => setDriverForm({ ...driverForm, vehiclePlate: e.target.value })} /><Input placeholder="Departamentos de cobertura" value={driverForm.coverageDepartments} onChange={e => setDriverForm({ ...driverForm, coverageDepartments: e.target.value })} /><Button variant="outline" disabled={registerDriver.isPending} onClick={submitDriver}><Plus className="mr-2 h-4 w-4" />Registrar repartidor</Button><div className="space-y-2 pt-3">{driversQuery.isLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : (driversQuery.data ?? []).map(driver => <div key={driver.id} className="rounded-lg border p-3 text-sm"><strong>{driver.name}</strong> · {driver.phone}<div className="text-slate-500">{driver.vehicleType}{driver.vehiclePlate ? ` · ${driver.vehiclePlate}` : ""} · {driver.coverageDepartments || "Cobertura no definida"}</div><div className="mt-1 flex items-center justify-between"><span className={driver.userId ? "text-green-700" : driver.email ? "text-amber-700" : "text-slate-500"}>{driver.userId ? "Vinculado a su cuenta" : driver.email ? `Invitación pendiente: ${driver.email}` : "Sin cuenta: avisas tú por teléfono"}</span><Button variant="ghost" size="icon" aria-label="Dar de baja" disabled={removeDriver.isPending} onClick={() => { if (window.confirm(`¿Dar de baja a ${driver.name}?`)) removeDriver.mutate({ driverId: driver.id }); }}><Trash2 className="h-4 w-4 text-red-600" /></Button></div></div>)}</div></CardContent>
    </Card>
  </div>;
}
