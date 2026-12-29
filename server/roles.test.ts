import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";

const as = (role: string) => appRouter.createCaller({ user: { id: 999999, role, isBlocked: 0 } as any, req: {} as any, res: {} as any });

describe("separación de superusuario", () => {
  it("el administrador no puede registrarse como vendedor ni comprador", async () => {
    await expect(as("admin").auth.registerSeller({ businessName: "x" })).rejects.toThrow("administradora");
    await expect(as("admin").auth.registerBuyer({})).rejects.toThrow("administradora");
  });
  it("vendedor y comprador no acceden a la administración", async () => {
    for (const role of ["seller", "buyer"]) await expect(as(role).admin.dashboard()).rejects.toThrow();
  });
});
