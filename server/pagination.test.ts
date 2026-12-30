import { describe, expect, it } from "vitest";
import { pageWindow, likeValue } from "./pagination";
import { appRouter } from "./routers";
import * as db from "./db";

describe("cálculo de páginas", () => {
  it("ajusta la página a los límites y escapa los comodines", () => {
    expect(pageWindow(45, 1, 20)).toMatchObject({ pageCount: 3, offset: 0, page: 1 });
    expect(pageWindow(45, 3, 20)).toMatchObject({ page: 3, offset: 40 });
    expect(pageWindow(45, 99, 20)).toMatchObject({ page: 3, offset: 40 }); // una página que ya no existe devuelve la última
    expect(pageWindow(0, 1, 20)).toMatchObject({ pageCount: 1, page: 1, offset: 0 });
    expect(likeValue("100%_off")).toBe("%100\\%\\_off%");
  });
});

describe.skipIf(!process.env.DATABASE_URL)("listados paginados del vendedor", () => {
  const run = Date.now();
  const make = async (name: string, role: "buyer" | "seller") => {
    await db.upsertUser({ openId: `${name}-${run}`, name });
    const user = { ...(await db.getUserByOpenId(`${name}-${run}`))!, role };
    return { user, api: appRouter.createCaller({ user, req: {} as any, res: {} as any }) };
  };

  it("catálogo: páginas completas, sin repetir productos, con filtros y orden en el servidor", async () => {
    const seller = await make("pg-v", "seller");
    await db.createSellerProfile(seller.user.id, { businessName: `Pag ${run}` });
    for (let i = 1; i <= 45; i++) {
      await seller.api.products.create({ name: `Artículo ${String(i).padStart(2, "0")}`, sku: `SKU-${i}`, price: i * 1000, categoryId: 1, stock: i <= 5 ? 2 : 50 });
    }
    const first = await seller.api.products.listMine({ page: 1, pageSize: 20 });
    expect(first).toMatchObject({ total: 45, page: 1, pageSize: 20, pageCount: 3 });
    expect(first.items).toHaveLength(20);
    const all = [...first.items, ...(await seller.api.products.listMine({ page: 2 })).items, ...(await seller.api.products.listMine({ page: 3 })).items];
    expect(new Set(all.map(item => item.id)).size).toBe(45);
    expect((await seller.api.products.listMine({ page: 3 })).items).toHaveLength(5);
    expect((await seller.api.products.listMine({ page: 99 })).page).toBe(3);

    expect((await seller.api.products.listMine({ search: "Artículo 07" })).items.map(item => item.name)).toEqual(["Artículo 07"]);
    expect((await seller.api.products.listMine({ search: "sku-4" })).total).toBe(7);
    expect((await seller.api.products.listMine({ search: "ARTÍCULO 07" })).total).toBe(1);
    expect((await seller.api.products.listMine({ pageSize: 50 })).items).toHaveLength(45); // SKU-4 y SKU-40 a SKU-45
    expect((await seller.api.products.listMine({ search: "%" })).total).toBe(0); // el comodín no devuelve todo
    expect((await seller.api.products.listMine({ status: "low-stock" })).total).toBe(5);
    expect((await seller.api.products.listMine({ sort: "price-high", pageSize: 3 })).items.map(item => item.price)).toEqual([45000, 44000, 43000]);
    expect((await seller.api.products.listMine({ sort: "name" })).items[0].name).toBe("Artículo 01");

    const [victim] = (await seller.api.products.listMine({ search: "Artículo 10" })).items;
    await seller.api.products.update({ id: victim.id, isActive: false });
    expect((await seller.api.products.listMine({ status: "inactive" })).total).toBe(1);
    expect(await seller.api.products.mineSummary()).toEqual({ total: 45, active: 44, lowStock: 5 });

    const buyer = await make("pg-c", "buyer");
    await expect(buyer.api.products.listMine({})).rejects.toThrow();
    await expect(buyer.api.products.mineSummary()).rejects.toThrow();
    const other = await make("pg-o", "seller");
    await db.createSellerProfile(other.user.id, { businessName: `Otra ${run}` });
    expect((await other.api.products.listMine({})).total).toBe(0); // cada vendedor solo ve lo suyo
    await expect(seller.api.products.listMine({ pageSize: 101 })).rejects.toThrow();
  });

  it("pedidos: paginados, filtrados por estado y exportables completos", async () => {
    const seller = await make("pg-ov", "seller");
    await db.createSellerProfile(seller.user.id, { businessName: `Ped ${run}` });
    await db.saveSellerStoreSettings(seller.user.id, { paymentMethods: "efectivo", shippingCost: 0, freeShippingThreshold: 0 });
    await seller.api.products.create({ name: "Producto de pedidos", price: 10000, categoryId: 1, stock: 100 });
    const product = (await db.getAllProductsBySeller(seller.user.id))[0];
    const buyer = await make("pg-oc", "buyer");
    const ids: number[] = [];
    for (let i = 0; i < 25; i++) {
      await buyer.api.cart.addItem({ productId: product.id });
      const { created } = await buyer.api.orders.checkout({ attemptKey: `pg-${run}-${i}-xxxxxxxxxx`, deliveryAddress: i === 0 ? "Calle Especial 99" : "Calle 1", phone: "0981123456", payments: [{ sellerId: seller.user.id, method: "efectivo" }] });
      ids.push(created[0].orderId);
    }
    const page1 = await seller.api.orders.listBySeller({ page: 1, pageSize: 20 });
    expect(page1).toMatchObject({ total: 25, pageCount: 2 });
    expect(page1.items[0].id).toBe(Math.max(...ids)); // los más nuevos primero
    expect((await seller.api.orders.listBySeller({ page: 2 })).items).toHaveLength(5);
    for (const status of ["confirmed"] as const) await db.transitionOrderStatus({ orderId: ids[3], nextStatus: status, actorId: seller.user.id });
    expect((await seller.api.orders.listBySeller({ status: "confirmed" })).items.map(order => order.id)).toEqual([ids[3]]);
    expect((await seller.api.orders.listBySeller({ search: "ESPECIAL" })).items.map(order => order.id)).toEqual([ids[0]]);
    expect((await seller.api.orders.listBySeller({ search: String(ids[7]) })).items.some(order => order.id === ids[7])).toBe(true);
    expect((await seller.api.orders.exportBySeller({ status: "all" })).length).toBe(25); // la exportación no se corta en la página
    expect((await seller.api.orders.exportBySeller({ status: "pending" })).length).toBe(24);
    await expect(buyer.api.orders.listBySeller({})).rejects.toThrow();
  });

  it("clientes e inventario: paginados con búsqueda y cifras de resumen", async () => {
    const seller = await make("pg-iv", "seller");
    await db.createSellerProfile(seller.user.id, { businessName: `Inv ${run}` });
    await seller.api.customers.import({ rows: Array.from({ length: 45 }, (_, i) => ({ name: `Cliente ${String(i + 1).padStart(2, "0")}`, city: i % 2 ? "Ayolas" : "Asunción" })) });
    const page = await seller.api.customers.list({ page: 2, pageSize: 20 });
    expect(page).toMatchObject({ total: 45, page: 2, pageCount: 3 });
    expect(page.items[0].name).toBe("Cliente 21");
    expect((await seller.api.customers.list({ search: "ayolas" })).total).toBe(22);
    expect((await seller.api.customers.list({ filter: "orders" })).total).toBe(0);

    for (let i = 1; i <= 30; i++) await seller.api.products.create({ name: `Inv ${String(i).padStart(2, "0")}`, sku: `INV-${i}`, price: 1000, categoryId: 1, stock: i <= 4 ? 1 : 20 });
    expect(await seller.api.inventory.summary()).toMatchObject({ skus: 30, lowStock: 4, activeReservations: 0 });
    const inv = await seller.api.inventory.overview({ page: 1, pageSize: 20 });
    expect(inv).toMatchObject({ total: 30, pageCount: 2 });
    expect(inv.items[0].stock).toBe(1); // el stock más bajo, primero
    expect((await seller.api.inventory.overview({ search: "inv-3" })).items.length).toBe(2); // INV-3 e INV-30
    expect((await seller.api.inventory.reservations()).total).toBe(0);
  });
});
