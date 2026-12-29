import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";

const publicContext = { req: {} as any, res: {} as any, user: null };

const buyerContext = {
  req: {} as any,
  res: {} as any,
  user: {
    id: 42,
    openId: "buyer-test",
    name: "Comprador de prueba",
    email: "buyer@example.com",
    loginMethod: "test",
    role: "buyer",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  } as any,
};

const sellerContext = {
  ...buyerContext,
  user: { ...buyerContext.user, role: "seller" },
};

describe("public seller stores", () => {
  it("exposes the public list and follow procedures", () => {
    expect(appRouter.stores.list._def.type).toBe("query");
    expect(appRouter.stores.getById._def.type).toBe("query");
    expect(appRouter.stores.isFollowing._def.type).toBe("query");
    expect(appRouter.stores.follow._def.type).toBe("mutation");
    expect(appRouter.stores.unfollow._def.type).toBe("mutation");
  });

  it("returns a real public seller list without authentication", async () => {
    const caller = appRouter.createCaller(publicContext);
    const stores = await caller.stores.list();
    expect(Array.isArray(stores)).toBe(true);
    if (stores.length > 0) {
      expect(stores[0]).toEqual(expect.objectContaining({ id: expect.any(Number), name: expect.any(String), productCount: expect.any(Number) }));
    }
  });

  it("rejects invalid seller ids before querying", async () => {
    const caller = appRouter.createCaller(publicContext);
    await expect(caller.stores.getById({ sellerId: 0 })).rejects.toThrow();
  });

  it("allows public access and returns the store shape", async () => {
    const caller = appRouter.createCaller(publicContext);
    const store = await caller.stores.getById({ sellerId: 1 });
    expect(store).toBeDefined();
    expect(store).toHaveProperty("profile");
    expect(store).toHaveProperty("products");
    expect(Array.isArray(store?.products)).toBe(true);
  });

  it("requires authentication for following a store", async () => {
    const caller = appRouter.createCaller(publicContext);
    await expect(caller.stores.isFollowing({ sellerId: 1 })).rejects.toThrow();
    await expect(caller.stores.follow({ sellerId: 1 })).rejects.toThrow();
  });

  it("accepts a buyer context for the following status query", async () => {
    const caller = appRouter.createCaller(buyerContext);
    const following = await caller.stores.isFollowing({ sellerId: 1 });
    expect(typeof following).toBe("boolean");
  });

  it("rejects seller contexts for buyer-only following", async () => {
    const caller = appRouter.createCaller(sellerContext);
    await expect(caller.stores.isFollowing({ sellerId: 1 })).rejects.toThrow("Only buyers can follow stores");
    await expect(caller.stores.follow({ sellerId: 1 })).rejects.toThrow("Only buyers can follow stores");
  });
});
