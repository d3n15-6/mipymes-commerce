import { beforeAll, describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import * as db from "./db";

// Requiere una base de datos de pruebas ya migrada (DATABASE_URL).
describe.skipIf(!process.env.DATABASE_URL)("checkout y carrito", () => {
  const run = Date.now().toString();
  const as = async (name: string) => {
    const openId = `${name}-${run}`;
    await db.upsertUser({ openId, name });
    return { user: (await db.getUserByOpenId(openId))!, req: {} as any, res: {} as any };
  };
  let seller: any, buyer: any, other: any, sellerId: number, productId: number;
  const api = (ctx: any) => appRouter.createCaller(ctx);

  beforeAll(async () => {
    seller = await as("vendedor"); buyer = await as("comprador"); other = await as("otro");
    sellerId = seller.user.id;
    seller.user.role = "seller"; buyer.user.role = "buyer"; other.user.role = "buyer";
    await db.createSellerProfile(sellerId, { businessName: "Tienda de prueba" });
    await api(seller).products.create({ name: "Mate", price: 50000, categoryId: 1, stock: 10 });
    productId = (await db.getAllProductsBySeller(sellerId))[0].id;
  });

  it("no duplica filas al agregar dos veces", async () => {
    await api(buyer).cart.addItem({ productId });
    await api(buyer).cart.addItem({ productId });
    const items = await api(buyer).cart.getItems();
    expect(items).toHaveLength(1);
    expect(items[0].quantity).toBe(2);
  });

  it("impide modificar un carrito ajeno o usar cantidades inválidas", async () => {
    const [item] = await api(buyer).cart.getItems();
    await expect(api(other).cart.updateItem({ cartItemId: item.id, quantity: 9 })).rejects.toThrow();
    await expect(api(buyer).cart.updateItem({ cartItemId: item.id, quantity: -5 })).rejects.toThrow();
    expect((await api(buyer).cart.getItems())[0].quantity).toBe(2);
    await api(buyer).cart.updateItem({ cartItemId: item.id, quantity: 2 });
  });

  it("crea la orden una sola vez y descuenta stock", async () => {
    const input = { sellerId, idempotencyKey: `key-${run}-000000`, deliveryAddress: "Calle 1", phone: "+595981123456", paymentMethod: "transferencia", items: [{ productId, quantity: 2 }] };
    const first = await api(buyer).orders.create(input);
    const second = await api(buyer).orders.create(input);
    expect(first.created).toBe(true);
    expect(second).toMatchObject({ created: false, orderId: first.orderId });
    expect((await db.getProductById(productId))!.stock).toBe(8);
  });

  it("elimina el producto propio sin error", async () => {
    await expect(api(seller).products.delete({ id: productId })).resolves.toMatchObject({ success: true });
    await expect(api(buyer).cart.addItem({ productId })).rejects.toThrow();
  });
});
