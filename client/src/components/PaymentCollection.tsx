import { useState } from "react";
import { toast } from "sonner";
import { CheckCircle2 } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { PAYMENT_METHODS, PAYMENT_METHOD_INFO, paymentMethodLabel, type PaymentMethod } from "@shared/payments";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type Order = {
  id: number; status: string | null; totalAmount: number; paymentMethod: string | null; paymentStatus: string;
  cashTendered: number | null; paidMethod: string | null; paymentReference: string | null; paidAt: Date | string | null;
};
const money = (value: number) => `₲${Number(value || 0).toLocaleString("es-PY")}`;

/** Cobro del pedido: la tienda registra cómo se pagó realmente (efectivo, transferencia o POS). */
export default function PaymentCollection({ order, onDone }: { order: Order; onDone: () => void }) {
  const initial = (PAYMENT_METHODS as readonly string[]).includes(order.paymentMethod ?? "") ? (order.paymentMethod as PaymentMethod) : "efectivo";
  const [method, setMethod] = useState<PaymentMethod>(initial);
  const [reference, setReference] = useState("");
  const register = trpc.orders.registerPayment.useMutation({
    onSuccess: () => { toast.success("Cobro registrado"); onDone(); },
    onError: error => toast.error(error.message),
  });
  const closed = order.status === "cancelled" || order.status === "refunded";
  const change = order.paymentMethod === "efectivo" && order.cashTendered ? order.cashTendered - order.totalAmount : 0;

  if (order.paymentStatus === "paid") {
    return (
      <div className="rounded-lg border border-green-200 bg-green-50 p-4 text-sm">
        <p className="flex items-center gap-2 font-semibold text-green-800"><CheckCircle2 className="h-4 w-4" />Cobrado: {money(order.totalAmount)} · {paymentMethodLabel(order.paidMethod)}</p>
        {order.paymentReference && <p className="mt-1 text-green-800">Referencia: {order.paymentReference}</p>}
        {order.paidAt && <p className="text-green-700">{new Date(order.paidAt).toLocaleString("es-PY")}</p>}
      </div>
    );
  }

  return (
    <div className="space-y-3 rounded-lg border p-4">
      <div>
        <p className="font-semibold">Cobro pendiente: {money(order.totalAmount)}</p>
        <p className="text-sm text-slate-600">El cliente eligió: {paymentMethodLabel(order.paymentMethod)}</p>
        {change > 0 && <p className="text-sm font-medium text-amber-700">Pagará con {money(order.cashTendered ?? 0)}: lleva {money(change)} de cambio.</p>}
      </div>
      {closed ? <p className="text-sm text-slate-500">La orden está cancelada o reembolsada: no se puede cobrar.</p> : (
        <>
          <div className="grid gap-2 sm:grid-cols-2">
            <select aria-label="Forma de pago usada" className="rounded-md border px-3 py-2 text-sm" value={method} onChange={e => setMethod(e.target.value as PaymentMethod)}>
              {PAYMENT_METHODS.map(item => <option key={item} value={item}>{PAYMENT_METHOD_INFO[item].label}</option>)}
            </select>
            <Input placeholder={method === "pos" ? "N.º de voucher (opcional)" : method === "transferencia" ? "N.º de comprobante (opcional)" : "Referencia (opcional)"} value={reference} onChange={e => setReference(e.target.value)} />
          </div>
          <p className="text-xs text-slate-500">Si el cliente no pudo pagar como eligió (sin batería, sin wifi), registra la forma con la que finalmente pagó.</p>
          <Button disabled={register.isPending} onClick={() => register.mutate({ orderId: order.id, method, reference: reference || undefined })}>Registrar cobro</Button>
        </>
      )}
    </div>
  );
}
