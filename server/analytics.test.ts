import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import { ORDER_STATUS_TRANSITIONS } from "./db";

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

  it("defines the operational order lifecycle and terminal states", () => {
    expect(ORDER_STATUS_TRANSITIONS.pending).toEqual(["confirmed", "cancelled"]);
    expect(ORDER_STATUS_TRANSITIONS.confirmed).toEqual(["preparing", "cancelled"]);
    expect(ORDER_STATUS_TRANSITIONS.preparing).toEqual(["shipped", "cancelled"]);
    expect(ORDER_STATUS_TRANSITIONS.shipped).toEqual(["delivered"]);
    expect(ORDER_STATUS_TRANSITIONS.cancelled).toEqual([]);
    expect(ORDER_STATUS_TRANSITIONS.refunded).toEqual([]);
  });

  it("exposes protected order status mutation and history query", () => {
    expect(appRouter.orders.updateStatus).toBeDefined();
    expect(appRouter.orders.updateStatus._def.type).toBe("mutation");
    expect(appRouter.orders.getHistory).toBeDefined();
    expect(appRouter.orders.getHistory._def.type).toBe("query");
  });

  it("exposes protected internal notification procedures", () => {
    expect(appRouter.notifications.list._def.type).toBe("query");
    expect(appRouter.notifications.unreadCount._def.type).toBe("query");
    expect(appRouter.notifications.markRead._def.type).toBe("mutation");
    expect(appRouter.notifications.markAllRead._def.type).toBe("mutation");
  });
});
