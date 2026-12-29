import { PAYMENT_METHODS, PAYMENT_METHOD_INFO, parsePaymentMethods, type PaymentMethod } from "@shared/payments";

/** La tienda marca qué formas de pago acepta; se guarda como texto separado por comas. */
export default function PaymentMethodsPicker({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  const selected = parsePaymentMethods(value);
  const toggle = (method: PaymentMethod) => {
    const next = selected.includes(method) ? selected.filter(item => item !== method) : [...selected, method];
    onChange(PAYMENT_METHODS.filter(item => next.includes(item)).join(","));
  };
  return (
    <fieldset className="space-y-2 rounded-md border p-3">
      <legend className="px-1 text-sm font-medium">Formas de pago (contra entrega)</legend>
      {PAYMENT_METHODS.map(method => (
        <label key={method} className="flex cursor-pointer gap-2 text-sm">
          <input type="checkbox" className="mt-1" checked={selected.includes(method)} onChange={() => toggle(method)} />
          <span><span className="font-medium">{PAYMENT_METHOD_INFO[method].label}</span><span className="block text-xs text-slate-500">{method === "pos" ? "Tu repartidor lleva el terminal de tarjeta." : method === "transferencia" ? "Muestra tu alias al cliente." : "El repartidor cobra y da el cambio."}</span></span>
        </label>
      ))}
      {selected.length === 0 && <p className="text-xs text-red-600">Marca al menos una forma de pago, o los clientes no podrán comprar.</p>}
    </fieldset>
  );
}
