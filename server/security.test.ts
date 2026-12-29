import { describe, expect, it } from "vitest";
import { decryptSecret, encryptSecret, isEncryptedSecret } from "./_core/secrets";
import { appRouter } from "./routers";
import * as db from "./db";

describe("cifrado de secretos", () => {
  it("cifra, descifra y detecta alteraciones", () => {
    const stored = encryptSecret("clave-privada-123");
    expect(isEncryptedSecret(stored)).toBe(true);
    expect(stored).not.toContain("clave-privada-123");
    expect(decryptSecret(stored)).toBe("clave-privada-123");
    expect(encryptSecret("clave-privada-123")).not.toBe(stored); // cada valor usa un vector distinto
    expect(() => decryptSecret(stored.slice(0, -4) + "AAAA")).toThrow();
    expect(decryptSecret("texto-antiguo")).toBe("texto-antiguo");
  });
});

describe.skipIf(!process.env.DATABASE_URL)("claves de pasarela y datos públicos", () => {
  const run = Date.now();
  const make = async (name: string, role: "buyer" | "seller") => {
    await db.upsertUser({ openId: `${name}-${run}`, name });
    const user = { ...(await db.getUserByOpenId(`${name}-${run}`))!, role };
    return { user, api: appRouter.createCaller({ user, req: {} as any, res: {} as any }) };
  };
  const anon = () => appRouter.createCaller({ user: null, req: {} as any, res: {} as any });

  it("la clave privada se guarda cifrada y nunca vuelve al navegador", async () => {
    const seller = await make("sg-v", "seller");
    await db.createSellerProfile(seller.user.id, { businessName: `Seg ${run}` });
    await expect(seller.api.payments.saveConfig({ gateway: "pagopar", publicKey: "pub-1" })).rejects.toThrow("clave privada");
    await seller.api.payments.saveConfig({ gateway: "pagopar", publicKey: "pub-1", privateKey: "SECRETA-ABC" });
    const view = await seller.api.payments.getConfig();
    expect(JSON.stringify(view)).not.toContain("SECRETA-ABC");
    expect(view).toMatchObject({ gateway: "pagopar", publicKey: "pub-1", hasPrivateKey: true });
    expect("privateKey" in (view as object)).toBe(false);
    const raw = await db.getPaymentConfig(seller.user.id);
    expect(isEncryptedSecret(raw!.privateKey)).toBe(true);
    expect(await db.getGatewayPrivateKey(seller.user.id)).toBe("SECRETA-ABC");
    // dejar la clave vacía conserva la actual
    await seller.api.payments.saveConfig({ gateway: "pagopar", publicKey: "pub-2" });
    expect(await db.getGatewayPrivateKey(seller.user.id)).toBe("SECRETA-ABC");
    expect((await seller.api.payments.getConfig())!.publicKey).toBe("pub-2");
    const buyer = await make("sg-c", "buyer");
    await expect(buyer.api.payments.getConfig()).rejects.toThrow();
  });

  it("cifra las claves antiguas en texto plano y es seguro repetirlo", async () => {
    const seller = await make("sg-l", "seller");
    await db.createSellerProfile(seller.user.id, { businessName: `Antigua ${run}` });
    const conn = (await db.getDb())!;
    const { paymentGatewayConfigs } = await import("../drizzle/schema");
    await conn.insert(paymentGatewayConfigs).values({ sellerId: seller.user.id, gateway: "pagopar", publicKey: "p", privateKey: "TEXTO-PLANO" });
    expect(await db.encryptLegacyGatewayKeys()).toBeGreaterThanOrEqual(1);
    expect(isEncryptedSecret((await db.getPaymentConfig(seller.user.id))!.privateKey)).toBe(true);
    expect(await db.getGatewayPrivateKey(seller.user.id)).toBe("TEXTO-PLANO");
    expect(await db.encryptLegacyGatewayKeys()).toBe(0);
  });

  it("el público no ve productos desactivados ni el alias bancario", async () => {
    const seller = await make("sg-p", "seller");
    await db.createSellerProfile(seller.user.id, { businessName: `Pub ${run}` });
    await db.saveSellerStoreSettings(seller.user.id, { paymentMethods: "transferencia", paymentAlias: "mi.alias.banco" });
    await seller.api.products.create({ name: "Visible", price: 1000, categoryId: 1, stock: 2 });
    await seller.api.products.create({ name: "Oculto", price: 1000, categoryId: 1, stock: 2 });
    const [visible, hidden] = (await db.getAllProductsBySeller(seller.user.id)).sort((a, b) => a.id - b.id);
    expect((await anon().products.getById({ id: visible.id }))!.name).toBe("Visible");
    await seller.api.products.delete({ id: hidden.id });
    expect(await anon().products.getById({ id: hidden.id })).toBeNull();
    expect((await anon().storeSettings.getForSeller({ sellerId: seller.user.id }))!.paymentAlias).toBeNull();
    const buyer = await make("sg-b", "buyer");
    expect((await buyer.api.storeSettings.getForSeller({ sellerId: seller.user.id }))!.paymentAlias).toBe("mi.alias.banco");
  });
});

describe.skipIf(!process.env.DATABASE_URL)("límites de texto en los perfiles", () => {
  it("rechaza textos desmesurados y acepta los normales", async () => {
    const run = Date.now();
    await db.upsertUser({ openId: `lim-${run}`, name: "lim" });
    const user = { ...(await db.getUserByOpenId(`lim-${run}`))!, role: "buyer" as const };
    const api = appRouter.createCaller({ user, req: {} as any, res: {} as any });
    await expect(api.auth.updateBuyerProfile({ address: "x".repeat(501) })).rejects.toThrow();
    await expect(api.auth.updateBuyerProfile({ phone: "9".repeat(31) })).rejects.toThrow();
    await db.createBuyerProfile(user.id, {});
    await expect(api.auth.updateBuyerProfile({ phone: "0981 123 456", address: "Calle 1", city: "Ayolas" })).resolves.toEqual({ success: true });
  });
});
