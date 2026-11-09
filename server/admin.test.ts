import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";

const anonymousContext = { req: {} as any, res: {} as any, user: null };
const buyerContext = {
  req: {} as any,
  res: {} as any,
  user: { id: 8, openId: "buyer", name: "Buyer", email: "buyer@example.com", loginMethod: "test", role: "buyer", createdAt: new Date(), updatedAt: new Date(), lastSignedIn: new Date() } as any,
};
const analystContext = { ...buyerContext, user: { ...buyerContext.user, id: 9, role: "admin", adminLevel: "analyst" } as any };
const moderatorContext = { ...buyerContext, user: { ...buyerContext.user, id: 10, role: "admin", adminLevel: "moderator" } as any };

describe("admin dashboard", () => {
  it("exposes the dashboard and moderation contracts", () => {
    expect(appRouter.admin.dashboard._def.type).toBe("query");
    expect(appRouter.admin.moderation._def.type).toBe("query");
    expect(appRouter.admin.setUserBlocked._def.type).toBe("mutation");
    expect(appRouter.admin.setSellerBlocked._def.type).toBe("mutation");
    expect(appRouter.admin.setAdminLevel._def.type).toBe("mutation");
  });

  it("rejects anonymous and buyer access", async () => {
    await expect(appRouter.createCaller(anonymousContext).admin.dashboard()).rejects.toThrow();
    await expect(appRouter.createCaller(buyerContext).admin.dashboard()).rejects.toThrow();
    await expect(appRouter.createCaller(buyerContext).admin.setUserBlocked({ userId: 1, isBlocked: true })).rejects.toThrow();
  });

  it("enforces analyst and moderator capabilities", async () => {
    await expect(appRouter.createCaller(analystContext).admin.setUserBlocked({ userId: 1, isBlocked: true })).rejects.toThrow("No tienes permisos");
    await expect(appRouter.createCaller(analystContext).admin.setAdminLevel({ adminId: 1, adminLevel: "moderator" })).rejects.toThrow("No tienes permisos");
    await expect(appRouter.createCaller(moderatorContext).admin.setAdminLevel({ adminId: 1, adminLevel: "analyst" })).rejects.toThrow("No tienes permisos");
  });
});
