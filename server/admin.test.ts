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
const superadminContext = { ...buyerContext, user: { ...buyerContext.user, id: 11, role: "admin", adminLevel: "superadmin" } as any };

describe("admin dashboard", () => {
  it("exposes the dashboard and moderation contracts", () => {
    expect(appRouter.admin.dashboard._def.type).toBe("query");
    expect(appRouter.admin.moderation._def.type).toBe("query");
    expect(appRouter.admin.alerts._def.type).toBe("query");
    expect(appRouter.admin.permissions._def.type).toBe("query");
    expect(appRouter.admin.setUserBlocked._def.type).toBe("mutation");
    expect(appRouter.admin.setSellerBlocked._def.type).toBe("mutation");
    expect(appRouter.admin.setAdminLevel._def.type).toBe("mutation");
    expect(appRouter.admin.setModulePermission._def.type).toBe("mutation");
    expect(appRouter.admin.setStorePermission._def.type).toBe("mutation");
  });

  it("exposes all global catalog product operations as query/mutations", () => {
    expect(appRouter.admin.catalogProducts._def.type).toBe("query");
    expect(appRouter.admin.createCatalogProduct._def.type).toBe("mutation");
    expect(appRouter.admin.updateCatalogProduct._def.type).toBe("mutation");
    expect(appRouter.admin.setCatalogProductActive._def.type).toBe("mutation");
    expect(appRouter.admin.importCatalogProducts._def.type).toBe("mutation");
  });

  it("rejects anonymous and buyer access", async () => {
    await expect(appRouter.createCaller(anonymousContext).admin.dashboard()).rejects.toThrow();
    await expect(appRouter.createCaller(buyerContext).admin.dashboard()).rejects.toThrow();
    await expect(appRouter.createCaller(buyerContext).admin.setUserBlocked({ userId: 1, isBlocked: true })).rejects.toThrow();
  });

  it("enforces analyst and moderator capabilities", async () => {
    await expect(appRouter.createCaller(analystContext).admin.setUserBlocked({ userId: 1, isBlocked: true })).rejects.toThrow("No tienes permisos");
    await expect(appRouter.createCaller(analystContext).admin.setAdminLevel({ adminId: 1, adminLevel: "moderator" })).rejects.toThrow("No tienes permisos");
    await expect(appRouter.createCaller(moderatorContext).admin.setModulePermission({ adminId: 1, module: "dashboard", canView: true, canManage: false, canExport: true })).rejects.toThrow("No tienes permisos");
    await expect(appRouter.createCaller(moderatorContext).admin.setStorePermission({ adminId: 1, sellerId: 2, canView: true, canManage: false })).rejects.toThrow("No tienes permisos");
    await expect(appRouter.createCaller(moderatorContext).admin.setAdminLevel({ adminId: 1, adminLevel: "analyst" })).rejects.toThrow("No tienes permisos");
  });

  it("restricts global catalog operations to superadmins", async () => {
    const callers = [
      appRouter.createCaller(buyerContext),
      appRouter.createCaller(analystContext),
      appRouter.createCaller(moderatorContext),
    ];
    for (const caller of callers) {
      await expect(caller.admin.catalogProducts()).rejects.toThrow();
      await expect(caller.admin.createCatalogProduct({ categoryId: 1, name: "Producto" })).rejects.toThrow();
      await expect(caller.admin.updateCatalogProduct({ id: 1, categoryId: 1, name: "Producto", isActive: true })).rejects.toThrow();
      await expect(caller.admin.setCatalogProductActive({ id: 1, isActive: false })).rejects.toThrow();
      await expect(caller.admin.importCatalogProducts({ items: [{ rowNumber: 2, name: "Producto", category: "Bebidas" }] })).rejects.toThrow();
    }
    await expect(appRouter.createCaller(anonymousContext).admin.catalogProducts()).rejects.toThrow();
  });

  it("lets superadmins query the global catalog", async () => {
    const result = await appRouter.createCaller(superadminContext).admin.catalogProducts();
    expect(Array.isArray(result)).toBe(true);
  });

  it("allows read-only analysts to inspect filtered permissions", async () => {
    const result = await appRouter.createCaller(analystContext).admin.permissions();
    expect(result.modules).toHaveLength(5);
    expect(result.modules.find((item) => item.module === "dashboard")?.canView).toBe(true);
  });
});
