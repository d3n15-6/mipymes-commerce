export type DiscountType = "percent" | "fixed";

/** Precio en guaraníes (sin decimales). Devuelve el precio original si el descuento ya no es aplicable. */
export function discountedPrice(price: number, type: DiscountType, value: number) {
  const result = type === "percent" ? price - Math.round((price * value) / 100) : price - value;
  return value > 0 && result > 0 ? result : price;
}
