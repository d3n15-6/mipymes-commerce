import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";

describe("public seller store", () => {
  it("exposes a public store lookup query", () => {
    expect(appRouter.stores.getById).toBeDefined();
    expect(appRouter.stores.getById._def.type).toBe("query");
  });

  it("rejects invalid seller ids before querying", async () => {
    const caller = appRouter.createCaller({ req: {} as any, res: {} as any, user: null });
    await expect(caller.stores.getById({ sellerId: 0 })).rejects.toThrow();
  });

  it("allows public access and returns the store shape", async () => {
    const caller = appRouter.createCaller({ req: {} as any, res: {} as any, user: null });
    const store = await caller.stores.getById({ sellerId: 1 });

    expect(store).toBeDefined();
    expect(store).toHaveProperty("profile");
    expect(store).toHaveProperty("products");
    expect(Array.isArray(store?.products)).toBe(true);
  });
});
