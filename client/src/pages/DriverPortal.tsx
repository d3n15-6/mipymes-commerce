import { useState } from "react";
import { toast } from "sonner";
import { Loader2, MapPin, Phone, Truck } from "lucide-react";
import { PAYMENT_METHODS, PAYMENT_METHOD_INFO, paymentMethodLabel, type PaymentMethod } from "@shared/payments";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";

type Assignment = {
  id: number; orderId: number; status: string; storeName: string; deliveryAddress: string | null; phone: string | null; totalAmount: number;
  orderStatus: string; paymentMethod: string | null; paymentStatus: string; cashTendered: number | null; paidMethod: string | null; paymentReference: string | null;
};
const statusLabel: Record<string, string> = { notified: "Nueva", accepted: "Aceptada", picked_up: "En reparto", delivered: "Entregada" };
const nextStatus: Record<string, "accepted" | "picked_up" | "delivered"> = { notified: "accepted", accepted: "picked_up", picked_up: "delivered" };
const nextLabel: Record<string, string> = { notified: "Aceptar entrega", accepted: "Marcar recogida", picked_up: "Confirmar entrega" };
const money = (value: number) => `₲ ${Number(value || 0).toLocaleString("es-PY")}`;

function Shell({ children }: { children: React.ReactNode }) {
  return <div className="min-h-screen bg-slate-50"><Navbar />{children}<Footer /></div>;
}
function Notice({ title, text, children }: { title: string; text: string; children?: React.ReactNode }) {
  return <Shell><main className="mx-auto max-w-3xl px-4 py-16 text-center"><h1 className="text-2xl font-bold">{title}</h1><p className="mt-2 text-slate-600">{text}</p><div className="mt-6 space-y-3">{children}</div></main></Shell>;
}

function Collection({ item, onDone }: { item: Assignment; onDone: () => void }) {
  const initial = (PAYMENT_METHODS as readonly string[]).includes(item.paymentMethod ?? "") ? (item.paymentMethod as PaymentMethod) : "efectivo";
  const [method, setMethod] = useState<PaymentMethod>(initial);
  const [reference, setReference] = useState("");
  const collect = trpc.delivery.collectPayment.useMutation({ onSuccess: () => { toast.success("Cobro registrado"); onDone(); }, onError: error => toast.error(error.message) });
  const change = item.paymentMethod === "efectivo" && item.cashTendered ? item.cashTendered - item.totalAmount : 0;
  if (item.paymentStatus === "paid") return <p className="rounded-lg bg-green-50 p-3 text-sm font-medium text-green-800">Cobrado: {money(item.totalAmount)} · {paymentMethodLabel(item.paidMethod)}{item.paymentReference ? ` · ${item.paymentReference}` : ""}</p>;
  return (
    <div className="space-y-2 rounded-lg border p-3">
      <p className="font-semibold">Cobrar {money(item.totalAmount)} <span className="font-normal text-slate-600">· el cliente eligió {paymentMethodLabel(item.paymentMethod)}</span></p>
      {change > 0 && <p className="text-sm font-medium text-amber-700">Paga con {money(item.cashTendered ?? 0)}: lleva {money(change)} de cambio.</p>}
      {item.status === "notified" ? <p className="text-sm text-slate-500">Acepta la entrega para poder cobrar.</p> : (
        <>
          <div className="grid gap-2 sm:grid-cols-2">
            <select aria-label="Forma de pago usada" className="rounded-md border px-3 py-2 text-sm" value={method} onChange={e => setMethod(e.target.value as PaymentMethod)}>
              {PAYMENT_METHODS.map(option => <option key={option} value={option}>{PAYMENT_METHOD_INFO[option].label}</option>)}
            </select>
            <Input placeholder={method === "pos" ? "N.º de voucher (opcional)" : "Referencia (opcional)"} value={reference} onChange={e => setReference(e.target.value)} />
          </div>
          <Button disabled={collect.isPending} onClick={() => collect.mutate({ assignmentId: item.id, method, reference: reference || undefined })}>Registrar cobro</Button>
        </>
      )}
    </div>
  );
}

export default function DriverPortal() {
  const { user, loading } = useAuth();
  const utils = trpc.useUtils();
  const isDriver = user?.role === "driver";
  const invitations = trpc.delivery.myInvitations.useQuery(undefined, { enabled: Boolean(user) && !isDriver });
  const query = trpc.delivery.myAssignments.useQuery(undefined, { enabled: isDriver });
  const accept = trpc.delivery.acceptInvitation.useMutation({
    onSuccess: async () => { toast.success("Ya eres repartidor de esta tienda"); await Promise.all([utils.auth.me.invalidate(), utils.delivery.myInvitations.invalidate()]); },
    onError: error => toast.error(error.message),
  });
  const update = trpc.delivery.updateAssignment.useMutation({ onSuccess: () => utils.delivery.myAssignments.invalidate(), onError: error => toast.error(error.message) });

  if (loading) return <Shell><div className="py-16 text-center"><Loader2 className="mx-auto h-8 w-8 animate-spin" /></div></Shell>;
  if (!user) return <Notice title="Portal de repartidores" text="Inicia sesión con la cuenta con la que te invitó la tienda." />;
  if (user.role === "admin" || user.role === "seller") return <Notice title="Esta cuenta no puede ser repartidor" text="Entra con otra cuenta para repartir pedidos." />;

  if (!isDriver) {
    const pending = invitations.data ?? [];
    if (pending.length === 0) return <Notice title="Acceso exclusivo para repartidores" text="No tienes invitaciones pendientes. Pide a la tienda que te invite con el correo de esta cuenta." />;
    return (
      <Notice title="Tienes invitaciones de reparto" text="Al aceptar, tu cuenta pasa a ser de repartidor y ya no podrá hacer compras. Podrás usar otra cuenta para comprar.">
        {pending.map(invitation => (
          <Card key={invitation.id}><CardContent className="flex items-center justify-between gap-3 pt-6 text-left">
            <div><p className="font-semibold">{invitation.storeName}</p><p className="text-sm text-slate-600">Te invitó como {invitation.name}</p></div>
            <Button disabled={accept.isPending} onClick={() => accept.mutate({ driverId: invitation.id })}>Aceptar</Button>
          </CardContent></Card>
        ))}
      </Notice>
    );
  }

  const assignments = (query.data ?? []) as unknown as Assignment[];
  return (
    <Shell>
      <main className="mx-auto max-w-4xl px-4 py-8">
        <p className="text-sm font-semibold uppercase tracking-wide text-blue-600">Operaciones de delivery</p>
        <h1 className="mb-6 text-3xl font-bold">Mis entregas</h1>
        {query.isLoading ? <div className="py-12 text-center"><Loader2 className="mx-auto h-8 w-8 animate-spin" /></div>
          : assignments.length === 0 ? <p className="py-12 text-center text-slate-500">Todavía no tienes entregas asignadas.</p>
          : <div className="space-y-4">{assignments.map(item => (
            <Card key={item.id}><CardContent className="space-y-3 pt-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-lg font-bold">Orden #{item.orderId} · {item.storeName}</p>
                <span className="rounded-full bg-blue-100 px-3 py-1 text-sm font-medium text-blue-800">{statusLabel[item.status] ?? item.status}</span>
              </div>
              <p className="flex items-center gap-2 text-sm"><MapPin className="h-4 w-4 text-slate-400" />{item.deliveryAddress || "Sin dirección"}</p>
              {item.phone && <p className="flex items-center gap-2 text-sm"><Phone className="h-4 w-4 text-slate-400" /><a className="text-blue-600" href={`tel:${item.phone}`}>{item.phone}</a></p>}
              <Collection item={item} onDone={() => utils.delivery.myAssignments.invalidate()} />
              {nextStatus[item.status] && (
                <Button className="w-full" disabled={update.isPending} onClick={() => update.mutate({ assignmentId: item.id, status: nextStatus[item.status] })}>
                  <Truck className="mr-2 h-4 w-4" />{nextLabel[item.status]}
                </Button>
              )}
              {item.status === "picked_up" && item.paymentStatus !== "paid" && item.paymentMethod !== "transferencia" && <p className="text-xs text-amber-700">Recuerda registrar el cobro antes de confirmar la entrega.</p>}
            </CardContent></Card>
          ))}</div>}
      </main>
    </Shell>
  );
}
