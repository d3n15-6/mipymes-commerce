import { and, desc, eq, sql } from "drizzle-orm";
import { products, sellerProfiles, subscriptionPayments } from "../drizzle/schema";
import { PLANS, SUBSCRIPTION_DAYS, type PlanId } from "../shared/plans";
import { getDb } from "./db";

async function database() {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db;
}

export async function getSubscriptionOverview() {
  const db = await database();
  const [profiles, counts, payments] = await Promise.all([
    db.select().from(sellerProfiles),
    db.select({ sellerId: products.sellerId, total: sql<number>`count(*)` }).from(products).groupBy(products.sellerId),
    db.select().from(subscriptionPayments).orderBy(desc(subscriptionPayments.id)),
  ]);
  const now = Date.now();
  const stores = profiles.map(profile => {
    const approved = payments.filter(p => p.sellerId === profile.userId && p.status === "approved" && p.periodEnd);
    const current = approved.filter(p => p.periodEnd!.getTime() > now).sort((a, b) => b.id - a.id)[0];
    const plan: PlanId = current?.plan ?? "basico";
    return {
      sellerId: profile.userId, name: profile.businessName, city: profile.city, plan,
      expiresAt: current?.periodEnd ?? null, expired: !current && approved.length > 0,
      products: Number(counts.find(c => c.sellerId === profile.userId)?.total ?? 0),
      blocked: profile.isBlocked === 1,
    };
  });
  const names = new Map(stores.map(store => [store.sellerId, store.name]));
  return { stores, payments: payments.map(p => ({ ...p, storeName: names.get(p.sellerId) ?? `Tienda ${p.sellerId}` })) };
}

export async function registerSubscriptionPayment(input: { sellerId: number; plan: "pro" | "empresarial"; method: string; reference: string }) {
  const db = await database();
  const [store] = await db.select().from(sellerProfiles).where(eq(sellerProfiles.userId, input.sellerId));
  if (!store) throw new Error("Tienda no encontrada");
  const [used] = await db.select().from(subscriptionPayments).where(eq(subscriptionPayments.reference, input.reference));
  if (used) throw new Error("Esa referencia ya fue registrada");
  await db.insert(subscriptionPayments).values({ ...input, amount: PLANS[input.plan].price });
}

export async function reviewSubscriptionPayment(id: number, approve: boolean, notes: string | undefined, adminId: number) {
  const db = await database();
  await db.transaction(async tx => {
    const [payment] = await tx.select().from(subscriptionPayments).where(eq(subscriptionPayments.id, id)).for("update");
    if (!payment || payment.status !== "pending") throw new Error("El pago ya fue revisado o no existe");
    let periodEnd: Date | null = null;
    if (approve) {
      // Renovar el mismo plan suma días al vencimiento vigente.
      const previous = await tx.select().from(subscriptionPayments).where(and(
        eq(subscriptionPayments.sellerId, payment.sellerId), eq(subscriptionPayments.plan, payment.plan), eq(subscriptionPayments.status, "approved"))).for("update");
      const from = Math.max(Date.now(), ...previous.map(p => p.periodEnd?.getTime() ?? 0));
      periodEnd = new Date(from + SUBSCRIPTION_DAYS * 86_400_000);
    }
    await tx.update(subscriptionPayments).set({ status: approve ? "approved" : "rejected", notes, periodEnd, reviewedBy: adminId, reviewedAt: new Date() })
      .where(eq(subscriptionPayments.id, id));
  });
}
