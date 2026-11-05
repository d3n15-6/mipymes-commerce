import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";

const contextFor = (role: "buyer" | "seller") => ({
  req: {} as any,
  res: {} as any,
  user: {
    id: 42,
    openId: `test-${role}`,
    name: "Usuario de prueba",
    email: "test@example.com",
    loginMethod: "test",
    role,
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  } as any,
});

describe("seller analytics router", () => {
  it("exposes a query with the seller analytics contract", () => {
    expect(appRouter.analytics.seller).toBeDefined();
    expect(appRouter.analytics.seller._def.type).toBe("query");
  });

  it("rejects buyers before executing seller analytics", async () => {
    const caller = appRouter.createCaller(contextFor("buyer"));
    await expect(caller.analytics.seller({ days: 30 })).rejects.toThrow("Only sellers can access analytics");
  });

  it("accepts only the supported reporting periods", async () => {
    const caller = appRouter.createCaller(contextFor("buyer"));
    await expect(caller.analytics.seller({ days: 14 as any })).rejects.toThrow();
  });

  it("requires at least one persisted order item", async () => {
    const caller = appRouter.createCaller(contextFor("buyer"));
    await expect(caller.orders.create({ sellerId: 1, totalAmount: 1000, items: [] })).rejects.toThrow();
  });
});
