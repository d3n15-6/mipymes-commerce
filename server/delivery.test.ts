import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import * as db from "./db";

const caller = (user: any) => appRouter.createCaller({ user, req: {} as any, res: {} as any });

describe("transportadoras", () => {
  it("solo el administrador puede registrarlas", async () => {
    for (const role of ["seller", "buyer"]) {
      await expect(caller({ id: 999999, role, isBlocked: 0 }).delivery.registerCarrier({ name: "Encomiendas" })).rejects.toThrow();
    }
  });
});

describe.skipIf(!process.env.DATABASE_URL)("delivery con base de datos", () => {
  it("devuelve IDs válidos y no avisa a un usuario ajeno", async () => {
    const run = Date.now();
    const make = async (name: string) => {
      await db.upsertUser({ openId: `${name}-${run}`, name });
      return (await db.getUserByOpenId(`${name}-${run}`))!;
    };
    const seller = { ...(await make("dv")), role: "seller" as const };
    const buyer = { ...(await make("dc")), role: "buyer" as const };
    const admin = { ...(await make("da")), role: "admin" as const };
    await db.createSellerProfile(seller.id, { businessName: "Envíos" });
    expect((await caller(admin).delivery.registerCarrier({ name: "Encomiendas" })).carrierId).toBeGreaterThan(0);
    const { driverId } = await caller(seller).delivery.registerDriver({ name: "Juan", phone: "+595981000000", vehicleType: "moto" });
    expect(driverId).toBeGreaterThan(0);
    await caller(seller).products.create({ name: "Yerba", price: 20000, categoryId: 1, stock: 5 });
    const product = (await db.getAllProductsBySeller(seller.id))[0];
    const { orderId } = await caller(buyer).orders.create({ sellerId: seller.id, idempotencyKey: `delivery-${run}-0000`, deliveryAddress: "Calle 1", phone: "+595981000001", paymentMethod: "transferencia", items: [{ productId: product.id, quantity: 1 }] });
    await db.transitionOrderStatus({ orderId: orderId!, nextStatus: "confirmed", actorId: seller.id });
    await caller(seller).delivery.assign({ orderId: orderId!, deliveryType: "local_driver", driverId });
    const notices = await db.getNotifications(seller.id);
    expect(notices.some(n => n.type === "delivery_assigned" && n.orderId === orderId)).toBe(true);
    expect((await db.getNotifications(driverId)).filter(n => n.orderId === orderId && n.type === "delivery_assigned" && n.recipientId !== seller.id)).toHaveLength(0);
  });
});
