import { useState } from "react";
import { Loader2, Plus, Truck } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

type SellerOrder = { id: number; status: string | null; deliveryAddress?: string | null };
const eligible = (status: string | null) => status === "confirmed" || status === "preparing";

export default function DeliveryManagement({ orders }: { orders: SellerOrder[] }) {
  const utils = trpc.useUtils();
  const driversQuery = trpc.delivery.drivers.useQuery();
  const carriersQuery = trpc.delivery.carriers.useQuery();
  const assignmentsQuery = trpc.delivery.assignments.useQuery();
  const registerDriver = trpc.delivery.registerDriver.useMutation({ onSuccess: () => utils.delivery.drivers.invalidate() });
  const registerCarrier = trpc.delivery.registerCarrier.useMutation({ onSuccess: () => utils.delivery.carriers.invalidate() });
  const assignDelivery = trpc.delivery.assign.useMutation({ onSuccess: () => { utils.delivery.assignments.invalidate(); utils.orders.getBySeller.invalidate(); } });
  const [driverForm, setDriverForm] = useState({ name: "", phone: "", vehicleType: "motocicleta", vehiclePlate: "", coverageDepartments: "Central, Asunción" });
  const [orderId, setOrderId] = useState<number | "">("");
  const [deliveryType, setDeliveryType] = useState<"local_driver" | "carrier">("local_driver");
  const [driverId, setDriverId] = useState("");
  const [carrierId, setCarrierId] = useState("");
  const [trackingCode, setTrackingCode] = useState("");
  const [notice, setNotice] = useState("");
  const [carrierForm, setCarrierForm] = useState({ name: "", phone: "", coverageDepartments: "" });
  const availableOrders = orders.filter(order => eligible(order.status));
  const assignments = (assignmentsQuery.data ?? []) as Array<Record<string, unknown>>;

  const submitDriver = async () => {
    if (!driverForm.name.trim() || !driverForm.phone.trim()) return;
    await registerDriver.mutateAsync(driverForm);
    setDriverForm({ ...driverForm, name: "", phone: "", vehiclePlate: "" });
  };
  const submitAssignment = async () => {
    if (!orderId) return;
    try {
      await assignDelivery.mutateAsync({ orderId, deliveryType, driverId: deliveryType === "local_driver" ? Number(driverId) : undefined, carrierId: deliveryType === "carrier" ? Number(carrierId) : undefined, trackingCode: trackingCode || undefined });
      setNotice(`Aviso de entrega enviado para la orden #${orderId}.`);
      setTrackingCode("");
    } catch (error) { setNotice(error instanceof Error ? error.message : "No se pudo asignar el delivery."); }
  };
  const submitCarrier = async () => {
    if (!carrierForm.name.trim()) return;
    await registerCarrier.mutateAsync(carrierForm);
    setCarrierForm({ name: "", phone: "", coverageDepartments: "" });
  };

  return <div className="mt-6 grid gap-6 lg:grid-cols-2">
    <Card>
      <CardHeader><CardTitle className="flex items-center gap-2"><Truck className="h-5 w-5" />Asignar entrega</CardTitle><CardDescription>Solo aparecen órdenes con pago confirmado o en preparación. La asignación habilita el paso a En camino.</CardDescription></CardHeader>
      <CardContent className="space-y-4">
        <select className="w-full rounded-lg border px-3 py-2" value={orderId} onChange={e => setOrderId(e.target.value ? Number(e.target.value) : "")}><option value="">Selecciona una orden</option>{availableOrders.map(order => <option key={order.id} value={order.id}>Orden #{order.id} · {order.status === "confirmed" ? "Pago confirmado" : "Preparando"}</option>)}</select>
        <div className="grid grid-cols-2 gap-2"><Button type="button" variant={deliveryType === "local_driver" ? "default" : "outline"} onClick={() => setDeliveryType("local_driver")}>Repartidor propio</Button><Button type="button" variant={deliveryType === "carrier" ? "default" : "outline"} onClick={() => setDeliveryType("carrier")}>Transportadora nacional</Button></div>
        {deliveryType === "local_driver" ? <select className="w-full rounded-lg border px-3 py-2" value={driverId} onChange={e => setDriverId(e.target.value)}><option value="">Selecciona repartidor disponible</option>{(driversQuery.data ?? []).filter(driver => driver.isAvailable === 1).map(driver => <option key={driver.id} value={driver.id}>{driver.name} · {driver.phone} · {driver.vehicleType}</option>)}</select> : <><select className="w-full rounded-lg border px-3 py-2" value={carrierId} onChange={e => setCarrierId(e.target.value)}><option value="">Selecciona transportadora</option>{(carriersQuery.data ?? []).map(carrier => <option key={carrier.id} value={carrier.id}>{carrier.name}{carrier.coverageDepartments ? ` · ${carrier.coverageDepartments}` : ""}</option>)}</select><Input placeholder="Código de seguimiento (opcional)" value={trackingCode} onChange={e => setTrackingCode(e.target.value)} /><div className="rounded-lg border bg-slate-50 p-3 space-y-2"><p className="text-sm font-semibold">Agregar transportadora</p><Input placeholder="Nombre" value={carrierForm.name} onChange={e => setCarrierForm({ ...carrierForm, name: e.target.value })} /><div className="grid grid-cols-2 gap-2"><Input placeholder="Teléfono" value={carrierForm.phone} onChange={e => setCarrierForm({ ...carrierForm, phone: e.target.value })} /><Input placeholder="Departamentos" value={carrierForm.coverageDepartments} onChange={e => setCarrierForm({ ...carrierForm, coverageDepartments: e.target.value })} /></div><Button size="sm" variant="outline" disabled={registerCarrier.isPending} onClick={submitCarrier}>Guardar transportadora</Button></div></>}
        <Button className="w-full" disabled={assignDelivery.isPending || !orderId || (deliveryType === "local_driver" ? !driverId : !carrierId)} onClick={submitAssignment}>{assignDelivery.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Avisar para entrega</Button>
        {notice && <p className="rounded-lg bg-blue-50 p-3 text-sm text-blue-800">{notice}</p>}
        {!availableOrders.length && <p className="text-sm text-slate-500">Confirma primero el pago de una orden para habilitar su asignación.</p>}
        {assignments.length > 0 && <div className="border-t pt-4"><p className="mb-2 text-sm font-semibold">Asignaciones recientes</p>{assignments.slice(0, 4).map(item => <div key={String(item.id)} className="flex justify-between border-b py-2 text-sm"><span>#{String(item.orderId)} · {String(item.driverName ?? item.carrierName ?? "Sin asignar")}</span><span className="text-slate-500">{String(item.status)}</span></div>)}</div>}
      </CardContent>
    </Card>
    <Card>
      <CardHeader><CardTitle>Repartidores de la tienda</CardTitle><CardDescription>Registra quién recibe avisos de entregas locales y sus departamentos de cobertura.</CardDescription></CardHeader>
      <CardContent className="space-y-3"><Input placeholder="Nombre completo" value={driverForm.name} onChange={e => setDriverForm({ ...driverForm, name: e.target.value })} /><div className="grid grid-cols-2 gap-3"><Input placeholder="Teléfono" value={driverForm.phone} onChange={e => setDriverForm({ ...driverForm, phone: e.target.value })} /><Input placeholder="Vehículo" value={driverForm.vehicleType} onChange={e => setDriverForm({ ...driverForm, vehicleType: e.target.value })} /></div><Input placeholder="Matrícula (opcional)" value={driverForm.vehiclePlate} onChange={e => setDriverForm({ ...driverForm, vehiclePlate: e.target.value })} /><Input placeholder="Departamentos de cobertura" value={driverForm.coverageDepartments} onChange={e => setDriverForm({ ...driverForm, coverageDepartments: e.target.value })} /><Button variant="outline" disabled={registerDriver.isPending} onClick={submitDriver}><Plus className="mr-2 h-4 w-4" />Registrar repartidor</Button><div className="space-y-2 pt-3">{driversQuery.isLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : (driversQuery.data ?? []).map(driver => <div key={driver.id} className="rounded-lg border p-3 text-sm"><strong>{driver.name}</strong> · {driver.phone}<div className="text-slate-500">{driver.vehicleType}{driver.vehiclePlate ? ` · ${driver.vehiclePlate}` : ""} · {driver.coverageDepartments || "Cobertura no definida"}</div></div>)}</div></CardContent>
    </Card>
  </div>;
}
