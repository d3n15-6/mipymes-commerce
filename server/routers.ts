import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { adminProcedure, adminWithLevel, publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import { getSubscriptionOverview, registerSubscriptionPayment, reviewSubscriptionPayment } from "./subscriptions";
import { pagingInput } from "./pagination";
import { PAYMENT_METHODS } from "../shared/payments";
import { getSellerDiscounts, createProductDiscount, setProductDiscountPaused, deleteProductDiscount, assertCategoryAvailable, getBuyerProfile, getSellerProfile, getPublicSellerStore, getPublicSellers, isStoreFollowed, followStore, unfollowStore, createBuyerProfile, createSellerProfile, updateBuyerProfile, updateSellerProfile, setUserRole, getCategories, getProductsBySeller, getAllProductsBySeller, getProductsByCategory, getProductById, createProduct, updateProduct, softDeleteProduct, getCartItems, addToCart, updateCartItem, removeFromCart, listSellerProducts, getSellerProductsSummary, listSellerOrders, exportSellerOrders, listSellerInventory, getSellerInventorySummary, listSellerActiveReservations, listSellerCustomers, getPaymentConfigView, removeDeliveryDriver, getDriverInvitations, acceptDriverInvitation, registerDriverCollection, getCheckoutPreview, checkoutCart, registerOrderPayment, getPublicProducts, getWishlistItems, addToWishlist, getPaymentConfig, createPaymentConfig, updatePaymentConfig, getSellerStoreSettings, saveSellerStoreSettings, getOrderById, getOrdersByBuyer, getOrdersBySeller, getSellerOrderDetails, getBuyerOrderDetails, getOrderStatusHistory, transitionOrderStatus, createSecureOrder, getSellerAnalytics, getAdminDashboard, getAdminDashboardForPeriod, getAdminModerationList, getAdminAlerts, getAdminPermissionMatrix, getAdminUsers, getGlobalCategoriesForAdmin, createGlobalCategory, updateGlobalCategory, deleteGlobalCategory, setAdminLevel, setAdminModulePermission, setStoreAdminPermission, setUserBlocked, setSellerBlocked, createAnalyticsEvent, getNotifications, getUnreadNotificationCount, markNotificationRead, markAllNotificationsRead, ADMIN_MODULES, ORDER_STATUSES, getDeliveryDriversBySeller, createDeliveryDriver, getShippingCarriers, createShippingCarrier, getDeliveryAssignmentsBySeller, assignDelivery, hasActiveDeliveryAssignment, getDeliveryAssignmentsByDriverUser, updateDriverAssignmentStatus, bulkImportProducts, getSellerInventory, adjustProductStock, getSellerInventoryReservations, getCategoriesForSeller, createSellerCategory, updateSellerCategory, getSellerCustomers, createSellerCustomer, importSellerCustomers, removeFromWishlist, getBuyerReviews, getBuyerReviewCandidates, createBuyerProductReview, getGlobalCatalogProducts, createGlobalCatalogProduct, updateGlobalCatalogProduct, setGlobalCatalogProductActive, importGlobalCatalogProducts } from "./db";


export const appRouter = router({
  subscriptions: router({
    overview: adminWithLevel(["superadmin"]).query(() => getSubscriptionOverview()),
    register: adminWithLevel(["superadmin"])
      .input(z.object({ sellerId: z.number().int().positive(), plan: z.enum(["pro", "empresarial"]), method: z.string().trim().min(2).max(80), reference: z.string().trim().min(3).max(80) }))
      .mutation(async ({ input }) => { await registerSubscriptionPayment(input); return { success: true }; }),
    review: adminWithLevel(["superadmin"])
      .input(z.object({ id: z.number().int().positive(), approve: z.boolean(), notes: z.string().trim().max(500).optional() }))
      .mutation(async ({ ctx, input }) => { await reviewSubscriptionPayment(input.id, input.approve, input.notes, ctx.user.id); return { success: true }; }),
  }),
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
        phone: z.string().trim().max(30).optional(),
        address: z.string().trim().max(500).optional(),
        city: z.string().trim().max(100).optional(),
        country: z.string().trim().max(100).optional(),
        gender: z.enum(["male", "female", "non_binary", "prefer_not_to_say"]).optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        if (!ctx.user) throw new Error("User not authenticated");
        if (ctx.user.role === "admin") throw new Error("La cuenta administradora no puede ser compradora ni vendedora. Usa otra cuenta.");
        const existingProfile = await getBuyerProfile(ctx.user.id);
        if (existingProfile) throw new Error("Buyer profile already exists");
        await createBuyerProfile(ctx.user.id, input);
        await setUserRole(ctx.user.id, "buyer");
        return { success: true };
      }),
    registerSeller: publicProcedure
      .input(z.object({
        businessName: z.string().trim().max(200),
        businessDescription: z.string().trim().max(2000).optional(),
        businessCategory: z.string().trim().max(100).optional(),
        phone: z.string().trim().max(30).optional(),
        email: z.string().trim().max(320).optional(),
        address: z.string().trim().max(500).optional(),
        city: z.string().trim().max(100).optional(),
        country: z.string().trim().max(100).optional(),
        website: z.string().trim().max(300).optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        if (!ctx.user) throw new Error("User not authenticated");
        if (ctx.user.role === "admin") throw new Error("La cuenta administradora no puede ser compradora ni vendedora. Usa otra cuenta.");
        const existingProfile = await getSellerProfile(ctx.user.id);
        if (existingProfile) throw new Error("Seller profile already exists");
        await createSellerProfile(ctx.user.id, input);
        await setUserRole(ctx.user.id, "seller");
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
        phone: z.string().trim().max(30).optional(),
        address: z.string().trim().max(500).optional(),
        city: z.string().trim().max(100).optional(),
        country: z.string().trim().max(100).optional(),
        gender: z.enum(["male", "female", "non_binary", "prefer_not_to_say"]).optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        await updateBuyerProfile(ctx.user.id, input);
        return { success: true };
      }),
    updateSellerProfile: protectedProcedure
      .input(z.object({
        businessName: z.string().trim().max(200).optional(),
        businessDescription: z.string().trim().max(2000).optional(),
        businessCategory: z.string().trim().max(100).optional(),
        phone: z.string().trim().max(30).optional(),
        email: z.string().trim().max(320).optional(),
        address: z.string().trim().max(500).optional(),
        city: z.string().trim().max(100).optional(),
        country: z.string().trim().max(100).optional(),
        website: z.string().trim().max(300).optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        await updateSellerProfile(ctx.user.id, input);
        return { success: true };
      }),
  }),
  notifications: router({
    list: protectedProcedure.query(async ({ ctx }) => getNotifications(ctx.user.id)),
    unreadCount: protectedProcedure.query(async ({ ctx }) => getUnreadNotificationCount(ctx.user.id)),
    markRead: protectedProcedure
      .input(z.object({ notificationId: z.number().int().positive() }))
      .mutation(async ({ ctx, input }) => {
        await markNotificationRead(input.notificationId, ctx.user.id);
        return { success: true };
      }),
    markAllRead: protectedProcedure.mutation(async ({ ctx }) => {
      await markAllNotificationsRead(ctx.user.id);
      return { success: true };
    }),
  }),
  reviews: router({
    mine: protectedProcedure.query(async ({ ctx }) => getBuyerReviews(ctx.user.id)),
    candidates: protectedProcedure.query(async ({ ctx }) => getBuyerReviewCandidates(ctx.user.id)),
    create: protectedProcedure
      .input(z.object({ productId: z.number().int().positive(), rating: z.number().int().min(1).max(5), comment: z.string().trim().min(3).max(1000) }))
      .mutation(async ({ ctx, input }) => createBuyerProductReview({ ...input, buyerId: ctx.user.id })),
  }),
  admin: router({
    dashboard: adminProcedure.input(z.object({ days: z.union([z.literal(7), z.literal(30), z.literal(90)]).default(30) }).optional()).query(async ({ input }) => input?.days === 30 ? getAdminDashboard() : getAdminDashboardForPeriod(input?.days ?? 30)),
    moderation: adminProcedure.query(async () => getAdminModerationList()),
    alerts: adminProcedure.query(async () => getAdminAlerts()),
    administrators: adminWithLevel(["superadmin", "moderator", "analyst"]).query(async () => getAdminUsers()),
    permissions: adminWithLevel(["superadmin", "moderator", "analyst"])
      .input(z.object({ adminId: z.number().int().positive().optional() }).optional())
      .query(async ({ ctx, input }) => getAdminPermissionMatrix(input?.adminId ?? ctx.user.id, ctx.user.adminLevel as "superadmin" | "moderator" | "analyst")),
    categories: adminWithLevel(["superadmin"]).query(async () => getGlobalCategoriesForAdmin()),
    createCategory: adminWithLevel(["superadmin"])
      .input(z.object({ name: z.string().trim().min(2).max(100), description: z.string().trim().max(500).optional(), icon: z.string().trim().max(50).optional() }))
      .mutation(async ({ input }) => createGlobalCategory(input)),
    updateCategory: adminWithLevel(["superadmin"])
      .input(z.object({ id: z.number().int().positive(), name: z.string().trim().min(2).max(100), description: z.string().trim().max(500).optional(), icon: z.string().trim().max(50).optional() }))
      .mutation(async ({ input }) => updateGlobalCategory(input.id, input)),
    deleteCategory: adminWithLevel(["superadmin"])
      .input(z.object({ id: z.number().int().positive() }))
      .mutation(async ({ input }) => deleteGlobalCategory(input.id)),
    catalogProducts: adminWithLevel(["superadmin"]).query(async () => getGlobalCatalogProducts()),
    createCatalogProduct: adminWithLevel(["superadmin"])
      .input(z.object({
        categoryId: z.number().int().positive(), name: z.string().trim().min(1).max(255),
        sku: z.string().trim().max(100).optional().or(z.literal("")),
        description: z.string().trim().max(5000).optional(), unit: z.string().trim().max(50).optional(),
        imageUrl: z.string().trim().url().max(2000).optional().or(z.literal("")), isActive: z.boolean().default(true),
      }))
      .mutation(async ({ ctx, input }) => createGlobalCatalogProduct({ ...input, unit: input.unit || "unidad" }, ctx.user.id)),
    updateCatalogProduct: adminWithLevel(["superadmin"])
      .input(z.object({
        id: z.number().int().positive(), categoryId: z.number().int().positive(), name: z.string().trim().min(1).max(255),
        sku: z.string().trim().max(100).optional().or(z.literal("")),
        description: z.string().trim().max(5000).optional(), unit: z.string().trim().max(50).optional(),
        imageUrl: z.string().trim().url().max(2000).optional().or(z.literal("")), isActive: z.boolean(),
      }))
      .mutation(async ({ ctx, input }) => {
        const { id, ...data } = input;
        return updateGlobalCatalogProduct(id, { ...data, unit: data.unit || "unidad" }, ctx.user.id);
      }),
    setCatalogProductActive: adminWithLevel(["superadmin"])
      .input(z.object({ id: z.number().int().positive(), isActive: z.boolean() }))
      .mutation(async ({ ctx, input }) => setGlobalCatalogProductActive(input.id, input.isActive, ctx.user.id)),
    importCatalogProducts: adminWithLevel(["superadmin"])
      .input(z.object({
        items: z.array(z.object({
          rowNumber: z.number().int().positive(), name: z.string().max(255), sku: z.string().max(100).optional(),
          description: z.string().max(5000).optional(), unit: z.string().max(50).optional(), category: z.string().max(100).optional(),
          imageUrl: z.string().url().max(2000).optional(), isActive: z.boolean().optional(),
        })).min(1).max(1000),
      }))
      .mutation(async ({ ctx, input }) => importGlobalCatalogProducts(ctx.user.id, input.items)),
    setUserBlocked: adminWithLevel(["superadmin", "moderator"])
      .input(z.object({ userId: z.number().int().positive(), isBlocked: z.boolean(), reason: z.string().max(500).optional() }))
      .mutation(async ({ ctx, input }) => {
        if (input.userId === ctx.user.id) throw new Error("You cannot block your own admin account");
        await setUserBlocked(input.userId, input.isBlocked, ctx.user.id, input.reason);
        return { success: true };
      }),
    setSellerBlocked: adminWithLevel(["superadmin", "moderator"])
      .input(z.object({ sellerId: z.number().int().positive(), isBlocked: z.boolean(), reason: z.string().max(500).optional() }))
      .mutation(async ({ ctx, input }) => {
        await setSellerBlocked(input.sellerId, input.isBlocked, ctx.user.id, input.reason);
        return { success: true };
      }),
    setAdminLevel: adminWithLevel(["superadmin"])
      .input(z.object({ adminId: z.number().int().positive(), adminLevel: z.enum(["superadmin", "moderator", "analyst"]) }))
      .mutation(async ({ ctx, input }) => {
        await setAdminLevel(input.adminId, input.adminLevel, ctx.user.id);
        return { success: true };
      }),
    setModulePermission: adminWithLevel(["superadmin"])
      .input(z.object({ adminId: z.number().int().positive(), module: z.enum(ADMIN_MODULES), canView: z.boolean(), canManage: z.boolean(), canExport: z.boolean() }))
      .mutation(async ({ ctx, input }) => {
        await setAdminModulePermission(input.adminId, input.module, { canView: input.canView, canManage: input.canManage, canExport: input.canExport }, ctx.user.id);
        return { success: true };
      }),
    setStorePermission: adminWithLevel(["superadmin"])
      .input(z.object({ adminId: z.number().int().positive(), sellerId: z.number().int().positive(), canView: z.boolean(), canManage: z.boolean() }))
      .mutation(async ({ ctx, input }) => {
        await setStoreAdminPermission(input.adminId, input.sellerId, { canView: input.canView, canManage: input.canManage }, ctx.user.id);
        return { success: true };
      }),
  }),
  analytics: router({
    track: publicProcedure
      .input(z.object({
        eventType: z.enum(["page_view", "store_view", "product_view"]),
        sellerId: z.number().int().positive().optional(),
        productId: z.number().int().positive().optional(),
        deviceType: z.enum(["desktop", "mobile", "tablet", "unknown"]).optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const buyer = ctx.user ? await getBuyerProfile(ctx.user.id) : undefined;
        await createAnalyticsEvent({ ...input, userId: ctx.user?.id, gender: buyer?.gender ?? undefined });
        return { success: true };
      }),
    seller: protectedProcedure
      .input(z.object({ days: z.union([z.literal(7), z.literal(30), z.literal(90)]).default(30) }))
      .query(async ({ ctx, input }) => {
        if (ctx.user.role !== "seller") throw new Error("Only sellers can access analytics");
        return await getSellerAnalytics(ctx.user.id, input.days);
      }),
  }),
  discounts: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      if (ctx.user.role !== "seller") throw new Error("Solo una tienda puede ver sus descuentos");
      return getSellerDiscounts(ctx.user.id);
    }),
    create: protectedProcedure
      .input(z.object({ productId: z.number().int().positive(), type: z.enum(["percent", "fixed"]), value: z.number().int().positive(), startsAt: z.string().datetime(), endsAt: z.string().datetime() }))
      .mutation(async ({ ctx, input }) => {
        if (ctx.user.role !== "seller") throw new Error("Solo una tienda puede crear descuentos");
        await createProductDiscount(ctx.user.id, { ...input, startsAt: new Date(input.startsAt), endsAt: new Date(input.endsAt) });
        return { success: true };
      }),
    setPaused: protectedProcedure
      .input(z.object({ id: z.number().int().positive(), paused: z.boolean() }))
      .mutation(async ({ ctx, input }) => {
        if (ctx.user.role !== "seller") throw new Error("Solo una tienda puede cambiar sus descuentos");
        await setProductDiscountPaused(ctx.user.id, input.id, input.paused);
        return { success: true };
      }),
    remove: protectedProcedure
      .input(z.object({ id: z.number().int().positive() }))
      .mutation(async ({ ctx, input }) => {
        if (ctx.user.role !== "seller") throw new Error("Solo una tienda puede eliminar sus descuentos");
        await deleteProductDiscount(ctx.user.id, input.id);
        return { success: true };
      }),
  }),

  products: router({
    getCategories: publicProcedure.query(async () => {
      return await getCategories();
    }),
    getCategoriesForSeller: protectedProcedure.query(async ({ ctx }) => {
      if (ctx.user.role !== "seller") throw new Error("Only sellers can manage categories");
      return await getCategoriesForSeller(ctx.user.id);
    }),
    createCategory: protectedProcedure
      .input(z.object({ name: z.string().trim().min(2).max(100), description: z.string().trim().max(500).optional(), icon: z.string().trim().max(50).optional() }))
      .mutation(async ({ ctx, input }) => {
        if (ctx.user.role !== "seller") throw new Error("Only sellers can create categories");
        return await createSellerCategory(ctx.user.id, input);
      }),
    updateCategory: protectedProcedure
      .input(z.object({ id: z.number().int().positive(), name: z.string().trim().min(2).max(100), description: z.string().trim().max(500).optional(), icon: z.string().trim().max(50).optional() }))
      .mutation(async ({ ctx, input }) => {
        if (ctx.user.role !== "seller") throw new Error("Only sellers can edit categories");
        const { id, ...data } = input;
        return await updateSellerCategory(ctx.user.id, id, data);
      }),
    list: publicProcedure.query(async () => getPublicProducts()),
    detail: publicProcedure
      .input(z.object({ id: z.number().int().positive() }))
      .query(async ({ input }) => (await getPublicProducts(input.id))[0] ?? null),
    getByCategory: publicProcedure
      .input(z.object({ categoryId: z.number() }))
      .query(async ({ input }) => {
        return await getProductsByCategory(input.categoryId);
      }),
    getBySeller: publicProcedure
      .input(z.object({ sellerId: z.number() }))
      .query(async ({ input }) => {
        return await getProductsBySeller(input.sellerId);
      }),
    getMine: protectedProcedure.query(async ({ ctx }) => {
      if (ctx.user.role !== "seller") throw new Error("Only sellers can access their catalog");
      return await getAllProductsBySeller(ctx.user.id);
    }),
    // Catálogo del vendedor por páginas: la búsqueda, el filtro y el orden los resuelve el servidor.
    listMine: protectedProcedure
      .input(z.object({
        ...pagingInput,
        search: z.string().trim().max(100).optional(),
        status: z.enum(["all", "active", "inactive", "low-stock"]).default("all"),
        categoryId: z.number().int().positive().optional(),
        sort: z.enum(["recent", "name", "price-low", "price-high", "stock-low"]).default("recent"),
      }))
      .query(async ({ ctx, input }) => {
        if (ctx.user.role !== "seller") throw new Error("Only sellers can access their catalog");
        return await listSellerProducts(ctx.user.id, input);
      }),
    mineSummary: protectedProcedure.query(async ({ ctx }) => {
      if (ctx.user.role !== "seller") throw new Error("Only sellers can access their catalog");
      return await getSellerProductsSummary(ctx.user.id);
    }),
    getById: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        // Solo productos activos de tiendas no bloqueadas (igual que el detalle público).
        return (await getPublicProducts(input.id))[0] ?? null;
      }),
    create: protectedProcedure
      .input(z.object({
        name: z.string(),
        sku: z.string().trim().max(100).optional().or(z.literal("")),
        description: z.string().optional(),
        price: z.number(),
        categoryId: z.number(),
        imageUrl: z.string().url().max(2000).optional().or(z.literal("")),
        stock: z.number().int().nonnegative().optional(),
        isActive: z.boolean().default(true),
      }))
      .mutation(async ({ ctx, input }) => {
        if (ctx.user.role !== 'seller') throw new Error("Only sellers can create products");
        const sellerProfile = await getSellerProfile(ctx.user.id);
        if (!sellerProfile) throw new Error("Seller profile not found");
        if (sellerProfile.isBlocked === 1) throw new Error("Store is blocked");
        await assertCategoryAvailable(input.categoryId, ctx.user.id);
        await createProduct({
          ...input,
          sellerId: ctx.user.id,
          isActive: input.isActive ? 1 : 0,
        });
        return { success: true };
      }),
    bulkImport: protectedProcedure
      .input(z.object({
        items: z.array(z.object({ rowNumber: z.number().int().positive(), name: z.string().max(255), sku: z.string().max(100).optional(), description: z.string().max(5000).optional(), price: z.number().optional(), stock: z.number().int().nonnegative().optional(), category: z.string().max(100).optional(), imageUrl: z.string().max(2000).optional(), isActive: z.boolean().optional() })).min(1).max(1000),
      }))
      .mutation(async ({ ctx, input }) => {
        if (ctx.user.role !== "seller") throw new Error("Only sellers can import products");
        const sellerProfile = await getSellerProfile(ctx.user.id);
        if (!sellerProfile || sellerProfile.isBlocked === 1) throw new Error("La tienda no puede importar productos");
        return bulkImportProducts(ctx.user.id, input.items);
      }),
    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        name: z.string().optional(),
        sku: z.string().trim().max(100).optional().or(z.literal("")),
        description: z.string().optional(),
        price: z.number().optional(),
        categoryId: z.number().int().positive().optional(),
        imageUrl: z.string().url().max(2000).optional().or(z.literal("")),
        stock: z.number().int().nonnegative().optional(),
        isActive: z.boolean().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const product = await getProductById(input.id);
        if (!product) throw new Error("Product not found");
        if (product.sellerId !== ctx.user.id) throw new Error("Unauthorized");
        const sellerProfile = await getSellerProfile(ctx.user.id);
        if (sellerProfile?.isBlocked === 1) throw new Error("Store is blocked");
        if (input.categoryId !== undefined) await assertCategoryAvailable(input.categoryId, ctx.user.id);
        const { id, ...changes } = input;
        await updateProduct(id, {
          ...changes,
          isActive: input.isActive === undefined ? undefined : input.isActive ? 1 : 0,
        });
        return { success: true };
      }),
    delete: protectedProcedure
      .input(z.object({ id: z.number().int().positive() }))
      .mutation(async ({ ctx, input }) => {
        if (ctx.user.role !== "seller") throw new Error("Only sellers can delete products");
        await softDeleteProduct(input.id, ctx.user.id);
        return { success: true, deletedFromCatalog: true };
      }),
  }),
  inventory: router({
    overview: protectedProcedure
      .input(z.object({ ...pagingInput, search: z.string().trim().max(100).optional() }).default({ page: 1, pageSize: 20 }))
      .query(async ({ ctx, input }) => {
        if (ctx.user.role !== "seller") throw new Error("Only sellers can manage inventory");
        return listSellerInventory(ctx.user.id, input);
      }),
    summary: protectedProcedure.query(async ({ ctx }) => {
      if (ctx.user.role !== "seller") throw new Error("Only sellers can manage inventory");
      return getSellerInventorySummary(ctx.user.id);
    }),
    reservations: protectedProcedure
      .input(z.object({ ...pagingInput, pageSize: z.number().int().min(1).max(100).default(10) }).default({ page: 1, pageSize: 10 }))
      .query(async ({ ctx, input }) => {
        if (ctx.user.role !== "seller") throw new Error("Only sellers can manage inventory");
        return listSellerActiveReservations(ctx.user.id, input);
      }),
    adjust: protectedProcedure
      .input(z.object({ productId: z.number().int().positive(), quantity: z.number().int().refine(value => value !== 0), reason: z.string().trim().min(3).max(255), operationKey: z.string().trim().min(8).max(160) }))
      .mutation(async ({ ctx, input }) => {
        if (ctx.user.role !== "seller") throw new Error("Only sellers can manage inventory");
        return adjustProductStock({ ...input, sellerId: ctx.user.id });
      }),
  }),
  customers: router({
    list: protectedProcedure
      .input(z.object({ ...pagingInput, search: z.string().trim().max(100).optional(), filter: z.enum(["all", "orders", "manual"]).default("all") }).default({ page: 1, pageSize: 20, filter: "all" }))
      .query(async ({ ctx, input }) => {
        if (ctx.user.role !== "seller") throw new Error("Only sellers can view customers");
        return await listSellerCustomers(ctx.user.id, input);
      }),
    create: protectedProcedure
      .input(z.object({ name: z.string().trim().min(2).max(160), email: z.string().trim().email().max(320).optional().or(z.literal("")), phone: z.string().trim().max(30).optional(), address: z.string().trim().max(500).optional(), city: z.string().trim().max(100).optional(), notes: z.string().trim().max(1000).optional() }))
      .mutation(async ({ ctx, input }) => {
        if (ctx.user.role !== "seller") throw new Error("Only sellers can create customers");
        return await createSellerCustomer(ctx.user.id, { ...input, email: input.email || null });
      }),
    import: protectedProcedure
      .input(z.object({ rows: z.array(z.object({ name: z.string().trim().min(2).max(160), email: z.string().trim().email().max(320).optional().or(z.literal("")), phone: z.string().trim().max(30).optional(), address: z.string().trim().max(500).optional(), city: z.string().trim().max(100).optional(), notes: z.string().trim().max(1000).optional() })).min(1).max(1000) }))
      .mutation(async ({ ctx, input }) => {
        if (ctx.user.role !== "seller") throw new Error("Only sellers can import customers");
        return await importSellerCustomers(ctx.user.id, input.rows.map(row => ({ ...row, email: row.email || null })));
      }),
  }),
  stores: router({
    list: publicProcedure.query(async () => {
      return await getPublicSellers();
    }),
    getById: publicProcedure
      .input(z.object({ sellerId: z.number().int().positive() }))
      .query(async ({ input }) => {
        return await getPublicSellerStore(input.sellerId);
      }),
    isFollowing: protectedProcedure
      .input(z.object({ sellerId: z.number().int().positive() }))
      .query(async ({ ctx, input }) => {
        if (ctx.user.role !== "buyer") throw new Error("Only buyers can follow stores");
        return await isStoreFollowed(ctx.user.id, input.sellerId);
      }),
    follow: protectedProcedure
      .input(z.object({ sellerId: z.number().int().positive() }))
      .mutation(async ({ ctx, input }) => {
        if (ctx.user.role !== "buyer") throw new Error("Only buyers can follow stores");
        await followStore(ctx.user.id, input.sellerId);
        return { success: true };
      }),
    unfollow: protectedProcedure
      .input(z.object({ sellerId: z.number().int().positive() }))
      .mutation(async ({ ctx, input }) => {
        if (ctx.user.role !== "buyer") throw new Error("Only buyers can follow stores");
        await unfollowStore(ctx.user.id, input.sellerId);
        return { success: true };
      }),
  }),
  cart: router({
    getItems: protectedProcedure.query(async ({ ctx }) => {
      if (ctx.user.role !== "buyer") return [];
      return await getCartItems(ctx.user.id);
    }),
    addItem: protectedProcedure
      .input(z.object({ productId: z.number().int().positive(), quantity: z.number().int().positive().default(1) }))
      .mutation(async ({ ctx, input }) => {
        if (ctx.user.role !== "buyer") throw new Error("Solo las cuentas compradoras pueden usar el carrito.");
        await addToCart(ctx.user.id, input.productId, input.quantity);
        return { success: true };
      }),
    removeItem: protectedProcedure
      .input(z.object({ cartItemId: z.number().int().positive() }))
      .mutation(async ({ ctx, input }) => {
        if (ctx.user.role !== "buyer") throw new Error("Solo las cuentas compradoras pueden usar el carrito.");
        await removeFromCart(input.cartItemId, ctx.user.id);
        return { success: true };
      }),
    updateItem: protectedProcedure
      .input(z.object({ cartItemId: z.number().int().positive(), quantity: z.number().int().positive() }))
      .mutation(async ({ ctx, input }) => {
        if (ctx.user.role !== "buyer") throw new Error("Solo las cuentas compradoras pueden usar el carrito.");
        await updateCartItem(input.cartItemId, input.quantity, ctx.user.id);
        return { success: true };
      }),
  }),
  wishlist: router({
    getItems: protectedProcedure.query(async ({ ctx }) => {
      return await getWishlistItems(ctx.user.id);
    }),
    addItem: protectedProcedure
      .input(z.object({ productId: z.number().int().positive() }))
      .mutation(async ({ ctx, input }) => {
        await addToWishlist(ctx.user.id, input.productId);
        return { success: true };
      }),
    removeItem: protectedProcedure
      .input(z.object({ productId: z.number().int().positive() }))
      .mutation(async ({ ctx, input }) => {
        await removeFromWishlist(ctx.user.id, input.productId);
        return { success: true };
      }),
  }),
  payments: router({
    // La clave privada se guarda cifrada y nunca vuelve al navegador: solo se indica si existe.
    getConfig: protectedProcedure.query(async ({ ctx }) => {
      if (ctx.user.role !== 'seller') throw new Error("Only sellers can access payment config");
      return await getPaymentConfigView(ctx.user.id);
    }),
    saveConfig: protectedProcedure
      .input(z.object({
        gateway: z.string().trim().min(1).max(50),
        publicKey: z.string().trim().min(1).max(2000),
        privateKey: z.string().trim().max(2000).optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        if (ctx.user.role !== 'seller') throw new Error("Only sellers can save payment config");
        const existingConfig = await getPaymentConfig(ctx.user.id);
        if (existingConfig) {
          await updatePaymentConfig(ctx.user.id, input);
        } else {
          if (!input.privateKey) throw new Error("Ingresa la clave privada de la pasarela");
          await createPaymentConfig(ctx.user.id, { ...input, privateKey: input.privateKey });
        }
        return { success: true };
      }),
  }),
  storeSettings: router({
    getForSeller: publicProcedure
      .input(z.object({ sellerId: z.number().int().positive() }))
      .query(async ({ ctx, input }) => {
        const settings = await getSellerStoreSettings(input.sellerId);
        if (!settings) return null;
        return {
          currency: settings.currency,
          minimumOrderAmount: settings.minimumOrderAmount,
          shippingCost: settings.shippingCost,
          freeShippingThreshold: settings.freeShippingThreshold,
          deliveryEnabled: settings.deliveryEnabled,
          businessHours: settings.businessHours,
          paymentMethods: settings.paymentMethods,
          // El alias para transferencias solo lo ve quien inició sesión.
          paymentAlias: ctx.user ? settings.paymentAlias : null,
        };
      }),
    get: protectedProcedure.query(async ({ ctx }) => {
      if (ctx.user.role !== "seller") throw new Error("Only sellers can access store settings");
      return await getSellerStoreSettings(ctx.user.id);
    }),
    save: protectedProcedure
      .input(z.object({
        currency: z.string().trim().min(3).max(10).optional(),
        minimumOrderAmount: z.number().int().nonnegative().optional(),
        shippingCost: z.number().int().nonnegative().optional(),
        freeShippingThreshold: z.number().int().nonnegative().optional(),
        deliveryEnabled: z.number().int().min(0).max(1).optional(),
        businessHours: z.string().trim().max(255).optional(),
        whatsapp: z.string().trim().max(30).optional(),
        paymentMethods: z.string().trim().min(1).max(255).optional(),
        paymentAlias: z.string().trim().max(255).optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        if (ctx.user.role !== "seller") throw new Error("Only sellers can save store settings");
        return await saveSellerStoreSettings(ctx.user.id, input);
      }),
  }),
  delivery: router({
    drivers: protectedProcedure.query(async ({ ctx }) => {
      if (ctx.user.role !== "seller") throw new Error("Only sellers can manage delivery");
      return getDeliveryDriversBySeller(ctx.user.id);
    }),
    registerDriver: protectedProcedure
      .input(z.object({ email: z.string().trim().toLowerCase().email().max(320).optional(), name: z.string().trim().min(2).max(160), phone: z.string().trim().min(7).max(30), vehicleType: z.string().trim().min(2).max(40), vehiclePlate: z.string().trim().max(30).optional(), coverageDepartments: z.string().trim().max(500).optional() }))
      .mutation(async ({ ctx, input }) => {
        if (ctx.user.role !== "seller") throw new Error("Only sellers can manage delivery");
        return { driverId: await createDeliveryDriver(ctx.user.id, { ...input, isAvailable: 1, isActive: 1 }) };
      }),
    removeDriver: protectedProcedure
      .input(z.object({ driverId: z.number().int().positive() }))
      .mutation(async ({ ctx, input }) => {
        if (ctx.user.role !== "seller") throw new Error("Only sellers can manage delivery");
        return removeDeliveryDriver(ctx.user.id, input.driverId);
      }),
    myInvitations: protectedProcedure.query(async ({ ctx }) => {
      if (ctx.user.role === "admin" || ctx.user.role === "seller") return [];
      return getDriverInvitations(ctx.user.email);
    }),
    acceptInvitation: protectedProcedure
      .input(z.object({ driverId: z.number().int().positive() }))
      .mutation(async ({ ctx, input }) => acceptDriverInvitation({ driverId: input.driverId, user: { id: ctx.user.id, email: ctx.user.email ?? null, role: ctx.user.role } })),
    collectPayment: protectedProcedure
      .input(z.object({ assignmentId: z.number().int().positive(), method: z.enum(PAYMENT_METHODS), reference: z.string().trim().max(120).optional() }))
      .mutation(async ({ ctx, input }) => {
        if (ctx.user.role !== "driver") throw new Error("Only delivery drivers can collect payments");
        const result = await registerDriverCollection({ userId: ctx.user.id, ...input });
        return { success: true, changed: result.changed };
      }),
    carriers: protectedProcedure.query(() => getShippingCarriers()),
    registerCarrier: adminProcedure
      .input(z.object({ name: z.string().trim().min(2).max(160), phone: z.string().trim().max(30).optional(), trackingUrl: z.string().url().max(2000).optional(), coverageDepartments: z.string().trim().max(500).optional() }))
      .mutation(async ({ input }) => {
        return { carrierId: await createShippingCarrier({ ...input, isActive: 1 }) };
      }),
    assignments: protectedProcedure.query(async ({ ctx }) => {
      if (ctx.user.role !== "seller") throw new Error("Only sellers can manage delivery");
      return getDeliveryAssignmentsBySeller(ctx.user.id);
    }),
    myAssignments: protectedProcedure.query(async ({ ctx }) => {
      if (ctx.user.role !== "driver") throw new Error("Only delivery drivers can access this portal");
      return getDeliveryAssignmentsByDriverUser(ctx.user.id);
    }),
    updateAssignment: protectedProcedure
      .input(z.object({ assignmentId: z.number().int().positive(), status: z.enum(["accepted", "picked_up", "delivered"]), note: z.string().trim().max(500).optional() }))
      .mutation(async ({ ctx, input }) => {
        if (ctx.user.role !== "driver") throw new Error("Only delivery drivers can update deliveries");
        return updateDriverAssignmentStatus({ ...input, userId: ctx.user.id });
      }),
    assign: protectedProcedure
      .input(z.object({ orderId: z.number().int().positive(), deliveryType: z.enum(["local_driver", "carrier"]), driverId: z.number().int().positive().optional(), carrierId: z.number().int().positive().optional(), trackingCode: z.string().trim().max(120).optional(), notes: z.string().trim().max(500).optional() }))
      .mutation(async ({ ctx, input }) => {
        if (ctx.user.role !== "seller") throw new Error("Only sellers can manage delivery");
        return assignDelivery({ ...input, sellerId: ctx.user.id });
      }),
  }),
  orders: router({
    getByBuyer: protectedProcedure.query(async ({ ctx }) => {
      return await getOrdersByBuyer(ctx.user.id);
    }),
    checkoutPreview: protectedProcedure.query(async ({ ctx }) => {
      if (ctx.user.role !== "buyer") return [];
      return await getCheckoutPreview(ctx.user.id);
    }),
    getBySeller: protectedProcedure.query(async ({ ctx }) => {
      if (ctx.user.role !== 'seller') throw new Error("Only sellers can view their orders");
      return await getOrdersBySeller(ctx.user.id);
    }),
    listBySeller: protectedProcedure
      .input(z.object({ ...pagingInput, search: z.string().trim().max(100).optional(), status: z.string().max(30).default("all") }))
      .query(async ({ ctx, input }) => {
        if (ctx.user.role !== 'seller') throw new Error("Only sellers can view their orders");
        return await listSellerOrders(ctx.user.id, input);
      }),
    exportBySeller: protectedProcedure
      .input(z.object({ search: z.string().trim().max(100).optional(), status: z.string().max(30).default("all") }))
      .query(async ({ ctx, input }) => {
        if (ctx.user.role !== 'seller') throw new Error("Only sellers can view their orders");
        return await exportSellerOrders(ctx.user.id, input);
      }),
    getById: protectedProcedure
      .input(z.object({ orderId: z.number() }))
      .query(async ({ ctx, input }) => {
        const order = await getOrderById(input.orderId);
        if (!order) throw new Error("Order not found");
        if (order.buyerId !== ctx.user.id && order.sellerId !== ctx.user.id) {
          throw new Error("Unauthorized");
        }
        return order;
      }),
    getDetails: protectedProcedure
      .input(z.object({ orderId: z.number().int().positive() }))
      .query(async ({ ctx, input }) => {
        const details = ctx.user.role === "seller"
          ? await getSellerOrderDetails(input.orderId, ctx.user.id)
          : await getBuyerOrderDetails(input.orderId, ctx.user.id);
        if (!details) throw new Error("Order not found");
        return details;
      }),
    getHistory: protectedProcedure
      .input(z.object({ orderId: z.number().int().positive() }))
      .query(async ({ ctx, input }) => {
        const order = await getOrderById(input.orderId);
        if (!order) throw new Error("Order not found");
        if (order.buyerId !== ctx.user.id && order.sellerId !== ctx.user.id && ctx.user.role !== "admin") {
          throw new Error("Unauthorized");
        }
        return await getOrderStatusHistory(input.orderId);
      }),
    create: protectedProcedure
      .input(z.object({
        sellerId: z.number(),
        idempotencyKey: z.string().trim().min(16).max(128),
        deliveryAddress: z.string().trim().min(5).max(500),
        phone: z.string().trim().min(7).max(30),
        paymentMethod: z.string().trim().min(1).max(80),
        notes: z.string().trim().max(500).optional(),
        items: z.array(z.object({
          productId: z.number(),
          quantity: z.number().int().positive(),
        })).min(1),
      }))
      .mutation(async ({ ctx, input }) => {
        if (ctx.user.role !== "buyer") throw new Error("Only buyers can create orders");
        const result = await createSecureOrder({
          buyerId: ctx.user.id,
          sellerId: input.sellerId,
          idempotencyKey: input.idempotencyKey,
          deliveryAddress: input.deliveryAddress,
          phone: input.phone,
          paymentMethod: input.paymentMethod,
          notes: input.notes,
          items: input.items,
        });
        return { success: true, created: result.created, orderId: result.order.id, totalAmount: result.order.totalAmount };
      }),
    checkout: protectedProcedure
      .input(z.object({
        attemptKey: z.string().trim().min(16).max(80),
        deliveryAddress: z.string().trim().min(5).max(500),
        phone: z.string().trim().min(7).max(30),
        payments: z.array(z.object({ sellerId: z.number().int().positive(), method: z.enum(PAYMENT_METHODS), expectedSubtotal: z.number().int().nonnegative().optional() })).min(1).max(50),
        notes: z.string().trim().max(500).optional(),
        cashTendered: z.array(z.object({ sellerId: z.number().int().positive(), amount: z.number().int().positive() })).max(50).optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        if (ctx.user.role !== "buyer") throw new Error("Necesitas una cuenta de comprador para hacer pedidos");
        return checkoutCart({
          buyerId: ctx.user.id,
          attemptKey: input.attemptKey,
          deliveryAddress: input.deliveryAddress,
          phone: input.phone,
          payments: input.payments,
          notes: input.notes,
          cashTendered: Object.fromEntries((input.cashTendered ?? []).map(entry => [entry.sellerId, entry.amount])),
        });
      }),
    registerPayment: protectedProcedure
      .input(z.object({
        orderId: z.number().int().positive(),
        method: z.enum(PAYMENT_METHODS),
        reference: z.string().trim().max(120).optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        if (ctx.user.role !== "seller" && ctx.user.role !== "admin") throw new Error("Unauthorized");
        const result = await registerOrderPayment({ orderId: input.orderId, actorId: ctx.user.id, actorRole: ctx.user.role, method: input.method, reference: input.reference });
        return { success: true, changed: result.changed };
      }),
    updateStatus: protectedProcedure
      .input(z.object({
        orderId: z.number(),
        status: z.enum(ORDER_STATUSES),
        note: z.string().trim().max(500).optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const order = await getOrderById(input.orderId);
        if (!order) throw new Error("Order not found");
        if (ctx.user.role === "buyer") {
          if (order.buyerId !== ctx.user.id || input.status !== "cancelled" || order.status !== "pending") {
            throw new Error("Los compradores solo pueden cancelar sus órdenes pendientes");
          }
        } else if (ctx.user.role === "seller") {
          if (order.sellerId !== ctx.user.id) throw new Error("Unauthorized");
        } else if (ctx.user.role !== "admin") {
          throw new Error("Unauthorized");
        }
        if (input.status === "shipped" && !(await hasActiveDeliveryAssignment(input.orderId))) {
          throw new Error("Asigna un repartidor o una transportadora antes de marcar la orden en camino");
        }
        const updated = await transitionOrderStatus({ orderId: input.orderId, nextStatus: input.status, actorId: ctx.user.id, note: input.note });
        return { success: true, order: updated };
      }),
  }),
});

export type AppRouter = typeof appRouter;
