import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import * as db from "./db";

describe.skipIf(!process.env.DATABASE_URL)("repartidores vinculados a una cuenta", () => {
  const run = Date.now();
  const make = async (name: string, role: "buyer" | "seller" | "user" | "driver", email?: string) => {
    await db.upsertUser({ openId: `${name}-${run}`, name, email: email ?? null });
    const user = { ...(await db.getUserByOpenId(`${name}-${run}`))!, role };
    return { user, api: appRouter.createCaller({ user, req: {} as any, res: {} as any }) };
  };
  const as = (user: any) => appRouter.createCaller({ user, req: {} as any, res: {} as any });

  it("la tienda invita, el repartidor acepta, recibe la entrega y cobra", async () => {
    const seller = await make("dv-s", "seller");
    await db.createSellerProfile(seller.user.id, { businessName: `Tienda ${run}` });
    await db.saveSellerStoreSettings(seller.user.id, { paymentMethods: "efectivo,pos", shippingCost: 0, freeShippingThreshold: 0 });
    await seller.api.products.create({ name: "Yerba", price: 30000, categoryId: 1, stock: 5 });
    const product = (await db.getAllProductsBySeller(seller.user.id))[0];
    const buyer = await make("dv-b", "buyer");
    await buyer.api.cart.addItem({ productId: product.id });
    const { created } = await buyer.api.orders.checkout({ attemptKey: `drv-${run}-0000000`, deliveryAddress: "Calle 1, Ayolas", phone: "0981123456", payments: [{ sellerId: seller.user.id, method: "efectivo" }], cashTendered: [{ sellerId: seller.user.id, amount: 50000 }] });
    const orderId = created[0].orderId;

    const email = `repartidor-${run}@example.com`;
    const { driverId } = await seller.api.delivery.registerDriver({ name: "Juan", phone: "0981000111", vehicleType: "moto", email });
    await expect(seller.api.delivery.registerDriver({ name: "Juan otra vez", phone: "0981000111", vehicleType: "moto", email })).rejects.toThrow("Ya invitaste");

    // otra persona con otro correo no puede aceptar la invitación
    const stranger = await make("dv-x", "user", `otro-${run}@example.com`);
    expect(await stranger.api.delivery.myInvitations()).toHaveLength(0);
    await expect(stranger.api.delivery.acceptInvitation({ driverId })).rejects.toThrow("ya no está disponible");
    // vendedores y administradores no pueden ser repartidores
    await expect(seller.api.delivery.acceptInvitation({ driverId })).rejects.toThrow();

    const person = await make("dv-d", "buyer", email);
    expect((await person.api.delivery.myInvitations()).map(item => item.id)).toEqual([driverId]);
    await person.api.delivery.acceptInvitation({ driverId });
    const driverUser = (await db.getUserByOpenId(`dv-d-${run}`))!;
    expect(driverUser.role).toBe("driver");
    expect(await db.isLinkedDriver(driverUser.id)).toBe(true);
    const driver = as(driverUser);
    await expect(driver.delivery.acceptInvitation({ driverId })).rejects.toThrow("ya no está disponible");

    for (const status of ["confirmed"] as const) await db.transitionOrderStatus({ orderId, nextStatus: status, actorId: seller.user.id });
    await seller.api.delivery.assign({ orderId, deliveryType: "local_driver", driverId });
    const [assignment] = (await driver.delivery.myAssignments()) as any[];
    expect(assignment).toMatchObject({ orderId, paymentMethod: "efectivo", paymentStatus: "pending", cashTendered: 50000 });
    // no puede cobrar sin aceptar, ni cobrar la entrega de otro
    await expect(driver.delivery.collectPayment({ assignmentId: assignment.id, method: "efectivo" })).rejects.toThrow("Acepta la entrega");
    await driver.delivery.updateAssignment({ assignmentId: assignment.id, status: "accepted" });
    const other = await make("dv-o", "buyer", `ajeno-${run}@example.com`);
    await expect(as({ ...other.user, role: "driver" }).delivery.collectPayment({ assignmentId: assignment.id, method: "efectivo" })).rejects.toThrow("no encontrada");
    await driver.delivery.collectPayment({ assignmentId: assignment.id, method: "pos", reference: "VOUCHER-1" });
    const [paid] = await buyer.api.orders.getByBuyer();
    expect(paid).toMatchObject({ paymentStatus: "paid", paymentMethod: "efectivo", paidMethod: "pos", paymentReference: "VOUCHER-1", paidBy: driverUser.id });
    expect(await driver.delivery.collectPayment({ assignmentId: assignment.id, method: "efectivo" })).toMatchObject({ changed: false });

    // dar de baja: no con entregas en curso; luego la cuenta deja de ser repartidor
    await expect(seller.api.delivery.removeDriver({ driverId })).rejects.toThrow("en curso");
    await driver.delivery.updateAssignment({ assignmentId: assignment.id, status: "picked_up" });
  });

  it("al dar de baja a un repartidor sin entregas, su cuenta deja de estar vinculada", async () => {
    const seller = await make("dw-s", "seller");
    await db.createSellerProfile(seller.user.id, { businessName: `Tienda W ${run}` });
    const email = `baja-${run}@example.com`;
    const { driverId } = await seller.api.delivery.registerDriver({ name: "Pedro", phone: "0981000222", vehicleType: "moto", email });
    const person = await make("dw-d", "user", email);
    await person.api.delivery.acceptInvitation({ driverId });
    const user = (await db.getUserByOpenId(`dw-d-${run}`))!;
    expect(await db.isLinkedDriver(user.id)).toBe(true);
    await seller.api.delivery.removeDriver({ driverId });
    expect(await db.isLinkedDriver(user.id)).toBe(false);
  });
});
