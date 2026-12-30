import { describe, expect, it } from "vitest";
import { discountedPrice } from "../shared/discounts";
import { appRouter } from "./routers";
import * as db from "./db";

describe("precio con descuento", () => {
  it("redondea en guaraníes y nunca deja el precio en cero o negativo", () => {
    expect(discountedPrice(9999, "percent", 10)).toBe(8999);
    expect(discountedPrice(10000, "fixed", 2500)).toBe(7500);
    expect(discountedPrice(2000, "fixed", 2500)).toBe(2000);
  });
});

describe.skipIf(!process.env.DATABASE_URL)("descuentos de una tienda", () => {
  const run = Date.now();
  const make = async (name: string, role: "buyer" | "seller") => {
    await db.upsertUser({ openId: `${name}-${run}`, name });
    const user = { ...(await db.getUserByOpenId(`${name}-${run}`))!, role };
    return { user, api: appRouter.createCaller({ user, req: {} as any, res: {} as any }) };
  };

  it("se aplica en catálogo, carrito y pedido, y avisa si el precio cambia", async () => {
    const seller = await make("desc-v", "seller");
    const other = await make("desc-o", "seller");
    const buyer = await make("desc-c", "buyer");
    await db.createSellerProfile(seller.user.id, { businessName: `Desc ${run}` });
    await seller.api.products.create({ name: `Yerba ${run}`, price: 20000, categoryId: 1, stock: 10 });
    const [product] = (await seller.api.products.listMine({ search: `Yerba ${run}` })).items;
    const dates = { startsAt: new Date(Date.now() - 60_000).toISOString(), endsAt: new Date(Date.now() + 3_600_000).toISOString() };
    const input = { productId: product.id, type: "percent" as const, value: 25, ...dates };

    await expect(other.api.discounts.create(input)).rejects.toThrow("no encontrado");
    await seller.api.discounts.create(input);
    await expect(seller.api.discounts.create(input)).rejects.toThrow("ya tiene un descuento");
    expect(await seller.api.products.detail({ id: product.id })).toMatchObject({ price: 15000, originalPrice: 20000 });

    await buyer.api.cart.addItem({ productId: product.id, quantity: 2 });
    expect((await buyer.api.orders.checkoutPreview())[0].subtotal).toBe(30000);
    const checkout = (expectedSubtotal: number) => buyer.api.orders.checkout({ attemptKey: `descuento-${run}-${expectedSubtotal}`, deliveryAddress: "Calle 1, Ayolas", phone: "0981000000", payments: [{ sellerId: seller.user.id, method: "efectivo", expectedSubtotal }] });

    const [discount] = await seller.api.discounts.list();
    await seller.api.discounts.setPaused({ id: discount.id, paused: true });
    await expect(checkout(30000)).rejects.toThrow("cambiaron");
    await seller.api.discounts.setPaused({ id: discount.id, paused: false });
    const result = await checkout(30000);
    expect(result.created).toHaveLength(1);
    expect((await db.getSellerDiscounts(seller.user.id))).toHaveLength(1);
    expect((await buyer.api.orders.getByBuyer())[0].subtotal).toBe(30000);
  });
});
