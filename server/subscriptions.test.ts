import { describe, expect, it } from "vitest";
import * as db from "./db";
import { getSubscriptionOverview, registerSubscriptionPayment, reviewSubscriptionPayment } from "./subscriptions";

describe.skipIf(!process.env.DATABASE_URL)("suscripciones", () => {
  it("activa el plan al aprobar, suma al renovar y no repite revisiones ni referencias", async () => {
    const run = Date.now();
    await db.upsertUser({ openId: `sub-${run}`, name: "sub" });
    const sellerId = (await db.getUserByOpenId(`sub-${run}`))!.id;
    await db.createSellerProfile(sellerId, { businessName: `Sub ${run}` });
    const mine = async () => {
      const data = await getSubscriptionOverview();
      return { store: data.stores.find(s => s.sellerId === sellerId)!, payments: data.payments.filter(p => p.sellerId === sellerId) };
    };
    const pay = (reference: string) => registerSubscriptionPayment({ sellerId, plan: "pro", method: "SIPAP", reference: `${run}-${reference}` });

    await pay("a");
    await expect(pay("a")).rejects.toThrow("ya fue registrada");
    expect((await mine()).store.plan).toBe("basico");
    const first = (await mine()).payments[0].id;
    await reviewSubscriptionPayment(first, true, undefined, 1);
    await expect(reviewSubscriptionPayment(first, true, undefined, 1)).rejects.toThrow("ya fue revisado");
    const end = (await mine()).store.expiresAt!.getTime();

    await pay("b");
    await reviewSubscriptionPayment((await mine()).payments[0].id, true, undefined, 1);
    const store = (await mine()).store;
    expect(store.plan).toBe("pro");
    expect(store.expiresAt!.getTime() - end).toBe(30 * 86_400_000);
  });
});
