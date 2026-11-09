import { NOT_ADMIN_ERR_MSG, UNAUTHED_ERR_MSG } from '@shared/const';
import { initTRPC, TRPCError } from "@trpc/server";
import superjson from "superjson";
import type { TrpcContext } from "./context";

const t = initTRPC.context<TrpcContext>().create({
  transformer: superjson,
});

export const router = t.router;
export const publicProcedure = t.procedure;

const requireUser = t.middleware(async opts => {
  const { ctx, next } = opts;

  if (!ctx.user) {
    throw new TRPCError({ code: "UNAUTHORIZED", message: UNAUTHED_ERR_MSG });
  }
  if (ctx.user.isBlocked === 1) {
    throw new TRPCError({ code: "FORBIDDEN", message: "Tu cuenta está bloqueada temporalmente" });
  }

  return next({
    ctx: {
      ...ctx,
      user: ctx.user,
    },
  });
});

export const protectedProcedure = t.procedure.use(requireUser);

export const adminProcedure = t.procedure.use(
  t.middleware(async opts => {
    const { ctx, next } = opts;

    if (!ctx.user || ctx.user.role !== 'admin') {
      throw new TRPCError({ code: "FORBIDDEN", message: NOT_ADMIN_ERR_MSG });
    }
    if (ctx.user.isBlocked === 1) {
      throw new TRPCError({ code: "FORBIDDEN", message: "La cuenta administradora está bloqueada" });
    }

    return next({
      ctx: {
        ...ctx,
        user: ctx.user,
      },
    });
  }),
);

export type AdminLevel = "superadmin" | "moderator" | "analyst";

export const adminWithLevel = (allowedLevels: readonly AdminLevel[]) => adminProcedure.use(
  t.middleware(async opts => {
    const level = (opts.ctx.user?.adminLevel || "analyst") as AdminLevel;
    if (!allowedLevels.includes(level)) {
      throw new TRPCError({ code: "FORBIDDEN", message: "No tienes permisos para esta acción" });
    }
    return opts.next();
  }),
);
