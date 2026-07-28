import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import { getBuyerProfile, getSellerProfile, createBuyerProfile, createSellerProfile, updateBuyerProfile, updateSellerProfile } from "./db";

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
    registerBuyer: publicProcedure
      .input(z.object({
        phone: z.string().optional(),
        address: z.string().optional(),
        city: z.string().optional(),
        country: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        if (!ctx.user) throw new Error("User not authenticated");
        const existingProfile = await getBuyerProfile(ctx.user.id);
        if (existingProfile) throw new Error("Buyer profile already exists");
        await createBuyerProfile(ctx.user.id, input);
        return { success: true };
      }),
    registerSeller: publicProcedure
      .input(z.object({
        businessName: z.string(),
        businessDescription: z.string().optional(),
        businessCategory: z.string().optional(),
        phone: z.string().optional(),
        email: z.string().optional(),
        address: z.string().optional(),
        city: z.string().optional(),
        country: z.string().optional(),
        website: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        if (!ctx.user) throw new Error("User not authenticated");
        const existingProfile = await getSellerProfile(ctx.user.id);
        if (existingProfile) throw new Error("Seller profile already exists");
        await createSellerProfile(ctx.user.id, input);
        return { success: true };
      }),
    getBuyerProfile: protectedProcedure.query(async ({ ctx }) => {
      return await getBuyerProfile(ctx.user.id);
    }),
    getSellerProfile: protectedProcedure.query(async ({ ctx }) => {
      return await getSellerProfile(ctx.user.id);
    }),
    updateBuyerProfile: protectedProcedure
      .input(z.object({
        phone: z.string().optional(),
        address: z.string().optional(),
        city: z.string().optional(),
        country: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        await updateBuyerProfile(ctx.user.id, input);
        return { success: true };
      }),
    updateSellerProfile: protectedProcedure
      .input(z.object({
        businessName: z.string().optional(),
        businessDescription: z.string().optional(),
        businessCategory: z.string().optional(),
        phone: z.string().optional(),
        email: z.string().optional(),
        address: z.string().optional(),
        city: z.string().optional(),
        country: z.string().optional(),
        website: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        await updateSellerProfile(ctx.user.id, input);
        return { success: true };
      }),
  }),
});

export type AppRouter = typeof appRouter;
