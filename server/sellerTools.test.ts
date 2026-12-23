import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import * as db from "./db";

describe.skipIf(!process.env.DATABASE_URL)("categorías propias y clientes del vendedor", () => {
  const run = Date.now();
  const make = async (name: string, role: "buyer" | "seller") => {
    await db.upsertUser({ openId: `${name}-${run}`, name });
    const user = { ...(await db.getUserByOpenId(`${name}-${run}`))!, role };
    return { user, api: appRouter.createCaller({ user, req: {} as any, res: {} as any }) };
  };
  const shop = async (name: string) => {
    const seller = await make(name, "seller");
    await db.createSellerProfile(seller.user.id, { businessName: `${name} ${run}` });
    return seller;
  };
  const productInput = (categoryId: number) => ({ name: "Producto", price: 10000, categoryId, stock: 3 });

  it("las categorías de una tienda no salen en el listado público ni se pueden usar en otra tienda", async () => {
    const a = await shop("ca"), b = await shop("cb"), buyer = await make("cc", "buyer");
    const { id } = await a.api.products.createCategory({ name: `Ofertas ${run}` });
    expect((await buyer.api.products.getCategories()).some(category => category.id === id)).toBe(false);
    expect((await a.api.products.getCategoriesForSeller()).some(category => category.id === id)).toBe(true);
    expect((await b.api.products.getCategoriesForSeller()).some(category => category.id === id)).toBe(false);
    await expect(b.api.products.create(productInput(id))).rejects.toThrow("Categoría no disponible");
    await a.api.products.create({ ...productInput(id), name: "Con categoría propia" });
    const product = (await buyer.api.products.list()).find(item => item.name === "Con categoría propia")!;
    expect(product.categoryName).toBe(`Ofertas ${run}`);
    await expect(a.api.products.createCategory({ name: `ofertas ${run}` })).rejects.toThrow("Ya tienes");
    await b.api.products.createCategory({ name: `Ofertas ${run}` });
  });

  it("el vendedor ve y gestiona solo sus clientes", async () => {
    const a = await shop("cd"), b = await shop("ce");
    await a.api.customers.create({ name: "María López", phone: "0981123456", city: "Ayolas" });
    expect(await a.api.customers.import({ rows: [{ name: "Juan Pérez", email: "juan@example.com" }, { name: "Ana Díaz" }] })).toEqual({ imported: 2 });
    await expect(a.api.customers.create({ name: "Mal correo", email: "no-es-correo" })).rejects.toThrow();
    expect((await a.api.customers.list()).map(customer => customer.name).sort()).toEqual(["Ana Díaz", "Juan Pérez", "María López"]);
    expect(await b.api.customers.list()).toHaveLength(0);
    const buyer = await make("cf", "buyer");
    await expect(buyer.api.customers.list()).rejects.toThrow();
  });
});
