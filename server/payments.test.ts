import { describe, expect, it } from "vitest";
import { parsePaymentMethods } from "../shared/payments";
import { appRouter } from "./routers";
import * as db from "./db";

describe("formas de pago", () => {
  it("normaliza el texto de la tienda", () => {
    expect(parsePaymentMethods("Efectivo, pos, pos, bitcoin")).toEqual(["efectivo", "pos"]);
    expect(parsePaymentMethods(undefined)).toEqual(["efectivo", "transferencia"]);
    expect(parsePaymentMethods("")).toEqual([]);
  });
});

describe("liberación operativa", () => {
  it("solo permite preparar cuando el pago está registrado", () => {
    expect(() => db.assertPaymentAllowsPreparation({ paymentMethod: "transferencia", paymentStatus: "pending" })).toThrow("Registra y confirma el pago");
    expect(() => db.assertPaymentAllowsPreparation({ paymentMethod: "efectivo", paymentStatus: "pending" })).not.toThrow();
    expect(() => db.assertPaymentAllowsPreparation({ paymentMethod: "pos", paymentStatus: "pending" })).not.toThrow();
    expect(() => db.assertPaymentAllowsPreparation({ paymentMethod: "transferencia", paymentStatus: "paid" })).not.toThrow();
  });
});

describe("selecciones de pago por tienda", () => {
  const groups = [
    { sellerId: 1, sellerName: "Tienda A", paymentMethods: ["pos"] },
    { sellerId: 2, sellerName: "Tienda B", paymentMethods: ["transferencia"] },
  ];

  it("permite dos tiendas sin formas en común con formas distintas", () => {
    expect(Array.from(db.resolveCheckoutPayments(groups, [
      { sellerId: 1, method: "pos" },
      { sellerId: 2, method: "transferencia" },
    ]))).toEqual([[1, "pos"], [2, "transferencia"]]);
  });

  it("rechaza una forma no permitida por la tienda", () => {
    expect(() => db.resolveCheckoutPayments(groups, [
      { sellerId: 1, method: "efectivo" },
      { sellerId: 2, method: "transferencia" },
    ])).toThrow("Método de pago no disponible para Tienda A");
  });

  it("rechaza una selección faltante", () => {
    expect(() => db.resolveCheckoutPayments(groups, [{ sellerId: 1, method: "pos" }])).toThrow("Selecciona una forma de pago para Tienda B");
  });
});

describe.skipIf(!process.env.DATABASE_URL)("pedido por tienda y cobro", () => {
  const run = Date.now();
  const make = async (name: string, role: "buyer" | "seller") => {
    await db.upsertUser({ openId: `${name}-${run}`, name });
    const user = { ...(await db.getUserByOpenId(`${name}-${run}`))!, role };
    return { user, api: appRouter.createCaller({ user, req: {} as any, res: {} as any }) };
  };
  const shop = async (name: string, methods: string, shippingCost: number) => {
    const seller = await make(name, "seller");
    await db.createSellerProfile(seller.user.id, { businessName: `${name} ${run}` });
    await db.saveSellerStoreSettings(seller.user.id, { paymentMethods: methods, shippingCost, freeShippingThreshold: 0 });
    await seller.api.products.create({ name: `Producto ${name}`, price: 50000, categoryId: 1, stock: 10 });
    return { ...seller, product: (await db.getAllProductsBySeller(seller.user.id))[0] };
  };
  const checkoutInput = (key: string, payments: { sellerId: number; method: "efectivo" | "transferencia" | "pos" }[], extra: object = {}) =>
    ({ attemptKey: `${key}-${run}`.padEnd(20, "x"), deliveryAddress: "Calle 1, Ayolas", phone: "0981123456", payments, ...extra });

  it("crea un pedido por tienda, vacía lo pedido y calcula el envío", async () => {
    const a = await shop("pa", "efectivo,pos", 10000), b = await shop("pb", "efectivo,transferencia", 0);
    const buyer = await make("pc", "buyer");
    await buyer.api.cart.addItem({ productId: a.product.id, quantity: 2 });
    await buyer.api.cart.addItem({ productId: b.product.id });
    const preview = await buyer.api.orders.checkoutPreview();
    expect(preview).toHaveLength(2);
    expect(preview.find(g => g.sellerId === a.user.id)).toMatchObject({ subtotal: 100000, shipping: 10000, total: 110000, paymentMethods: ["efectivo", "pos"] });
    const result = await buyer.api.orders.checkout(checkoutInput("ok", [{ sellerId: a.user.id, method: "pos" }, { sellerId: b.user.id, method: "transferencia" }]));
    expect(result.created).toHaveLength(2);
    expect(result.failed).toHaveLength(0);
    expect(await buyer.api.cart.getItems()).toHaveLength(0);
    const orders = await buyer.api.orders.getByBuyer();
    const orderA = orders.find(o => o.sellerId === a.user.id)!;
    expect(orderA).toMatchObject({ totalAmount: 110000, paymentMethod: "pos", paymentStatus: "pending", cashTendered: null });
    expect((await db.getProductById(a.product.id))!.stock).toBe(8);
  });

  it("rechaza lo que una tienda no acepta sin frenar a las demás", async () => {
    const a = await shop("pd", "efectivo,pos", 0), b = await shop("pe", "transferencia", 0);
    const buyer = await make("pf", "buyer");
    await buyer.api.cart.addItem({ productId: a.product.id });
    await buyer.api.cart.addItem({ productId: b.product.id });
    await expect(buyer.api.orders.checkout(checkoutInput("mix", [{ sellerId: a.user.id, method: "pos" }, { sellerId: b.user.id, method: "pos" }]))).rejects.toThrow("Método de pago no disponible");
    expect(await buyer.api.cart.getItems()).toHaveLength(2);
  });

  it("no acepta un monto en efectivo que no cubre el total", async () => {
    const a = await shop("pg", "efectivo", 10000);
    const buyer = await make("ph", "buyer");
    await buyer.api.cart.addItem({ productId: a.product.id });
    const result = await buyer.api.orders.checkout(checkoutInput("short", [{ sellerId: a.user.id, method: "efectivo" }], { cashTendered: [{ sellerId: a.user.id, amount: 55000 }] }));
    expect(result.created).toHaveLength(0);
    expect(result.failed[0].message).toContain("no cubre");
  });

  it("solo la tienda del pedido registra el cobro, una vez, con la forma realmente usada", async () => {
    const a = await shop("pi", "efectivo,transferencia", 0), other = await shop("pj", "efectivo", 0);
    const buyer = await make("pk", "buyer");
    await buyer.api.cart.addItem({ productId: a.product.id });
    const { created } = await buyer.api.orders.checkout(checkoutInput("pay", [{ sellerId: a.user.id, method: "transferencia" }]));
    const orderId = created[0].orderId;
    await expect(other.api.orders.registerPayment({ orderId, method: "efectivo" })).rejects.toThrow("Unauthorized");
    await expect(buyer.api.orders.registerPayment({ orderId, method: "efectivo" })).rejects.toThrow("Unauthorized");
    expect(await a.api.orders.registerPayment({ orderId, method: "pos", reference: "VOUCHER-77" })).toMatchObject({ changed: true });
    expect(await a.api.orders.registerPayment({ orderId, method: "efectivo" })).toMatchObject({ changed: false });
    const [paid] = await buyer.api.orders.getByBuyer();
    expect(paid).toMatchObject({ paymentStatus: "paid", paymentMethod: "transferencia", paidMethod: "pos", paymentReference: "VOUCHER-77" });
    expect((await db.getNotifications(buyer.user.id)).some(n => n.type === "payment_received")).toBe(true);
  });

  it("no cobra órdenes canceladas", async () => {
    const a = await shop("pl", "efectivo", 0);
    const buyer = await make("pm", "buyer");
    await buyer.api.cart.addItem({ productId: a.product.id });
    const { created } = await buyer.api.orders.checkout(checkoutInput("cancel", [{ sellerId: a.user.id, method: "efectivo" }]));
    await buyer.api.orders.updateStatus({ orderId: created[0].orderId, status: "cancelled" });
    await expect(a.api.orders.registerPayment({ orderId: created[0].orderId, method: "efectivo" })).rejects.toThrow("cancelada");
  });

  it("las cuentas de vendedor y administrador no hacen pedidos", async () => {
    const a = await shop("pn", "efectivo", 0);
    await expect(a.api.orders.checkout(checkoutInput("seller", [{ sellerId: a.user.id, method: "efectivo" }]))).rejects.toThrow("comprador");
  });
});
