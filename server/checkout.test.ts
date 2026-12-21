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

describe.skipIf(!process.env.DATABASE_URL)("catálogo y eliminación del carrito", () => {
  it("publica el producto y solo el dueño puede quitarlo del carrito", async () => {
    const run = Date.now();
    const make = async (name: string, role: "buyer" | "seller") => {
      await db.upsertUser({ openId: `${name}-${run}`, name });
      const user = { ...(await db.getUserByOpenId(`${name}-${run}`))!, role };
      return { user, api: appRouter.createCaller({ user, req: {} as any, res: {} as any }) };
    };
    const seller = await make("cat-v", "seller"), buyer = await make("cat-c", "buyer"), other = await make("cat-o", "buyer");
    await db.createSellerProfile(seller.user.id, { businessName: `Tienda ${run}` });
    await seller.api.products.create({ name: "Termo", price: 80000, categoryId: 1, stock: 2 });
    const product = (await buyer.api.products.list()).find(p => p.sellerId === seller.user.id)!;
    expect(product.name).toBe("Termo");
    await expect(buyer.api.cart.addItem({ productId: product.id, quantity: 3 })).rejects.toThrow("stock");
    await buyer.api.cart.addItem({ productId: product.id });
    const [item] = await buyer.api.cart.getItems();
    await other.api.cart.removeItem({ cartItemId: item.id });
    expect(await buyer.api.cart.getItems()).toHaveLength(1);
    await buyer.api.cart.removeItem({ cartItemId: item.id });
    expect(await buyer.api.cart.getItems()).toHaveLength(0);
  });
});
