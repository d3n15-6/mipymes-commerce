/** Formas de pago contra entrega que una tienda puede ofrecer. */
export const PAYMENT_METHODS = ["efectivo", "transferencia", "pos"] as const;
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];

export const PAYMENT_METHOD_INFO: Record<PaymentMethod, { label: string; help: string }> = {
  efectivo: { label: "Efectivo", help: "Pagas al recibir el pedido. Indica con cuánto pagarás para que lleven el cambio." },
  transferencia: { label: "Transferencia", help: "Transfieres al alias de la tienda y la tienda confirma el cobro." },
  pos: { label: "POS (tarjeta al recibir)", help: "El repartidor lleva el terminal de la tienda y cobras con tarjeta al llegar. No necesitas wifi ni batería." },
};

export const DEFAULT_PAYMENT_METHODS = "efectivo,transferencia";

export const paymentMethodLabel = (value?: string | null) =>
  PAYMENT_METHOD_INFO[value as PaymentMethod]?.label ?? (value || "No indicado");

/** Convierte el texto guardado por la tienda ("efectivo, pos") en una lista válida, sin repetidos. */
export function parsePaymentMethods(value?: string | null): PaymentMethod[] {
  const found = String(value ?? DEFAULT_PAYMENT_METHODS)
    .split(",").map(item => item.trim().toLowerCase())
    .filter((item): item is PaymentMethod => (PAYMENT_METHODS as readonly string[]).includes(item));
  return Array.from(new Set(found));
}
