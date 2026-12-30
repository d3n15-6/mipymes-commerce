import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import * as db from "./db";

describe.skipIf(!process.env.DATABASE_URL)("inventario avanzado", () => {
  it("reserva al comprar, libera al cancelar, cierra al entregar y audita los ajustes", async () => {
    const run = Date.now();
    const make = async (name: string, role: "buyer" | "seller") => {
      await db.upsertUser({ openId: `${name}-${run}`, name });
      const user = { ...(await db.getUserByOpenId(`${name}-${run}`))!, role };
      return { user, api: appRouter.createCaller({ user, req: {} as any, res: {} as any }) };
    };
    const seller = await make("inv-v", "seller"), other = await make("inv-o", "seller"), buyer = await make("inv-c", "buyer");
    await db.createSellerProfile(seller.user.id, { businessName: `Inv ${run}` });
    await db.createSellerProfile(other.user.id, { businessName: `Otro ${run}` });
    await seller.api.products.create({ name: "Termo", price: 80000, categoryId: 1, stock: 10 });
    const product = (await db.getAllProductsBySeller(seller.user.id))[0];
    const order = async (key: string, qty: number) => (await buyer.api.orders.create({ sellerId: seller.user.id, idempotencyKey: key.padEnd(16, "0"), deliveryAddress: "Calle 1", phone: "+595981000001", paymentMethod: "transferencia", items: [{ productId: product.id, quantity: qty }] })).orderId!;
    const a = await order(`inv-a-${run}`, 2), b = await order(`inv-b-${run}`, 3);
    let overview = (await seller.api.inventory.overview()).items.find(p => p.id === product.id)!;
    expect(overview.stock).toBe(5); expect(overview.reserved).toBe(5);
    await db.transitionOrderStatus({ orderId: a, nextStatus: "cancelled", actorId: seller.user.id });
    overview = (await seller.api.inventory.overview()).items.find(p => p.id === product.id)!;
    expect(overview.stock).toBe(7); expect(overview.reserved).toBe(3);
    for (const s of ["confirmed", "preparing", "shipped", "delivered"] as const) {
      // la tienda debe registrar el cobro antes de pasar el pedido a preparación
      if (s === "preparing") await db.registerOrderPayment({ orderId: b, actorId: seller.user.id, actorRole: "seller", method: "efectivo" });
      await db.transitionOrderStatus({ orderId: b, nextStatus: s, actorId: seller.user.id });
    }
    overview = (await seller.api.inventory.overview()).items.find(p => p.id === product.id)!;
    expect(overview.reserved).toBe(0);
    const key = `manual-${run}-0001`;
    await seller.api.inventory.adjust({ productId: product.id, quantity: 5, reason: "Reposición", operationKey: key });
    await seller.api.inventory.adjust({ productId: product.id, quantity: 5, reason: "Reposición", operationKey: key });
    expect((await db.getProductById(product.id))!.stock).toBe(12);
    await expect(seller.api.inventory.adjust({ productId: product.id, quantity: -99, reason: "Error", operationKey: `neg-${run}-0001` })).rejects.toThrow("cero");
    await expect(other.api.inventory.adjust({ productId: product.id, quantity: 1, reason: "Ajeno", operationKey: key })).rejects.toThrow("tu tienda");
    await expect(buyer.api.inventory.overview()).rejects.toThrow();
  });
});
