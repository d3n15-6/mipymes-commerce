import { eq, and, gte, inArray, or, sql, getTableColumns, asc, desc, type AnyColumn } from "drizzle-orm";
import { likeValue, pageWindow, type Paged } from "./pagination";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, buyerProfiles, InsertBuyerProfile, sellerProfiles, InsertSellerProfile, analyticsEvents, adminActions, products, InsertProduct, categories, InsertCategory, catalogProducts, InsertCatalogProduct, productDiscounts, sellerCustomers, InsertSellerCustomer, productReviews, InsertProductReview, wishlists, InsertWishlist, storeFollows, cartItems, InsertCartItem, paymentGatewayConfigs, InsertPaymentGatewayConfig, orders, InsertOrder, orderItems, InsertOrderItem, orderStatusHistory, inventoryMovements, inventoryReservations, notifications, InsertNotification, sellerStoreSettings, SellerStoreSettings, adminModulePermissions, storeAdminPermissions, deliveryDrivers, InsertDeliveryDriver, shippingCarriers, InsertShippingCarrier, deliveryAssignments } from "../drizzle/schema";
import { ENV } from './_core/env';
import { decryptSecret, encryptSecret, isEncryptedSecret } from "./_core/secrets";
import { discountedPrice, type DiscountType } from "../shared/discounts";
import { DEFAULT_PAYMENT_METHODS, PAYMENT_METHODS, parsePaymentMethods } from "../shared/payments";

let _db: ReturnType<typeof drizzle> | null = null;

export const ADMIN_MODULES = ["dashboard", "moderation", "analytics", "administrators", "exports"] as const;
export type AdminModule = (typeof ADMIN_MODULES)[number];
export type AdminPermissionCapability = "canView" | "canManage" | "canExport";

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
      if (user.role === "admin" && user.adminLevel === undefined) {
        values.adminLevel = "superadmin";
        updateSet.adminLevel = "superadmin";
      }
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
      values.adminLevel = "superadmin";
      updateSet.adminLevel = "superadmin";
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

export async function setUserRole(userId: number, role: "user" | "buyer" | "seller" | "driver") {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(users).set({ role }).where(eq(users.id, userId));
}

export async function getBuyerProfile(userId: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(buyerProfiles).where(eq(buyerProfiles.userId, userId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getSellerProfile(userId: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(sellerProfiles).where(eq(sellerProfiles.userId, userId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function createBuyerProfile(userId: number, data: Omit<InsertBuyerProfile, 'userId'>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.insert(buyerProfiles).values({ ...data, userId });
}

export async function createSellerProfile(userId: number, data: Omit<InsertSellerProfile, 'userId'>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.insert(sellerProfiles).values({ ...data, userId });
}

export async function updateBuyerProfile(userId: number, data: Partial<Omit<InsertBuyerProfile, 'userId'>>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(buyerProfiles).set(data).where(eq(buyerProfiles.userId, userId));
}

export async function updateSellerProfile(userId: number, data: Partial<Omit<InsertSellerProfile, 'userId'>>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(sellerProfiles).set(data).where(eq(sellerProfiles.userId, userId));
}

// Product queries
export async function getCategories() {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(categories).where(sql`${categories.sellerId} IS NULL`);
}

export async function getGlobalCategoriesForAdmin() {
  const db = await getDb();
  if (!db) return [];
  return await db.select({
    id: categories.id,
    name: categories.name,
    description: categories.description,
    icon: categories.icon,
    createdAt: categories.createdAt,
    productCount: sql<number>`COUNT(${products.id})`,
  }).from(categories)
    .leftJoin(products, eq(products.categoryId, categories.id))
    .where(sql`${categories.sellerId} IS NULL`)
    .groupBy(categories.id, categories.name, categories.description, categories.icon, categories.createdAt)
    .orderBy(categories.name);
}

export async function createGlobalCategory(data: Pick<InsertCategory, "name" | "description" | "icon">) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const name = data.name.trim();
  const existing = await db.select({ id: categories.id }).from(categories)
    .where(and(sql`${categories.sellerId} IS NULL`, sql`LOWER(${categories.name}) = LOWER(${name})`)).limit(1);
  if (existing.length > 0) throw new Error("Ya existe una categoría global con ese nombre");
  const result = await db.insert(categories).values({ sellerId: null, name, description: data.description?.trim() || null, icon: data.icon?.trim() || null });
  return { id: result[0].insertId, name };
}

export async function updateGlobalCategory(categoryId: number, data: Pick<InsertCategory, "name" | "description" | "icon">) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const name = data.name.trim();
  const [category] = await db.select({ id: categories.id }).from(categories)
    .where(and(eq(categories.id, categoryId), sql`${categories.sellerId} IS NULL`)).limit(1);
  if (!category) throw new Error("Categoría global no encontrada");
  const duplicate = await db.select({ id: categories.id }).from(categories)
    .where(and(sql`${categories.sellerId} IS NULL`, sql`${categories.id} <> ${categoryId}`, sql`LOWER(${categories.name}) = LOWER(${name})`)).limit(1);
  if (duplicate.length > 0) throw new Error("Ya existe una categoría global con ese nombre");
  await db.update(categories).set({ name, description: data.description?.trim() || null, icon: data.icon?.trim() || null }).where(eq(categories.id, categoryId));
  return { success: true };
}

export async function deleteGlobalCategory(categoryId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const [usage, catalogUsage] = await Promise.all([
    db.select({ count: sql<number>`COUNT(*)` }).from(products).where(eq(products.categoryId, categoryId)),
    db.select({ count: sql<number>`COUNT(*)` }).from(catalogProducts).where(eq(catalogProducts.categoryId, categoryId)),
  ]);
  if (Number(usage[0]?.count || 0) + Number(catalogUsage[0]?.count || 0) > 0) throw new Error("No puedes eliminar una categoría que tiene productos asociados");
  const result = await db.delete(categories).where(and(eq(categories.id, categoryId), sql`${categories.sellerId} IS NULL`));
  if (!result[0].affectedRows) throw new Error("Categoría global no encontrada");
  return { success: true };
}

export type GlobalCatalogProductInput = Omit<Pick<InsertCatalogProduct, "categoryId" | "sku" | "name" | "description" | "unit" | "imageUrl" | "isActive">, "isActive"> & { isActive: boolean };
export type GlobalCatalogImportItem = { rowNumber: number; name: string; sku?: string; description?: string; unit?: string; category?: string; imageUrl?: string; isActive?: boolean };

export async function getGlobalCatalogProducts() {
  const db = await getDb();
  if (!db) return [];
  return db.select({
    id: catalogProducts.id, categoryId: catalogProducts.categoryId, categoryName: categories.name,
    sku: catalogProducts.sku, name: catalogProducts.name, description: catalogProducts.description,
    unit: catalogProducts.unit, imageUrl: catalogProducts.imageUrl, isActive: catalogProducts.isActive,
    createdAt: catalogProducts.createdAt, updatedAt: catalogProducts.updatedAt,
  }).from(catalogProducts)
    .leftJoin(categories, eq(categories.id, catalogProducts.categoryId))
    .orderBy(catalogProducts.name);
}

async function assertGlobalCatalogCategory(categoryId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const [category] = await db.select({ id: categories.id }).from(categories)
    .where(and(eq(categories.id, categoryId), sql`${categories.sellerId} IS NULL`)).limit(1);
  if (!category) throw new Error("Selecciona una categoría global válida");
}

async function assertCatalogIdentityAvailable(name: string, sku: string | null | undefined, exceptId?: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const identity = sku?.trim() || name.trim();
  const identityColumn = sku?.trim() ? catalogProducts.sku : catalogProducts.name;
  const conditions = [sql`LOWER(${identityColumn}) = LOWER(${identity})`];
  if (exceptId !== undefined) conditions.push(sql`${catalogProducts.id} <> ${exceptId}`);
  const [duplicate] = await db.select({ id: catalogProducts.id }).from(catalogProducts).where(and(...conditions)).limit(1);
  if (duplicate) throw new Error(sku?.trim() ? "Ya existe un producto de catálogo con ese SKU" : "Ya existe un producto de catálogo con ese nombre");
}

export async function createGlobalCatalogProduct(data: GlobalCatalogProductInput, actorId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await assertGlobalCatalogCategory(data.categoryId);
  await assertCatalogIdentityAvailable(data.name, data.sku);
  const result = await db.insert(catalogProducts).values({
    ...data, sku: data.sku?.trim() || null, name: data.name.trim(), isActive: data.isActive ? 1 : 0,
    description: data.description?.trim() || null, unit: data.unit?.trim() || "unidad",
    imageUrl: data.imageUrl?.trim() || null, createdBy: actorId,
  });
  const id = Number(result[0].insertId);
  await db.insert(adminActions).values({ actorId, action: "catalog_product_create", targetType: "catalog_product", targetId: id, reason: `Producto de catálogo creado: ${data.name.trim()}` });
  return { id };
}

export async function updateGlobalCatalogProduct(id: number, data: GlobalCatalogProductInput, actorId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const [existing] = await db.select({ id: catalogProducts.id }).from(catalogProducts).where(eq(catalogProducts.id, id)).limit(1);
  if (!existing) throw new Error("Producto de catálogo no encontrado");
  await assertGlobalCatalogCategory(data.categoryId);
  await assertCatalogIdentityAvailable(data.name, data.sku, id);
  await db.update(catalogProducts).set({
    ...data, sku: data.sku?.trim() || null, name: data.name.trim(), isActive: data.isActive ? 1 : 0,
    description: data.description?.trim() || null, unit: data.unit?.trim() || "unidad",
    imageUrl: data.imageUrl?.trim() || null,
  }).where(eq(catalogProducts.id, id));
  await db.insert(adminActions).values({ actorId, action: "catalog_product_update", targetType: "catalog_product", targetId: id, reason: `Producto de catálogo actualizado: ${data.name.trim()}` });
  return { success: true };
}

export async function setGlobalCatalogProductActive(id: number, isActive: boolean, actorId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const [existing] = await db.select({ id: catalogProducts.id, name: catalogProducts.name }).from(catalogProducts).where(eq(catalogProducts.id, id)).limit(1);
  if (!existing) throw new Error("Producto de catálogo no encontrado");
  await db.update(catalogProducts).set({ isActive: isActive ? 1 : 0 }).where(eq(catalogProducts.id, id));
  await db.insert(adminActions).values({ actorId, action: isActive ? "catalog_product_activate" : "catalog_product_archive", targetType: "catalog_product", targetId: id, reason: `${isActive ? "Activado" : "Archivado"}: ${existing.name}` });
  return { success: true };
}

export async function importGlobalCatalogProducts(actorId: number, items: GlobalCatalogImportItem[]) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const [categoryRows, existingRows] = await Promise.all([
    db.select({ id: categories.id, name: categories.name }).from(categories).where(sql`${categories.sellerId} IS NULL`),
    db.select().from(catalogProducts),
  ]);
  const categoryByName = new Map(categoryRows.map(category => [category.name.trim().toLowerCase(), category.id]));
  const knownProducts = [...existingRows];
  const errors: Array<{ rowNumber: number; message: string }> = [];
  let created = 0;
  let updated = 0;

  await db.transaction(async tx => {
    for (const item of items) {
      const name = item.name.trim();
      if (!name) { errors.push({ rowNumber: item.rowNumber, message: "El nombre es obligatorio" }); continue; }
      const sku = item.sku?.trim() || undefined;
      const existing = sku
        ? knownProducts.find(product => product.sku?.trim().toLowerCase() === sku.toLowerCase())
        : knownProducts.find(product => product.name.trim().toLowerCase() === name.toLowerCase());
      const categoryName = item.category?.trim();
      const categoryId = categoryName ? categoryByName.get(categoryName.toLowerCase()) : existing?.categoryId;
      if (!categoryId) { errors.push({ rowNumber: item.rowNumber, message: categoryName ? `No existe la categoría global "${categoryName}"` : "La categoría es obligatoria para crear un producto" }); continue; }
      if (categoryName && !categoryByName.has(categoryName.toLowerCase())) { errors.push({ rowNumber: item.rowNumber, message: `No existe la categoría global "${categoryName}"` }); continue; }
      const imageUrl = item.imageUrl?.trim() || undefined;
      if (imageUrl && !/^https?:\/\//i.test(imageUrl)) { errors.push({ rowNumber: item.rowNumber, message: "La imagen debe usar una URL http o https" }); continue; }
      const values = {
        categoryId, sku: sku ?? existing?.sku ?? null, name,
        description: item.description?.trim() || existing?.description || null,
        unit: item.unit?.trim() || existing?.unit || "unidad",
        imageUrl: imageUrl ?? existing?.imageUrl ?? null,
        isActive: item.isActive === undefined ? existing?.isActive ?? 1 : item.isActive ? 1 : 0,
      };
      if (existing) {
        await tx.update(catalogProducts).set(values).where(eq(catalogProducts.id, existing.id));
        await tx.insert(adminActions).values({ actorId, action: "catalog_product_import_update", targetType: "catalog_product", targetId: existing.id, reason: `Actualizado por importación CSV: fila ${item.rowNumber}` });
        Object.assign(existing, values);
        updated++;
      } else {
        const result = await tx.insert(catalogProducts).values({ ...values, createdBy: actorId });
        const id = Number(result[0].insertId);
        await tx.insert(adminActions).values({ actorId, action: "catalog_product_import_create", targetType: "catalog_product", targetId: id, reason: `Creado por importación CSV: fila ${item.rowNumber}` });
        knownProducts.push({ ...values, id, createdBy: actorId, createdAt: new Date(), updatedAt: new Date() });
        created++;
      }
    }
  });

  return { created, updated, errors };
}

/** Una tienda solo puede usar las categorías generales o las suyas. */
export async function assertCategoryAvailable(categoryId: number, sellerId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const [category] = await db.select({ sellerId: categories.sellerId }).from(categories).where(eq(categories.id, categoryId)).limit(1);
  if (!category || (category.sellerId !== null && category.sellerId !== sellerId)) throw new Error("Categoría no disponible para tu tienda");
}

export async function getCategoriesForSeller(sellerId: number) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(categories).where(or(sql`${categories.sellerId} IS NULL`, eq(categories.sellerId, sellerId)));
}

export async function createSellerCategory(sellerId: number, data: Pick<InsertCategory, "name" | "description" | "icon">) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const name = data.name.trim();
  const existing = await db.select({ id: categories.id }).from(categories)
    .where(and(eq(categories.sellerId, sellerId), sql`LOWER(${categories.name}) = LOWER(${name})`)).limit(1);
  if (existing.length > 0) throw new Error("Ya tienes una categoría con ese nombre");
  const result = await db.insert(categories).values({ sellerId, name, description: data.description?.trim() || null, icon: data.icon?.trim() || null });
  return { id: result[0].insertId, name };
}

export async function updateSellerCategory(sellerId: number, categoryId: number, data: Pick<InsertCategory, "name" | "description" | "icon">) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const name = data.name.trim();
  const [category] = await db.select({ id: categories.id }).from(categories)
    .where(and(eq(categories.id, categoryId), eq(categories.sellerId, sellerId))).limit(1);
  if (!category) throw new Error("La categoría no existe o no pertenece a tu tienda");
  const duplicate = await db.select({ id: categories.id }).from(categories)
    .where(and(eq(categories.sellerId, sellerId), sql`${categories.id} <> ${categoryId}`, sql`LOWER(${categories.name}) = LOWER(${name})`)).limit(1);
  if (duplicate.length > 0) throw new Error("Ya tienes una categoría con ese nombre");
  await db.update(categories).set({ name, description: data.description?.trim() || null, icon: data.icon?.trim() || null })
    .where(and(eq(categories.id, categoryId), eq(categories.sellerId, sellerId)));
  return { success: true };
}

export type SellerCustomerInput = Pick<InsertSellerCustomer, "name" | "email" | "phone" | "address" | "city" | "notes">;

export async function getSellerCustomers(sellerId: number) {
  const db = await getDb();
  if (!db) return [];
  const [orderedCustomers, manualCustomers] = await Promise.all([
    db.select({
      buyerId: orders.buyerId,
      name: users.name,
      email: users.email,
      phone: buyerProfiles.phone,
      address: buyerProfiles.address,
      city: buyerProfiles.city,
      totalOrders: sql<number>`COUNT(${orders.id})`,
      totalSpent: sql<number>`COALESCE(SUM(${orders.totalAmount}), 0)`,
      lastOrderAt: sql<Date>`MAX(${orders.createdAt})`,
    }).from(orders)
      .leftJoin(users, eq(users.id, orders.buyerId))
      .leftJoin(buyerProfiles, eq(buyerProfiles.userId, orders.buyerId))
      .where(eq(orders.sellerId, sellerId))
      .groupBy(orders.buyerId, users.name, users.email, buyerProfiles.phone, buyerProfiles.address, buyerProfiles.city),
    db.select().from(sellerCustomers).where(eq(sellerCustomers.sellerId, sellerId)),
  ]);

  return [
    ...orderedCustomers.map(customer => ({
      id: `buyer-${customer.buyerId}`,
      buyerId: customer.buyerId,
      name: customer.name || customer.email || `Cliente #${customer.buyerId}`,
      email: customer.email,
      phone: customer.phone,
      address: customer.address,
      city: customer.city,
      notes: null,
      source: "order",
      totalOrders: Number(customer.totalOrders || 0),
      totalSpent: Number(customer.totalSpent || 0),
      lastOrderAt: customer.lastOrderAt,
    })),
    ...manualCustomers.map(customer => ({
      id: `manual-${customer.id}`,
      buyerId: customer.buyerId,
      name: customer.name,
      email: customer.email,
      phone: customer.phone,
      address: customer.address,
      city: customer.city,
      notes: customer.notes,
      source: customer.source,
      totalOrders: 0,
      totalSpent: 0,
      lastOrderAt: null,
    })),
  ];
}

export async function createSellerCustomer(sellerId: number, data: SellerCustomerInput, source = "manual") {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(sellerCustomers).values({ sellerId, ...data, source });
  return { id: result[0].insertId };
}

export async function importSellerCustomers(sellerId: number, rows: SellerCustomerInput[]) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  if (rows.length === 0) return { imported: 0 };
  await db.insert(sellerCustomers).values(rows.map(row => ({ ...row, sellerId, source: "import" })));
  return { imported: rows.length };
}

export async function getProductsBySeller(sellerId: number) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(products).where(and(eq(products.sellerId, sellerId), eq(products.isActive, 1)));
}

export async function getAllProductsBySeller(sellerId: number) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(products).where(eq(products.sellerId, sellerId));
}

/** Productos activos de una tienda con el nombre de su categoría, para mostrar filtros legibles. */
async function getStoreProductsWithCategory(sellerId: number) {
  const db = await getDb();
  if (!db) return [];
  return await db.select({ ...getTableColumns(products), categoryName: categories.name })
    .from(products)
    .leftJoin(categories, eq(categories.id, products.categoryId))
    .where(and(eq(products.sellerId, sellerId), eq(products.isActive, 1)));
}

export async function getPublicSellerStore(sellerId: number) {
  const [profile, baseProducts] = await Promise.all([
    getSellerProfile(sellerId),
    getStoreProductsWithCategory(sellerId),
  ]);

  if (!profile || profile.isBlocked === 1) return undefined;
  const sellerProducts = await withDiscounts(baseProducts, product => product.id);

  return {
    profile: {
      id: profile.userId,
      businessName: profile.businessName,
      businessDescription: profile.businessDescription,
      businessCategory: profile.businessCategory,
      phone: profile.phone,
      email: profile.email,
      city: profile.city,
      country: profile.country,
      logoUrl: profile.logoUrl,
      bannerUrl: profile.bannerUrl,
      website: profile.website,
      rating: profile.rating,
      totalReviews: profile.totalReviews,
      isVerified: profile.isVerified,
    },
    products: sellerProducts,
  };
}

export async function getPublicSellers() {
  const db = await getDb();
  if (!db) return [];
  const profiles = (await db.select().from(sellerProfiles)).filter(profile => profile.isBlocked !== 1);
  return await Promise.all(profiles.map(async profile => {
    const sellerProducts = await getProductsBySeller(profile.userId);
    return {
      id: profile.userId,
      name: profile.businessName,
      category: profile.businessCategory || "General",
      city: profile.city || "Paraguay",
      rating: profile.rating ? profile.rating / 10 : 0,
      reviews: profile.totalReviews || 0,
      verified: profile.isVerified === 1,
      description: profile.businessDescription || "Tienda MiPyME local",
      logoUrl: profile.logoUrl,
      productCount: sellerProducts.length,
      phone: profile.phone,
      email: profile.email,
      website: profile.website,
    };
  }));
}

export async function isStoreFollowed(buyerId: number, sellerId: number) {
  const db = await getDb();
  if (!db) return false;
  const result = await db.select({ id: storeFollows.id }).from(storeFollows)
    .where(and(eq(storeFollows.buyerId, buyerId), eq(storeFollows.sellerId, sellerId))).limit(1);
  return result.length > 0;
}

export async function followStore(buyerId: number, sellerId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  if (!(await isStoreFollowed(buyerId, sellerId))) {
    await db.insert(storeFollows).values({ buyerId, sellerId });
  }
}

export async function unfollowStore(buyerId: number, sellerId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(storeFollows).where(and(eq(storeFollows.buyerId, buyerId), eq(storeFollows.sellerId, sellerId)));
}

export async function getProductsByCategory(categoryId: number) {
  const db = await getDb();
  if (!db) return [];
  const rows = await db.select().from(products).where(and(eq(products.categoryId, categoryId), eq(products.isActive, 1)));
  return withDiscounts(rows, row => row.id);
}

export async function createNotification(data: Omit<InsertNotification, "id" | "createdAt" | "readAt">) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.insert(notifications).values(data);
}

export async function getNotifications(recipientId: number, limit = 30) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(notifications)
    .where(eq(notifications.recipientId, recipientId))
    .orderBy(sql`${notifications.createdAt} DESC`)
    .limit(limit);
}

export async function getUnreadNotificationCount(recipientId: number) {
  const db = await getDb();
  if (!db) return 0;
  const result = await db.select({ count: sql<number>`COUNT(*)` }).from(notifications)
    .where(and(eq(notifications.recipientId, recipientId), sql`${notifications.readAt} IS NULL`));
  return Number(result[0]?.count ?? 0);
}

export async function markNotificationRead(notificationId: number, recipientId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(notifications).set({ readAt: new Date() })
    .where(and(eq(notifications.id, notificationId), eq(notifications.recipientId, recipientId)));
}

export async function markAllNotificationsRead(recipientId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(notifications).set({ readAt: new Date() })
    .where(and(eq(notifications.recipientId, recipientId), sql`${notifications.readAt} IS NULL`));
}

export async function getProductById(productId: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(products).where(eq(products.id, productId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function createProduct(data: InsertProduct) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(products).values(data);
  return result;
}

export async function updateProduct(productId: number, data: Partial<InsertProduct>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(products).set(data).where(eq(products.id, productId));
}

export type BulkProductInput = {
  rowNumber: number;
  name: string;
  sku?: string;
  description?: string;
  price?: number;
  stock?: number;
  category?: string;
  imageUrl?: string;
  isActive?: boolean;
};

export async function bulkImportProducts(sellerId: number, items: BulkProductInput[]) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const [sellerProducts, categoryRows] = await Promise.all([
    db.select().from(products).where(eq(products.sellerId, sellerId)),
    db.select().from(categories).where(or(sql`${categories.sellerId} IS NULL`, eq(categories.sellerId, sellerId))),
  ]);
  const categoryByName = new Map(categoryRows.map(category => [category.name.trim().toLowerCase(), category.id]));
  const categoryById = new Map(categoryRows.map(category => [String(category.id), category.id]));
  const errors: Array<{ rowNumber: number; message: string }> = [];
  let created = 0;
  let updated = 0;
  await db.transaction(async tx => {
    for (const item of items) {
      const name = item.name.trim();
      if (!name) { errors.push({ rowNumber: item.rowNumber, message: "El nombre es obligatorio" }); continue; }
      if (item.price !== undefined && (!Number.isFinite(item.price) || item.price < 0)) { errors.push({ rowNumber: item.rowNumber, message: "Precio inválido" }); continue; }
      if (item.stock !== undefined && (!Number.isInteger(item.stock) || item.stock < 0)) { errors.push({ rowNumber: item.rowNumber, message: "Stock inválido" }); continue; }
      if (item.imageUrl && !/^https?:\/\//i.test(item.imageUrl)) { errors.push({ rowNumber: item.rowNumber, message: "imageUrl debe iniciar con http:// o https://" }); continue; }
      const normalizedSku = item.sku?.trim() || undefined;
      const existing = sellerProducts.find(product => normalizedSku ? product.sku?.trim() === normalizedSku : product.name.trim().toLowerCase() === name.toLowerCase());
      const categoryValue = item.category?.trim();
      const categoryId = categoryValue ? categoryById.get(categoryValue) ?? categoryByName.get(categoryValue.toLowerCase()) : undefined;
      if (categoryValue && !categoryId) { errors.push({ rowNumber: item.rowNumber, message: `Categoría no encontrada: ${categoryValue}` }); continue; }
      if (!existing && (item.price === undefined || categoryId === undefined)) { errors.push({ rowNumber: item.rowNumber, message: "Para crear un producto se requieren precio y categoría" }); continue; }
      const values: Record<string, unknown> = {};
      if (normalizedSku) values.sku = normalizedSku;
      if (item.description?.trim()) values.description = item.description.trim();
      if (item.price !== undefined) values.price = item.price;
      if (item.stock !== undefined) values.stock = item.stock;
      if (categoryId !== undefined) values.categoryId = categoryId;
      if (item.imageUrl?.trim()) values.imageUrl = item.imageUrl.trim();
      if (item.isActive !== undefined) values.isActive = item.isActive ? 1 : 0;
      if (existing) {
        if (Object.keys(values).length === 0) { errors.push({ rowNumber: item.rowNumber, message: "No hay campos para actualizar" }); continue; }
        await tx.update(products).set(values).where(and(eq(products.id, existing.id), eq(products.sellerId, sellerId)));
        Object.assign(existing, values);
        updated++;
      } else {
        await tx.insert(products).values({ sellerId, name, categoryId: categoryId!, price: item.price!, stock: item.stock ?? 0, sku: normalizedSku, description: item.description?.trim() || null, imageUrl: item.imageUrl?.trim() || null, isActive: item.isActive === false ? 0 : 1 });
        created++;
      }
    }
  });
  return { created, updated, errors };
}

export async function softDeleteProduct(productId: number, sellerId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.update(products).set({ isActive: 0 }).where(and(eq(products.id, productId), eq(products.sellerId, sellerId)));
  if (result[0].affectedRows !== 1) throw new Error("Producto no encontrado o no pertenece a tu tienda");
}

export async function getSellerInventory(sellerId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select({
    id: products.id, name: products.name, sku: products.sku, stock: products.stock,
    lowStockThreshold: products.lowStockThreshold, isActive: products.isActive,
    reserved: sql<number>`coalesce((select sum(ir.quantity) from inventoryReservations ir where ir.productId = ${sql.raw("products.id")} and ir.status = 'active'), 0)`.mapWith(Number),
  }).from(products).where(eq(products.sellerId, sellerId)).orderBy(sql`${products.stock} asc, ${products.name} asc`);
}

export async function adjustProductStock(input: { sellerId: number; productId: number; quantity: number; reason: string; operationKey: string }) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  if (!Number.isInteger(input.quantity) || input.quantity === 0) throw new Error("La cantidad debe ser un entero distinto de cero");
  if (!input.reason.trim()) throw new Error("El motivo del ajuste es obligatorio");
  const operationKey = `seller:${input.sellerId}:${input.operationKey}`.slice(0, 160);
  return db.transaction(async tx => {
    const rows = await tx.select({ id: products.id, stock: products.stock }).from(products).where(and(eq(products.id, input.productId), eq(products.sellerId, input.sellerId))).limit(1).for("update");
    if (!rows[0]) throw new Error("Producto no encontrado en tu tienda");
    const existing = await tx.select({ id: inventoryMovements.id }).from(inventoryMovements).where(eq(inventoryMovements.operationKey, operationKey)).limit(1);
    if (existing[0]) return { changed: false, stock: Number(rows[0].stock ?? 0) };
    const nextStock = Number(rows[0].stock ?? 0) + input.quantity;
    if (nextStock < 0) throw new Error("El ajuste no puede dejar el stock por debajo de cero");
    await tx.update(products).set({ stock: nextStock }).where(eq(products.id, input.productId));
    await tx.insert(inventoryMovements).values({ productId: input.productId, movementType: input.quantity > 0 ? "manual_restock" : "manual_adjustment", quantity: input.quantity, operationKey, reason: input.reason.trim() });
    return { changed: true, stock: nextStock };
  });
}

export async function getSellerInventoryReservations(sellerId: number) {
  const db = await getDb();
  if (!db) return [];
  const result = await db.execute(sql`SELECT ir.id, ir.orderId, ir.productId, p.name AS productName, ir.quantity, ir.status, ir.createdAt, ir.releasedAt FROM inventoryReservations ir INNER JOIN products p ON p.id = ir.productId WHERE p.sellerId = ${sellerId} ORDER BY ir.createdAt DESC LIMIT 100`);
  return sqlRows(result);
}

// Cart queries
export async function getCartItems(buyerId: number) {
  const db = await getDb();
  if (!db) return [];
  const rows = await db.select({
    id: cartItems.id,
    productId: products.id,
    quantity: sql<number>`coalesce(${cartItems.quantity}, 1)`.mapWith(Number),
    name: products.name,
    description: products.description,
    price: products.price,
    stock: products.stock,
    imageUrl: products.imageUrl,
    sellerId: products.sellerId,
  }).from(cartItems).innerJoin(products, eq(cartItems.productId, products.id)).where(eq(cartItems.buyerId, buyerId));
  return withDiscounts(rows, row => row.productId);
}

export async function addToCart(buyerId: number, productId: number, quantity: number = 1) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.transaction(async (tx) => {
    // El bloqueo del producto serializa las altas simultáneas y evita filas duplicadas.
    const [product] = await tx.select({ isActive: products.isActive, stock: products.stock }).from(products).where(eq(products.id, productId)).for("update");
    if (!product || product.isActive !== 1) throw new Error("Producto no disponible");
    const [existing] = await tx.select({ id: cartItems.id, quantity: cartItems.quantity }).from(cartItems)
      .where(and(eq(cartItems.buyerId, buyerId), eq(cartItems.productId, productId))).limit(1).for("update");
    if ((existing?.quantity ?? 0) + quantity > (product.stock ?? 0)) throw new Error("No hay stock suficiente");
    if (existing) {
      await tx.update(cartItems).set({ quantity: sql`${cartItems.quantity} + ${quantity}` }).where(eq(cartItems.id, existing.id));
    } else {
      await tx.insert(cartItems).values({ buyerId, productId, quantity });
    }
  });
}

export async function updateCartItem(cartItemId: number, quantity: number, buyerId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const [item] = await db.select({ stock: products.stock }).from(cartItems).innerJoin(products, eq(cartItems.productId, products.id))
    .where(and(eq(cartItems.id, cartItemId), eq(cartItems.buyerId, buyerId)));
  if (item && quantity > (item.stock ?? 0)) throw new Error("No hay stock suficiente");
  const result = await db.update(cartItems).set({ quantity }).where(and(eq(cartItems.id, cartItemId), eq(cartItems.buyerId, buyerId)));
  if (result[0].affectedRows !== 1) throw new Error("Producto no encontrado en tu carrito");
}

export async function getSellerStoreSettings(sellerId: number): Promise<SellerStoreSettings | null> {
  const db = await getDb();
  if (!db) return null;
  const result = await db.select().from(sellerStoreSettings).where(eq(sellerStoreSettings.sellerId, sellerId)).limit(1);
  return result[0] ?? null;
}

export async function saveSellerStoreSettings(sellerId: number, data: Partial<Omit<SellerStoreSettings, "id" | "sellerId" | "createdAt" | "updatedAt">>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const existing = await getSellerStoreSettings(sellerId);
  if (existing) {
    await db.update(sellerStoreSettings).set(data).where(eq(sellerStoreSettings.sellerId, sellerId));
  } else {
    await db.insert(sellerStoreSettings).values({ sellerId, ...data });
  }
  return getSellerStoreSettings(sellerId);
}

export async function removeFromCart(cartItemId: number, buyerId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(cartItems).where(and(eq(cartItems.id, cartItemId), eq(cartItems.buyerId, buyerId)));
}

/** Productos visibles al público: activos y de tiendas no bloqueadas. */
export async function getPublicProducts(productId?: number) {
  const db = await getDb();
  if (!db) return [];
  const rows = await db.select({
    id: products.id, name: products.name, sku: products.sku, description: products.description, price: products.price,
    stock: products.stock, imageUrl: products.imageUrl, categoryId: products.categoryId,
    sellerId: products.sellerId, sellerName: sellerProfiles.businessName, categoryName: categories.name,
  }).from(products)
    .innerJoin(sellerProfiles, eq(sellerProfiles.userId, products.sellerId))
    .leftJoin(categories, eq(categories.id, products.categoryId))
    .where(and(eq(products.isActive, 1), eq(sellerProfiles.isBlocked, 0), productId ? eq(products.id, productId) : undefined))
    .orderBy(sql`${products.id} DESC`);
  return withDiscounts(rows, row => row.id);
}

// Wishlist queries
export async function getWishlistItems(buyerId: number) {
  const db = await getDb();
  if (!db) return [];
  const rows = await db.select({
    id: wishlists.id,
    productId: products.id,
    name: products.name,
    price: products.price,
    stock: products.stock,
    imageUrl: products.imageUrl,
    rating: products.rating,
    totalReviews: products.totalReviews,
    sellerName: sellerProfiles.businessName,
    createdAt: wishlists.createdAt,
  }).from(wishlists)
    .innerJoin(products, eq(products.id, wishlists.productId))
    .innerJoin(sellerProfiles, eq(sellerProfiles.userId, products.sellerId))
    .where(and(eq(wishlists.buyerId, buyerId), eq(products.isActive, 1)))
    .orderBy(sql`${wishlists.createdAt} DESC`);
  return withDiscounts(rows, row => row.productId);
}

export async function addToWishlist(buyerId: number, productId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const existing = await db.select({ id: wishlists.id }).from(wishlists)
    .where(and(eq(wishlists.buyerId, buyerId), eq(wishlists.productId, productId))).limit(1);
  if (existing.length > 0) return;
  await db.insert(wishlists).values({ buyerId, productId });
}

export async function removeFromWishlist(buyerId: number, productId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(wishlists).where(and(eq(wishlists.buyerId, buyerId), eq(wishlists.productId, productId)));
}

// TODO: add feature queries here as your schema grows.

// Payment Gateway Configuration queries
export async function getPaymentConfig(sellerId: number) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.select().from(paymentGatewayConfigs).where(eq(paymentGatewayConfigs.sellerId, sellerId)).limit(1);
  return result.length > 0 ? result[0] : null;
}

/** Lo único de la pasarela que puede salir al navegador: la clave privada nunca se devuelve. */
export async function getPaymentConfigView(sellerId: number) {
  const config = await getPaymentConfig(sellerId);
  if (!config) return null;
  return { gateway: config.gateway, publicKey: config.publicKey, hasPrivateKey: Boolean(config.privateKey), isActive: config.isActive, updatedAt: config.updatedAt };
}

/** Solo para uso interno del servidor (por ejemplo, al crear un cobro en la pasarela). */
export async function getGatewayPrivateKey(sellerId: number) {
  const config = await getPaymentConfig(sellerId);
  return config?.privateKey ? decryptSecret(config.privateKey) : null;
}

export async function createPaymentConfig(sellerId: number, config: Omit<InsertPaymentGatewayConfig, 'sellerId'>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.insert(paymentGatewayConfigs).values({ ...config, privateKey: encryptSecret(config.privateKey), sellerId } as InsertPaymentGatewayConfig);
}

export async function updatePaymentConfig(sellerId: number, config: Partial<Omit<InsertPaymentGatewayConfig, 'sellerId'>>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const { privateKey, ...rest } = config;
  // Una clave vacía significa "conservar la actual".
  const values = privateKey ? { ...rest, privateKey: encryptSecret(privateKey) } : rest;
  await db.update(paymentGatewayConfigs).set(values as any).where(eq(paymentGatewayConfigs.sellerId, sellerId));
}

/** Cifra las claves que quedaron guardadas en texto plano. Es seguro repetirla: solo toca las que aún no están cifradas. */
export async function encryptLegacyGatewayKeys() {
  const db = await getDb();
  if (!db) return 0;
  const rows = await db.select({ id: paymentGatewayConfigs.id, privateKey: paymentGatewayConfigs.privateKey }).from(paymentGatewayConfigs);
  let changed = 0;
  for (const row of rows) {
    if (!row.privateKey || isEncryptedSecret(row.privateKey)) continue;
    const result = await db.update(paymentGatewayConfigs).set({ privateKey: encryptSecret(row.privateKey) })
      .where(and(eq(paymentGatewayConfigs.id, row.id), eq(paymentGatewayConfigs.privateKey, row.privateKey)));
    changed += result[0].affectedRows;
  }
  return changed;
}

// Orders queries
export const ORDER_STATUSES = ["pending", "confirmed", "preparing", "shipped", "delivered", "completed", "cancelled", "refunded"] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const ORDER_STATUS_TRANSITIONS: Record<OrderStatus, readonly OrderStatus[]> = {
  pending: ["confirmed", "cancelled"],
  confirmed: ["preparing", "cancelled"],
  preparing: ["shipped", "cancelled"],
  shipped: ["delivered"],
  delivered: ["refunded"],
  completed: ["refunded"],
  cancelled: [],
  refunded: [],
};

/** Solo la transferencia se cobra por adelantado; efectivo y POS se cobran al entregar. */
export function assertPaymentAllowsPreparation(order: Pick<typeof orders.$inferSelect, "paymentMethod" | "paymentStatus">) {
  if (order.paymentMethod === "transferencia" && order.paymentStatus !== "paid") {
    throw new Error("Registra y confirma el pago antes de pasar el pedido a preparación");
  }
}

export async function createOrder(order: InsertOrder) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(orders).values(order);
  return result;
}

export async function getOrderById(orderId: number) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.select().from(orders).where(eq(orders.id, orderId)).limit(1);
  return result.length > 0 ? result[0] : null;
}

export async function getSellerOrderDetails(orderId: number, sellerId: number) {
  const db = await getDb();
  if (!db) return null;

  const orderRows = await db.select({
    order: orders,
    customerName: users.name,
    customerEmail: users.email,
  })
    .from(orders)
    .leftJoin(users, eq(users.id, orders.buyerId))
    .where(and(eq(orders.id, orderId), eq(orders.sellerId, sellerId)))
    .limit(1);

  const row = orderRows[0];
  if (!row) return null;

  const items = await db.select({
    id: orderItems.id,
    productId: orderItems.productId,
    quantity: orderItems.quantity,
    priceAtPurchase: orderItems.priceAtPurchase,
    productName: products.name,
    imageUrl: products.imageUrl,
  })
    .from(orderItems)
    .leftJoin(products, eq(products.id, orderItems.productId))
    .where(eq(orderItems.orderId, orderId));

  const history = await getOrderStatusHistory(orderId);

  return {
    order: row.order,
    customer: { name: row.customerName, email: row.customerEmail },
    items,
    history,
  };
}

export async function getBuyerOrderDetails(orderId: number, buyerId: number) {
  const db = await getDb();
  if (!db) return null;

  const orderRows = await db.select({
    order: orders,
    customerName: users.name,
    customerEmail: users.email,
  })
    .from(orders)
    .leftJoin(users, eq(users.id, orders.buyerId))
    .where(and(eq(orders.id, orderId), eq(orders.buyerId, buyerId)))
    .limit(1);

  const row = orderRows[0];
  if (!row) return null;

  const items = await db.select({
    id: orderItems.id,
    productId: orderItems.productId,
    quantity: orderItems.quantity,
    priceAtPurchase: orderItems.priceAtPurchase,
    productName: products.name,
    imageUrl: products.imageUrl,
  })
    .from(orderItems)
    .leftJoin(products, eq(products.id, orderItems.productId))
    .where(eq(orderItems.orderId, orderId));

  return {
    order: row.order,
    customer: { name: row.customerName, email: row.customerEmail },
    items,
    history: await getOrderStatusHistory(orderId),
  };
}

export async function getBuyerReviews(buyerId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select({
    id: productReviews.id,
    productId: productReviews.productId,
    rating: productReviews.rating,
    comment: productReviews.comment,
    createdAt: productReviews.createdAt,
    productName: products.name,
    imageUrl: products.imageUrl,
  })
    .from(productReviews)
    .leftJoin(products, eq(products.id, productReviews.productId))
    .where(eq(productReviews.buyerId, buyerId));
}

export async function getBuyerReviewCandidates(buyerId: number) {
  const db = await getDb();
  if (!db) return [];
  const purchased = await db.selectDistinct({
    productId: products.id,
    productName: products.name,
    imageUrl: products.imageUrl,
  })
    .from(orders)
    .innerJoin(orderItems, eq(orderItems.orderId, orders.id))
    .innerJoin(products, eq(products.id, orderItems.productId))
    .where(and(eq(orders.buyerId, buyerId), inArray(orders.status, ["delivered", "completed"])));
  const reviewed = await db.select({ productId: productReviews.productId })
    .from(productReviews)
    .where(eq(productReviews.buyerId, buyerId));
  const reviewedIds = new Set(reviewed.map(item => item.productId));
  return purchased.filter(item => !reviewedIds.has(item.productId));
}

export async function createBuyerProductReview(input: InsertProductReview) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const candidates = await getBuyerReviewCandidates(input.buyerId);
  if (!candidates.some(item => item.productId === input.productId)) {
    throw new Error("Solo puedes reseñar productos de pedidos entregados");
  }
  await db.insert(productReviews).values(input);
  return { success: true };
}

export async function getOrdersByBuyer(buyerId: number) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(orders).where(eq(orders.buyerId, buyerId));
}

export async function getOrdersBySeller(sellerId: number) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(orders).where(eq(orders.sellerId, sellerId));
}

export async function getDeliveryDriversBySeller(sellerId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(deliveryDrivers).where(and(eq(deliveryDrivers.sellerId, sellerId), eq(deliveryDrivers.isActive, 1)));
}

export async function createDeliveryDriver(sellerId: number, data: Omit<InsertDeliveryDriver, "id" | "sellerId" | "createdAt" | "updatedAt">) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const email = data.email?.trim().toLowerCase() || null;
  if (email) {
    const [duplicate] = await db.select({ id: deliveryDrivers.id }).from(deliveryDrivers)
      .where(and(eq(deliveryDrivers.sellerId, sellerId), eq(deliveryDrivers.email, email), eq(deliveryDrivers.isActive, 1))).limit(1);
    if (duplicate) throw new Error("Ya invitaste a un repartidor con ese correo");
  }
  const result = await db.insert(deliveryDrivers).values({ ...data, email, userId: null, sellerId });
  return result[0].insertId;
}

/** Invitaciones pendientes para el correo de la cuenta (la cuenta aún no está vinculada). */
export async function getDriverInvitations(email: string | null | undefined) {
  const db = await getDb();
  const clean = email?.trim().toLowerCase();
  if (!db || !clean) return [];
  return db.select({
    id: deliveryDrivers.id, name: deliveryDrivers.name, sellerId: deliveryDrivers.sellerId, storeName: sellerProfiles.businessName,
  }).from(deliveryDrivers)
    .innerJoin(sellerProfiles, eq(sellerProfiles.userId, deliveryDrivers.sellerId))
    .where(and(eq(deliveryDrivers.email, clean), sql`${deliveryDrivers.userId} IS NULL`, eq(deliveryDrivers.isActive, 1)));
}

/** El repartidor acepta: su cuenta queda vinculada y pasa a tener el rol de repartidor. */
export async function acceptDriverInvitation(input: { driverId: number; user: { id: number; email: string | null; role: string } }) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  if (input.user.role === "admin" || input.user.role === "seller") throw new Error("Una cuenta de administrador o de vendedor no puede ser repartidor. Usa otra cuenta.");
  const email = input.user.email?.trim().toLowerCase();
  if (!email) throw new Error("Tu cuenta no tiene un correo para validar la invitación");
  const result = await db.update(deliveryDrivers).set({ userId: input.user.id })
    .where(and(eq(deliveryDrivers.id, input.driverId), eq(deliveryDrivers.email, email), sql`${deliveryDrivers.userId} IS NULL`, eq(deliveryDrivers.isActive, 1)));
  if (result[0].affectedRows !== 1) throw new Error("La invitación ya no está disponible");
  await setUserRole(input.user.id, "driver");
  return { success: true };
}

/** La tienda desvincula o da de baja a un repartidor propio. */
export async function removeDeliveryDriver(sellerId: number, driverId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const [driver] = await db.select().from(deliveryDrivers).where(and(eq(deliveryDrivers.id, driverId), eq(deliveryDrivers.sellerId, sellerId))).limit(1);
  if (!driver) throw new Error("Repartidor no encontrado");
  const [open] = await db.select({ id: deliveryAssignments.id }).from(deliveryAssignments)
    .where(and(eq(deliveryAssignments.driverId, driverId), inArray(deliveryAssignments.status, ["notified", "accepted", "picked_up"]))).limit(1);
  if (open) throw new Error("Este repartidor tiene entregas en curso");
  await db.update(deliveryDrivers).set({ isActive: 0, isAvailable: 0 }).where(eq(deliveryDrivers.id, driverId));
  return { success: true };
}

/** ¿La cuenta sigue vinculada como repartidor de alguna tienda? */
export async function isLinkedDriver(userId: number) {
  const db = await getDb();
  if (!db) return false;
  const [row] = await db.select({ id: deliveryDrivers.id }).from(deliveryDrivers)
    .where(and(eq(deliveryDrivers.userId, userId), eq(deliveryDrivers.isActive, 1))).limit(1);
  return Boolean(row);
}

/** El repartidor cobra el pedido que tiene asignado (efectivo, POS o transferencia). */
export async function registerDriverCollection(input: { userId: number; assignmentId: number; method: string; reference?: string }) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const rows = await db.execute(sql`
    SELECT da.orderId, da.status AS assignmentStatus
    FROM deliveryAssignments da
    INNER JOIN deliveryDrivers dd ON dd.id = da.driverId
    WHERE da.id = ${input.assignmentId} AND dd.userId = ${input.userId} AND dd.isActive = 1
    LIMIT 1
  `);
  const assignment = sqlRows(rows)[0];
  if (!assignment) throw new Error("Entrega no encontrada para este repartidor");
  if (assignment.assignmentStatus === "notified") throw new Error("Acepta la entrega antes de cobrar");
  return registerOrderPayment({ orderId: Number(assignment.orderId), actorId: input.userId, actorRole: "driver", viaAssignment: true, method: input.method, reference: input.reference });
}

export async function getShippingCarriers() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(shippingCarriers).where(eq(shippingCarriers.isActive, 1));
}

export async function createShippingCarrier(data: Omit<InsertShippingCarrier, "id" | "createdAt" | "updatedAt">) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(shippingCarriers).values(data);
  return result[0].insertId;
}

export async function getDeliveryAssignmentsBySeller(sellerId: number) {
  const db = await getDb();
  if (!db) return [];
  const result = await db.execute(sql`
    SELECT da.*, o.totalAmount, o.status AS orderStatus, o.deliveryAddress, o.phone,
      dd.name AS driverName, dd.phone AS driverPhone, sc.name AS carrierName
    FROM deliveryAssignments da
    INNER JOIN orders o ON o.id = da.orderId
    LEFT JOIN deliveryDrivers dd ON dd.id = da.driverId
    LEFT JOIN shippingCarriers sc ON sc.id = da.carrierId
    WHERE da.sellerId = ${sellerId}
    ORDER BY da.createdAt DESC
  `);
  return sqlRows(result);
}

export async function getDeliveryAssignmentsByDriverUser(userId: number) {
  const db = await getDb();
  if (!db) return [];
  const result = await db.execute(sql`
    SELECT da.*, o.totalAmount, o.paymentMethod, o.paymentStatus, o.cashTendered, o.paidMethod, o.paymentReference,
      o.status AS orderStatus, o.deliveryAddress, o.phone,
      sp.businessName AS storeName, sc.name AS carrierName
    FROM deliveryAssignments da
    INNER JOIN deliveryDrivers dd ON dd.id = da.driverId
    INNER JOIN orders o ON o.id = da.orderId
    INNER JOIN sellerProfiles sp ON sp.userId = da.sellerId
    LEFT JOIN shippingCarriers sc ON sc.id = da.carrierId
    WHERE dd.userId = ${userId} AND dd.isActive = 1
    ORDER BY da.createdAt DESC
  `);
  return sqlRows(result);
}

export async function updateDriverAssignmentStatus(input: { userId: number; assignmentId: number; status: "accepted" | "picked_up" | "delivered"; note?: string }) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const rows = await db.execute(sql`
    SELECT da.id, da.orderId, da.status AS assignmentStatus, o.status AS orderStatus
    FROM deliveryAssignments da
    INNER JOIN deliveryDrivers dd ON dd.id = da.driverId
    INNER JOIN orders o ON o.id = da.orderId
    WHERE da.id = ${input.assignmentId} AND dd.userId = ${input.userId} AND dd.isActive = 1
    LIMIT 1
  `);
  const assignment = sqlRows(rows)[0];
  if (!assignment) throw new Error("Entrega no encontrada para este repartidor");
  const current = String(assignment.assignmentStatus);
  const allowed: Record<string, string[]> = { notified: ["accepted"], accepted: ["picked_up"], picked_up: ["delivered"] };
  if (!allowed[current]?.includes(input.status)) throw new Error(`Transición de entrega no permitida: ${current} → ${input.status}`);
  if (input.status === "delivered" && String(assignment.orderStatus) === "shipped") {
    await transitionOrderStatus({ orderId: Number(assignment.orderId), nextStatus: "delivered", actorId: input.userId, note: input.note ?? "Entrega confirmada por repartidor" });
  }
  const timestampColumn = input.status === "accepted" ? "acceptedAt" : input.status === "picked_up" ? "pickedUpAt" : "deliveredAt";
  await db.execute(sql`UPDATE deliveryAssignments SET status = ${input.status}, ${sql.raw(timestampColumn)} = NOW(), notes = ${input.note?.trim() || null} WHERE id = ${input.assignmentId}`);
  return { success: true, status: input.status };
}

export async function hasActiveDeliveryAssignment(orderId: number) {
  const db = await getDb();
  if (!db) return false;
  const rows = await db.select({ id: deliveryAssignments.id }).from(deliveryAssignments)
    .where(and(eq(deliveryAssignments.orderId, orderId), inArray(deliveryAssignments.status, ["notified", "accepted", "picked_up"]))).limit(1);
  return rows.length > 0;
}

export async function assignDelivery(input: {
  sellerId: number;
  orderId: number;
  deliveryType: "local_driver" | "carrier";
  driverId?: number;
  carrierId?: number;
  trackingCode?: string;
  notes?: string;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.transaction(async tx => {
    const orderRows = await tx.select().from(orders).where(and(eq(orders.id, input.orderId), eq(orders.sellerId, input.sellerId))).limit(1);
    let driverUserId: number | null = null;
    const order = orderRows[0];
    if (!order) throw new Error("Orden no encontrada o no pertenece a tu tienda");
    if (!("confirmed" === order.status || "preparing" === order.status)) throw new Error("El pago debe estar confirmado antes de avisar al delivery");
    if (input.deliveryType === "local_driver") {
      if (!input.driverId) throw new Error("Selecciona un repartidor");
      const drivers = await tx.select().from(deliveryDrivers).where(and(eq(deliveryDrivers.id, input.driverId), eq(deliveryDrivers.sellerId, input.sellerId), eq(deliveryDrivers.isActive, 1), eq(deliveryDrivers.isAvailable, 1))).limit(1);
      if (!drivers[0]) throw new Error("El repartidor no está disponible para esta tienda");
      driverUserId = drivers[0].userId;
    } else {
      if (!input.carrierId) throw new Error("Selecciona una transportadora");
      const carriers = await tx.select().from(shippingCarriers).where(and(eq(shippingCarriers.id, input.carrierId), eq(shippingCarriers.isActive, 1))).limit(1);
      if (!carriers[0]) throw new Error("La transportadora no está disponible");
    }
    const existing = await tx.select({ id: deliveryAssignments.id }).from(deliveryAssignments).where(eq(deliveryAssignments.orderId, input.orderId)).limit(1);
    const assignmentData = {
      sellerId: input.sellerId,
      deliveryType: input.deliveryType,
      driverId: input.deliveryType === "local_driver" ? input.driverId ?? null : null,
      carrierId: input.deliveryType === "carrier" ? input.carrierId ?? null : null,
      status: "notified",
      trackingCode: input.trackingCode?.trim() || null,
      notifiedAt: new Date(),
      notes: input.notes?.trim() || null,
    } as const;
    if (existing[0]) await tx.update(deliveryAssignments).set(assignmentData).where(eq(deliveryAssignments.orderId, input.orderId));
    else await tx.insert(deliveryAssignments).values({ orderId: input.orderId, ...assignmentData });
    // Un repartidor sin cuenta no puede recibir avisos en la app: se avisa a la tienda para que lo contacte.
    const toDriver = Boolean(driverUserId);
    await tx.insert(notifications).values({
      recipientId: driverUserId ?? input.sellerId,
      type: "delivery_assigned",
      title: `Entrega asignada #${input.orderId}`,
      message: toDriver ? `Tienes una nueva entrega para la orden #${input.orderId}.`
        : input.deliveryType === "local_driver" ? `Avisa por teléfono al repartidor sobre la orden #${input.orderId}.`
        : `La orden #${input.orderId} fue asignada a la transportadora seleccionada.`,
      orderId: input.orderId,
    });
    return { success: true };
  });
}

export async function getOrderStatusHistory(orderId: number) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(orderStatusHistory).where(eq(orderStatusHistory.orderId, orderId));
}

export async function transitionOrderStatus(input: {
  orderId: number;
  nextStatus: OrderStatus;
  actorId: number;
  note?: string;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db.transaction(async (tx) => {
    const currentRows = await tx.select().from(orders).where(eq(orders.id, input.orderId)).limit(1);
    const order = currentRows[0];
    if (!order) throw new Error("Order not found");
    const currentStatus = (order.status ?? "pending") as OrderStatus;
    if (!ORDER_STATUSES.includes(currentStatus) || !ORDER_STATUSES.includes(input.nextStatus)) {
      throw new Error("Estado de orden no válido");
    }
    if (!ORDER_STATUS_TRANSITIONS[currentStatus].includes(input.nextStatus)) {
      throw new Error(`Transición no permitida: ${currentStatus} → ${input.nextStatus}`);
    }

    if (input.nextStatus === "preparing") {
      assertPaymentAllowsPreparation(order);
    }

    if (input.nextStatus === "cancelled") {
      const items = await tx.select().from(orderItems).where(eq(orderItems.orderId, input.orderId));
      for (const item of items) {
        const operationKey = `order:${input.orderId}:cancel-release:product:${item.productId}`;
        const existingMovement = await tx.select({ id: inventoryMovements.id })
          .from(inventoryMovements)
          .where(eq(inventoryMovements.operationKey, operationKey))
          .limit(1);
        if (existingMovement.length > 0) continue;

        await tx.update(products)
          .set({ stock: sql`${products.stock} + ${item.quantity}` })
          .where(eq(products.id, item.productId));
        await tx.insert(inventoryMovements).values({
          productId: item.productId,
          orderId: input.orderId,
          movementType: "cancel_release",
          quantity: item.quantity,
          operationKey,
        });
        await tx.update(inventoryReservations).set({ status: "released", releasedAt: new Date() })
          .where(and(eq(inventoryReservations.orderId, input.orderId), eq(inventoryReservations.productId, item.productId), eq(inventoryReservations.status, "active")));
      }
    }

    if (input.nextStatus === "delivered" || input.nextStatus === "completed") {
      await tx.update(inventoryReservations).set({ status: "fulfilled", releasedAt: new Date() })
        .where(and(eq(inventoryReservations.orderId, input.orderId), eq(inventoryReservations.status, "active")));
    }

    await tx.update(orders).set({ status: input.nextStatus }).where(eq(orders.id, input.orderId));
    await tx.insert(orderStatusHistory).values({
      orderId: input.orderId,
      fromStatus: currentStatus,
      toStatus: input.nextStatus,
      actorId: input.actorId,
      note: input.note?.trim() || null,
    });
    const statusLabel = ({
      confirmed: "confirmada",
      preparing: "en preparación",
      shipped: "en camino",
      delivered: "entregada",
      cancelled: "cancelada",
      refunded: "reembolsada",
      completed: "completada",
      pending: "pendiente",
    } as Record<OrderStatus, string>)[input.nextStatus];
    const notification = {
      type: `order_${input.nextStatus}`,
      title: `Orden #${input.orderId} actualizada`,
      message: `La orden #${input.orderId} ahora está ${statusLabel}.`,
      orderId: input.orderId,
    };
    await tx.insert(notifications).values([
      { ...notification, recipientId: order.buyerId },
      ...(order.sellerId === order.buyerId ? [] : [{ ...notification, recipientId: order.sellerId }]),
    ]);
    const updated = await tx.select().from(orders).where(eq(orders.id, input.orderId)).limit(1);
    return updated[0];
  });
}

// Order Items queries
export async function createOrderItem(item: InsertOrderItem) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.insert(orderItems).values(item);
}

export async function getOrderItems(orderId: number) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(orderItems).where(eq(orderItems.orderId, orderId));
}

export type SecureOrderItemInput = { productId: number; quantity: number };

export async function createSecureOrder(input: {
  buyerId: number;
  sellerId: number;
  idempotencyKey: string;
  items: SecureOrderItemInput[];
  deliveryAddress: string;
  phone: string;
  paymentMethod: string;
  cashTendered?: number | null;
  notes?: string;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const uniqueItems = new Map<number, number>();
  for (const item of input.items) uniqueItems.set(item.productId, (uniqueItems.get(item.productId) ?? 0) + item.quantity);
  const productIds = Array.from(uniqueItems.keys());
  const settings = await getSellerStoreSettings(input.sellerId);
  const config = settings ?? { minimumOrderAmount: 0, shippingCost: 0, freeShippingThreshold: 0, deliveryEnabled: 1, paymentMethods: DEFAULT_PAYMENT_METHODS };

  return db.transaction(async (tx) => {
    const existing = await tx.select().from(orders).where(eq(orders.idempotencyKey, input.idempotencyKey)).limit(1);
    if (existing[0]) return { order: existing[0], created: false };

    const baseRows = await tx.select().from(products).where(inArray(products.id, productIds));
    const rows = await withDiscounts(baseRows, product => product.id);
    if (rows.length !== productIds.length) throw new Error("Uno o más productos no existen");
    if (rows.some(product => product.sellerId !== input.sellerId || product.isActive !== 1)) throw new Error("El catálogo cambió; revisa los productos seleccionados");

    const allowedPayments = parsePaymentMethods(config.paymentMethods);
    if (!(allowedPayments as string[]).includes(input.paymentMethod)) throw new Error("Método de pago no disponible para esta tienda");
    if (!input.deliveryAddress.trim() || !input.phone.trim()) throw new Error("Dirección y teléfono son obligatorios");

    const lineItems = rows.map(product => {
      const quantity = uniqueItems.get(product.id) ?? 0;
      if (quantity <= 0 || (product.stock ?? 0) < quantity) throw new Error(`Stock insuficiente para ${product.name}`);
      return { product, quantity, lineTotal: product.price * quantity };
    });
    const subtotal = lineItems.reduce((total, item) => total + item.lineTotal, 0);
    if (input.paymentMethod === "efectivo" && input.cashTendered != null && input.cashTendered < subtotal + calculateShipping(config, subtotal)) throw new Error("El monto con el que pagarás no cubre el total del pedido");
    if (subtotal < Number(config.minimumOrderAmount ?? 0)) throw new Error("El pedido no alcanza el mínimo de compra");
    const shipping = calculateShipping(config, subtotal);

    const orderResult = await tx.insert(orders).values({
      buyerId: input.buyerId,
      sellerId: input.sellerId,
      idempotencyKey: input.idempotencyKey,
      subtotal,
      totalAmount: subtotal + shipping,
      status: "pending",
      discount: 0,
      shipping,
      deliveryAddress: input.deliveryAddress.trim(),
      phone: input.phone.trim(),
      paymentMethod: input.paymentMethod,
      cashTendered: input.paymentMethod === "efectivo" ? input.cashTendered ?? null : null,
      notes: input.notes?.trim() || null,
    });
    const orderId = Number(orderResult[0].insertId);
    for (const item of lineItems) {
      const updated = await tx.update(products).set({ stock: sql`${products.stock} - ${item.quantity}` }).where(and(eq(products.id, item.product.id), gte(products.stock, item.quantity)));
      if (updated[0].affectedRows !== 1) throw new Error(`Stock insuficiente para ${item.product.name}`);
      await tx.insert(orderItems).values({ orderId, productId: item.product.id, quantity: item.quantity, priceAtPurchase: item.product.price });
      await tx.insert(inventoryMovements).values({ productId: item.product.id, orderId, movementType: "sale", quantity: -item.quantity, operationKey: `order:${input.idempotencyKey}:product:${item.product.id}` });
      await tx.insert(inventoryReservations).values({ productId: item.product.id, orderId, quantity: item.quantity, status: "active", operationKey: `reservation:${input.idempotencyKey}:product:${item.product.id}` });
    }
    await tx.insert(orderStatusHistory).values({ orderId, fromStatus: null, toStatus: "pending", actorId: input.buyerId, note: "Orden creada" });
    await tx.insert(notifications).values({
      recipientId: input.sellerId,
      type: "order_created",
      title: "Nueva orden recibida",
      message: `La orden #${orderId} requiere revisión en tu tienda.`,
      orderId,
    });
    const created = await tx.select().from(orders).where(eq(orders.id, orderId)).limit(1);
    return { order: created[0], created: true };
  });
}

// Seller analytics queries. The sellerId is always supplied by the protected
// tRPC procedure, so a seller can only aggregate their own orders.
export async function getSellerAnalytics(sellerId: number, days: 7 | 30 | 90 = 30) {
  const db = await getDb();
  if (!db) {
    return {
      summary: { revenue: 0, orders: 0, averageOrderValue: 0, productsSold: 0 },
      trend: [],
      topProducts: [],
      statuses: [],
    };
  }

  const period = sql.raw(String(days));
  const periodFilter = sql`o.sellerId = ${sellerId} AND o.createdAt >= DATE_SUB(CURDATE(), INTERVAL ${period} DAY)`;

  const [summaryRows, trendRows, productRows, statusRows] = await Promise.all([
    db.execute(sql`
      SELECT
        COALESCE(SUM(CASE WHEN o.status NOT IN ('cancelled', 'refunded') THEN CASE WHEN oi.orderId IS NULL THEN o.totalAmount ELSE oi.quantity * oi.priceAtPurchase END ELSE 0 END), 0) AS revenue,
        COUNT(DISTINCT o.id) AS orders,
        COALESCE(SUM(CASE WHEN o.status NOT IN ('cancelled', 'refunded') THEN oi.quantity ELSE 0 END), 0) AS productsSold
      FROM orders o
      LEFT JOIN orderItems oi ON oi.orderId = o.id
      WHERE ${periodFilter}
    `),
    db.execute(sql`
      SELECT
        DATE(o.createdAt) AS date,
        COUNT(DISTINCT o.id) AS orders,
        COALESCE(SUM(CASE WHEN o.status NOT IN ('cancelled', 'refunded') THEN CASE WHEN oi.orderId IS NULL THEN o.totalAmount ELSE oi.quantity * oi.priceAtPurchase END ELSE 0 END), 0) AS revenue
      FROM orders o
      LEFT JOIN orderItems oi ON oi.orderId = o.id
      WHERE ${periodFilter}
      GROUP BY DATE(o.createdAt)
      ORDER BY date ASC
    `),
    db.execute(sql`
      SELECT
        p.id,
        p.name,
        COALESCE(SUM(CASE WHEN o.status NOT IN ('cancelled', 'refunded') THEN oi.quantity ELSE 0 END), 0) AS units,
        COALESCE(SUM(CASE WHEN o.status NOT IN ('cancelled', 'refunded') THEN oi.quantity * oi.priceAtPurchase ELSE 0 END), 0) AS revenue
      FROM orders o
      INNER JOIN orderItems oi ON oi.orderId = o.id
      INNER JOIN products p ON p.id = oi.productId
      WHERE ${periodFilter}
      GROUP BY p.id, p.name
      ORDER BY revenue DESC
      LIMIT 5
    `),
    db.execute(sql`
      SELECT COALESCE(o.status, 'pending') AS status, COUNT(*) AS count
      FROM orders o
      WHERE ${periodFilter}
      GROUP BY o.status
      ORDER BY count DESC
    `),
  ]);

  const rows = (result: unknown) => (Array.isArray(result) ? result[0] : []) as Record<string, unknown>[];
  const summary = rows(summaryRows)[0] ?? {};
  const revenue = Number(summary.revenue ?? 0);
  const ordersCount = Number(summary.orders ?? 0);

  return {
    summary: {
      revenue,
      orders: ordersCount,
      averageOrderValue: ordersCount ? Math.round(revenue / ordersCount) : 0,
      productsSold: Number(summary.productsSold ?? 0),
    },
    trend: rows(trendRows).map(row => ({
      date: String(row.date ?? ""),
      orders: Number(row.orders ?? 0),
      revenue: Number(row.revenue ?? 0),
    })),
    topProducts: rows(productRows).map(row => ({
      id: Number(row.id),
      name: String(row.name ?? "Producto"),
      units: Number(row.units ?? 0),
      revenue: Number(row.revenue ?? 0),
    })),
    statuses: rows(statusRows).map(row => ({
      status: String(row.status ?? "pending"),
      count: Number(row.count ?? 0),
    })),
  };
}

function sqlRows(result: unknown) {
  return (Array.isArray(result) ? result[0] : []) as Record<string, unknown>[];
}

/** Marketplace-wide metrics for admin users. No client can supply seller scope here. */
export async function getAdminDashboard() {
  const db = await getDb();
  if (!db) {
    return {
      summary: { sales: 0, orders: 0, abandonedCarts: 0, users: 0, sellers: 0, blocked: 0 },
      abandonedCartsByStore: [], salesByStore: [], topProducts: [], topRatedStores: [], mostPurchasedStores: [], mostVisitedStores: [], devices: [], genders: [],
    };
  }

  const [summaryResult, abandonedResult, salesResult, productsResult, ratedResult, purchasedResult, visitedResult, devicesResult, gendersResult] = await Promise.all([
    db.execute(sql`SELECT
      COALESCE((SELECT SUM(CASE WHEN status NOT IN ('cancelled', 'refunded') THEN totalAmount ELSE 0 END) FROM orders), 0) AS sales,
      (SELECT COUNT(*) FROM orders) AS orders,
      (SELECT COUNT(*) FROM cartItems) AS abandonedCarts,
      (SELECT COUNT(*) FROM users) AS users,
      (SELECT COUNT(*) FROM users WHERE role = 'seller') AS sellers,
      (SELECT COUNT(*) FROM users WHERE isBlocked = 1) + (SELECT COUNT(*) FROM sellerProfiles WHERE isBlocked = 1) AS blocked`),
    db.execute(sql`SELECT sp.userId AS sellerId, sp.businessName AS name, COUNT(ci.id) AS carts
      FROM cartItems ci INNER JOIN products p ON p.id = ci.productId INNER JOIN sellerProfiles sp ON sp.userId = p.sellerId
      GROUP BY sp.userId, sp.businessName ORDER BY carts DESC LIMIT 10`),
    db.execute(sql`SELECT sp.userId AS sellerId, sp.businessName AS name,
      COALESCE(SUM(CASE WHEN o.status NOT IN ('cancelled', 'refunded') THEN o.totalAmount ELSE 0 END), 0) AS sales,
      COUNT(DISTINCT CASE WHEN o.status NOT IN ('cancelled', 'refunded') THEN o.id END) AS orders
      FROM sellerProfiles sp LEFT JOIN orders o ON o.sellerId = sp.userId
      GROUP BY sp.userId, sp.businessName ORDER BY sales DESC LIMIT 10`),
    db.execute(sql`SELECT p.id, p.name, sp.businessName AS store, COALESCE(SUM(CASE WHEN o.status NOT IN ('cancelled', 'refunded') THEN oi.quantity ELSE 0 END), 0) AS units
      FROM orderItems oi INNER JOIN products p ON p.id = oi.productId INNER JOIN orders o ON o.id = oi.orderId INNER JOIN sellerProfiles sp ON sp.userId = p.sellerId
      GROUP BY p.id, p.name, sp.businessName ORDER BY units DESC LIMIT 10`),
    db.execute(sql`SELECT userId AS sellerId, businessName AS name, rating / 10 AS rating, totalReviews AS reviews
      FROM sellerProfiles WHERE isBlocked = 0 ORDER BY rating DESC, totalReviews DESC LIMIT 10`),
    db.execute(sql`SELECT sp.userId AS sellerId, sp.businessName AS name, COALESCE(SUM(CASE WHEN o.status NOT IN ('cancelled', 'refunded') THEN oi.quantity ELSE 0 END), 0) AS units
      FROM sellerProfiles sp LEFT JOIN products p ON p.sellerId = sp.userId LEFT JOIN orderItems oi ON oi.productId = p.id LEFT JOIN orders o ON o.id = oi.orderId
      GROUP BY sp.userId, sp.businessName ORDER BY units DESC LIMIT 10`),
    db.execute(sql`SELECT sp.userId AS sellerId, sp.businessName AS name, COUNT(ae.id) AS visits
      FROM analyticsEvents ae INNER JOIN sellerProfiles sp ON sp.userId = ae.sellerId
      WHERE ae.eventType = 'store_view' GROUP BY sp.userId, sp.businessName ORDER BY visits DESC LIMIT 10`),
    db.execute(sql`SELECT COALESCE(deviceType, 'unknown') AS device, COUNT(*) AS count FROM analyticsEvents GROUP BY deviceType ORDER BY count DESC`),
    db.execute(sql`SELECT COALESCE(gender, 'unknown') AS gender, COUNT(*) AS count FROM analyticsEvents WHERE gender IS NOT NULL OR eventType = 'page_view' GROUP BY gender ORDER BY count DESC`),
  ]);

  const summary = sqlRows(summaryResult)[0] ?? {};
  const mapRows = (result: unknown, fields: Record<string, string>) => sqlRows(result).map(row => Object.fromEntries(Object.entries(fields).map(([key, source]) => [key, typeof row[source] === "number" ? row[source] : Number(row[source] ?? 0) || String(row[source] ?? "")]))) as any[];

  return {
    summary: {
      sales: Number(summary.sales ?? 0), orders: Number(summary.orders ?? 0), abandonedCarts: Number(summary.abandonedCarts ?? 0), users: Number(summary.users ?? 0), sellers: Number(summary.sellers ?? 0), blocked: Number(summary.blocked ?? 0),
    },
    abandonedCartsByStore: mapRows(abandonedResult, { sellerId: "sellerId", name: "name", carts: "carts" }),
    salesByStore: mapRows(salesResult, { sellerId: "sellerId", name: "name", sales: "sales", orders: "orders" }),
    topProducts: mapRows(productsResult, { id: "id", name: "name", store: "store", units: "units" }),
    topRatedStores: mapRows(ratedResult, { sellerId: "sellerId", name: "name", rating: "rating", reviews: "reviews" }),
    mostPurchasedStores: mapRows(purchasedResult, { sellerId: "sellerId", name: "name", units: "units" }),
    mostVisitedStores: mapRows(visitedResult, { sellerId: "sellerId", name: "name", visits: "visits" }),
    devices: mapRows(devicesResult, { device: "device", count: "count" }),
    genders: mapRows(gendersResult, { gender: "gender", count: "count" }),
  };
}

export async function getAdminModerationList() {
  const db = await getDb();
  if (!db) return { users: [], stores: [] };
  const [userResult, storeResult, auditResult] = await Promise.all([
    db.execute(sql`SELECT u.id, u.name, u.email, u.role, u.isBlocked, u.lastSignedIn, bp.gender FROM users u LEFT JOIN buyerProfiles bp ON bp.userId = u.id ORDER BY u.lastSignedIn DESC LIMIT 100`),
    db.execute(sql`SELECT sp.userId AS sellerId, sp.businessName AS name, sp.businessCategory AS category, sp.rating / 10 AS rating, sp.isBlocked, u.email FROM sellerProfiles sp INNER JOIN users u ON u.id = sp.userId ORDER BY sp.businessName ASC LIMIT 100`),
    db.execute(sql`SELECT aa.id, aa.action, aa.targetType, aa.targetId, aa.reason, aa.createdAt, u.name AS actorName FROM adminActions aa LEFT JOIN users u ON u.id = aa.actorId ORDER BY aa.createdAt DESC LIMIT 25`),
  ]);
  return { users: sqlRows(userResult), stores: sqlRows(storeResult), audit: sqlRows(auditResult) };
}

export async function getAdminDashboardForPeriod(days: 7 | 30 | 90 = 30) {
  const db = await getDb();
  if (!db) return getAdminDashboard();

  const period = sql.raw(String(days));
  const orderFilter = sql` AND o.createdAt >= DATE_SUB(CURDATE(), INTERVAL ${period} DAY)`;
  const cartFilter = sql` AND ci.updatedAt >= DATE_SUB(CURDATE(), INTERVAL ${period} DAY)`;
  const eventFilter = sql` AND ae.createdAt >= DATE_SUB(CURDATE(), INTERVAL ${period} DAY)`;
  const [summaryResult, abandonedResult, salesResult, productsResult, ratedResult, purchasedResult, visitedResult, devicesResult, gendersResult] = await Promise.all([
    db.execute(sql`SELECT
      COALESCE((SELECT SUM(CASE WHEN o.status NOT IN ('cancelled', 'refunded') THEN o.totalAmount ELSE 0 END) FROM orders o WHERE 1 = 1 ${orderFilter}), 0) AS sales,
      (SELECT COUNT(*) FROM orders o WHERE 1 = 1 ${orderFilter}) AS orders,
      (SELECT COUNT(*) FROM cartItems ci WHERE 1 = 1 ${cartFilter}) AS abandonedCarts,
      (SELECT COUNT(*) FROM users) AS users,
      (SELECT COUNT(*) FROM users WHERE role = 'seller') AS sellers,
      (SELECT COUNT(*) FROM users WHERE isBlocked = 1) + (SELECT COUNT(*) FROM sellerProfiles WHERE isBlocked = 1) AS blocked`),
    db.execute(sql`SELECT sp.userId AS sellerId, sp.businessName AS name, COUNT(ci.id) AS carts
      FROM cartItems ci INNER JOIN products p ON p.id = ci.productId INNER JOIN sellerProfiles sp ON sp.userId = p.sellerId
      WHERE 1 = 1 ${cartFilter}
      GROUP BY sp.userId, sp.businessName ORDER BY carts DESC LIMIT 10`),
    db.execute(sql`SELECT sp.userId AS sellerId, sp.businessName AS name,
      COALESCE(SUM(CASE WHEN o.status NOT IN ('cancelled', 'refunded') THEN o.totalAmount ELSE 0 END), 0) AS sales,
      COUNT(DISTINCT CASE WHEN o.status NOT IN ('cancelled', 'refunded') THEN o.id END) AS orders
      FROM sellerProfiles sp LEFT JOIN orders o ON o.sellerId = sp.userId ${orderFilter}
      GROUP BY sp.userId, sp.businessName ORDER BY sales DESC LIMIT 10`),
    db.execute(sql`SELECT p.id, p.name, sp.businessName AS store,
      COALESCE(SUM(CASE WHEN o.status NOT IN ('cancelled', 'refunded') THEN oi.quantity ELSE 0 END), 0) AS units
      FROM orderItems oi INNER JOIN products p ON p.id = oi.productId INNER JOIN orders o ON o.id = oi.orderId INNER JOIN sellerProfiles sp ON sp.userId = p.sellerId
      WHERE 1 = 1 ${orderFilter}
      GROUP BY p.id, p.name, sp.businessName ORDER BY units DESC LIMIT 10`),
    db.execute(sql`SELECT userId AS sellerId, businessName AS name, rating / 10 AS rating, totalReviews AS reviews
      FROM sellerProfiles WHERE isBlocked = 0 ORDER BY rating DESC, totalReviews DESC LIMIT 10`),
    db.execute(sql`SELECT sp.userId AS sellerId, sp.businessName AS name,
      COALESCE(SUM(CASE WHEN o.status NOT IN ('cancelled', 'refunded') THEN oi.quantity ELSE 0 END), 0) AS units
      FROM sellerProfiles sp LEFT JOIN products p ON p.sellerId = sp.userId LEFT JOIN orderItems oi ON oi.productId = p.id LEFT JOIN orders o ON o.id = oi.orderId ${orderFilter}
      GROUP BY sp.userId, sp.businessName ORDER BY units DESC LIMIT 10`),
    db.execute(sql`SELECT sp.userId AS sellerId, sp.businessName AS name, COUNT(ae.id) AS visits
      FROM analyticsEvents ae INNER JOIN sellerProfiles sp ON sp.userId = ae.sellerId
      WHERE ae.eventType = 'store_view' ${eventFilter} GROUP BY sp.userId, sp.businessName ORDER BY visits DESC LIMIT 10`),
    db.execute(sql`SELECT COALESCE(ae.deviceType, 'unknown') AS device, COUNT(*) AS count FROM analyticsEvents ae WHERE 1 = 1 ${eventFilter} GROUP BY ae.deviceType ORDER BY count DESC`),
    db.execute(sql`SELECT COALESCE(ae.gender, 'unknown') AS gender, COUNT(*) AS count FROM analyticsEvents ae WHERE (ae.gender IS NOT NULL OR ae.eventType = 'page_view') ${eventFilter} GROUP BY ae.gender ORDER BY count DESC`),
  ]);

  const summary = sqlRows(summaryResult)[0] ?? {};
  const mapRows = (result: unknown, fields: Record<string, string>) => sqlRows(result).map(row => Object.fromEntries(Object.entries(fields).map(([key, source]) => [key, typeof row[source] === "number" ? row[source] : Number(row[source] ?? 0) || String(row[source] ?? "")])));
  return {
    period: days,
    summary: { sales: Number(summary.sales ?? 0), orders: Number(summary.orders ?? 0), abandonedCarts: Number(summary.abandonedCarts ?? 0), users: Number(summary.users ?? 0), sellers: Number(summary.sellers ?? 0), blocked: Number(summary.blocked ?? 0) },
    abandonedCartsByStore: mapRows(abandonedResult, { sellerId: "sellerId", name: "name", carts: "carts" }),
    salesByStore: mapRows(salesResult, { sellerId: "sellerId", name: "name", sales: "sales", orders: "orders" }),
    topProducts: mapRows(productsResult, { id: "id", name: "name", store: "store", units: "units" }),
    topRatedStores: mapRows(ratedResult, { sellerId: "sellerId", name: "name", rating: "rating", reviews: "reviews" }),
    mostPurchasedStores: mapRows(purchasedResult, { sellerId: "sellerId", name: "name", units: "units" }),
    mostVisitedStores: mapRows(visitedResult, { sellerId: "sellerId", name: "name", visits: "visits" }),
    devices: mapRows(devicesResult, { device: "device", count: "count" }),
    genders: mapRows(gendersResult, { gender: "gender", count: "count" }),
  };
}

export async function getAdminAlerts() {
  const db = await getDb();
  if (!db) return [];
  const result = await db.execute(sql`SELECT sellerId, name, alertType, severity, detail, metric
    FROM (
      SELECT sp.userId AS sellerId, sp.businessName AS name, 'low_rating' AS alertType, 'high' AS severity,
        CONCAT('Calificación de ', ROUND(sp.rating / 10, 1), ' / 5 con ', sp.totalReviews, ' reseñas') AS detail,
        sp.rating / 10 AS metric
      FROM sellerProfiles sp WHERE sp.isBlocked = 0 AND sp.totalReviews > 0 AND sp.rating < 35
      UNION ALL
      SELECT sp.userId, sp.businessName, 'blocked_store', 'high', 'La tienda está bloqueada por moderación', 0
      FROM sellerProfiles sp WHERE sp.isBlocked = 1
      UNION ALL
      SELECT sp.userId, sp.businessName, 'no_products', 'medium', 'La tienda no tiene productos activos publicados', 0
      FROM sellerProfiles sp LEFT JOIN products p ON p.sellerId = sp.userId AND p.isActive = 1
      WHERE sp.isBlocked = 0 GROUP BY sp.userId, sp.businessName HAVING COUNT(p.id) = 0
    ) alerts ORDER BY severity ASC, name ASC LIMIT 50`);
  return sqlRows(result).map(row => ({ sellerId: Number(row.sellerId), name: String(row.name ?? "Tienda"), alertType: String(row.alertType), severity: String(row.severity), detail: String(row.detail), metric: Number(row.metric ?? 0) }));
}

const moduleDefaults: Record<AdminModule, Record<AdminPermissionCapability, boolean>> = {
  dashboard: { canView: true, canManage: false, canExport: true },
  moderation: { canView: true, canManage: false, canExport: false },
  analytics: { canView: true, canManage: false, canExport: true },
  administrators: { canView: false, canManage: false, canExport: false },
  exports: { canView: false, canManage: false, canExport: true },
};

export async function getAdminPermissionMatrix(adminId: number, adminLevel: "superadmin" | "moderator" | "analyst") {
  const db = await getDb();
  if (!db) return { modules: [], stores: [] };
  const [moduleResult, storeResult] = await Promise.all([
    db.execute(sql`SELECT module, canView, canManage, canExport FROM adminModulePermissions WHERE adminId = ${adminId}`),
    db.execute(sql`SELECT sp.userId AS sellerId, sp.businessName AS name,
      COALESCE(sap.canView, 0) AS canView, COALESCE(sap.canManage, 0) AS canManage
      FROM sellerProfiles sp LEFT JOIN storeAdminPermissions sap ON sap.sellerId = sp.userId AND sap.adminId = ${adminId}
      WHERE sp.isBlocked = 0 ORDER BY sp.businessName ASC LIMIT 100`),
  ]);
  const overrides = new Map(sqlRows(moduleResult).map(row => [String(row.module), row]));
  const levelDefaults: Record<AdminModule, Record<AdminPermissionCapability, boolean>> = {
    dashboard: { ...moduleDefaults.dashboard },
    moderation: { canView: true, canManage: adminLevel !== "analyst", canExport: false },
    analytics: { canView: true, canManage: false, canExport: adminLevel !== "analyst" },
    administrators: { canView: adminLevel === "superadmin", canManage: adminLevel === "superadmin", canExport: false },
    exports: { canView: adminLevel !== "analyst", canManage: false, canExport: adminLevel !== "analyst" },
  };
  return {
    modules: ADMIN_MODULES.map(module => {
      const override = overrides.get(module);
      const defaults = levelDefaults[module];
      return { module, canView: Number(override?.canView ?? (defaults.canView ? 1 : 0)) === 1, canManage: Number(override?.canManage ?? (defaults.canManage ? 1 : 0)) === 1, canExport: Number(override?.canExport ?? (defaults.canExport ? 1 : 0)) === 1 };
    }),
    stores: sqlRows(storeResult).map(row => ({ sellerId: Number(row.sellerId), name: String(row.name ?? "Tienda"), canView: Number(row.canView) === 1, canManage: Number(row.canManage) === 1 })),
  };
}

export async function setAdminModulePermission(adminId: number, module: AdminModule, permissions: { canView: boolean; canManage: boolean; canExport: boolean }, actorId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.execute(sql`INSERT INTO adminModulePermissions (adminId, module, canView, canManage, canExport) VALUES (${adminId}, ${module}, ${permissions.canView ? 1 : 0}, ${permissions.canManage ? 1 : 0}, ${permissions.canExport ? 1 : 0}) ON DUPLICATE KEY UPDATE canView = VALUES(canView), canManage = VALUES(canManage), canExport = VALUES(canExport), updatedAt = CURRENT_TIMESTAMP`);
  await db.insert(adminActions).values({ actorId, action: "set_module_permission", targetType: "admin", targetId: adminId, reason: `Módulo ${module}: ${JSON.stringify(permissions)}` });
}

export async function setStoreAdminPermission(adminId: number, sellerId: number, permissions: { canView: boolean; canManage: boolean }, actorId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.execute(sql`INSERT INTO storeAdminPermissions (adminId, sellerId, canView, canManage) VALUES (${adminId}, ${sellerId}, ${permissions.canView ? 1 : 0}, ${permissions.canManage ? 1 : 0}) ON DUPLICATE KEY UPDATE canView = VALUES(canView), canManage = VALUES(canManage), updatedAt = CURRENT_TIMESTAMP`);
  await db.insert(adminActions).values({ actorId, action: "set_store_permission", targetType: "store", targetId: sellerId, reason: `Administrador #${adminId}: ${JSON.stringify(permissions)}` });
}

export async function getAdminUsers() {
  const db = await getDb();
  if (!db) return [];
  const result = await db.execute(sql`SELECT id, name, email, adminLevel, isBlocked, lastSignedIn FROM users WHERE role = 'admin' ORDER BY name ASC`);
  return sqlRows(result);
}

export async function setAdminLevel(targetId: number, adminLevel: "superadmin" | "moderator" | "analyst", actorId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  if (targetId === actorId && adminLevel !== "superadmin") throw new Error("No puedes reducir tu propio nivel");
  await db.update(users).set({ role: "admin", adminLevel }).where(eq(users.id, targetId));
  await db.insert(adminActions).values({ actorId, action: "set_level", targetType: "admin", targetId, reason: `Nivel asignado: ${adminLevel}` });
}

export async function setUserBlocked(userId: number, isBlocked: boolean, actorId: number, reason?: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(users).set({ isBlocked: isBlocked ? 1 : 0 }).where(eq(users.id, userId));
  await db.insert(adminActions).values({ actorId, action: isBlocked ? "block" : "unblock", targetType: "user", targetId: userId, reason });
}

export async function setSellerBlocked(sellerId: number, isBlocked: boolean, actorId: number, reason?: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(sellerProfiles).set({ isBlocked: isBlocked ? 1 : 0 }).where(eq(sellerProfiles.userId, sellerId));
  await db.insert(adminActions).values({ actorId, action: isBlocked ? "block" : "unblock", targetType: "store", targetId: sellerId, reason });
}

export async function createAnalyticsEvent(event: { eventType: string; userId?: number; sellerId?: number; productId?: number; deviceType?: string; gender?: string }) {
  const db = await getDb();
  if (!db) return;
  await db.insert(analyticsEvents).values(event);
}


type ShippingConfig = { deliveryEnabled?: number | null; freeShippingThreshold?: number | null; shippingCost?: number | null };

/** Misma regla de envío para la vista previa y para el pedido real. */
export function calculateShipping(config: ShippingConfig, subtotal: number) {
  if (config.deliveryEnabled === 0) return 0;
  const freeFrom = Number(config.freeShippingThreshold ?? 0);
  if (freeFrom > 0 && subtotal >= freeFrom) return 0;
  return Number(config.shippingCost ?? 0);
}

/** Carrito del comprador agrupado por tienda, con envío, mínimo y formas de pago de cada una. */
export async function getCheckoutPreview(buyerId: number) {
  const db = await getDb();
  if (!db) return [];
  const baseRows = await db.select({
    cartItemId: cartItems.id,
    productId: products.id,
    name: products.name,
    price: products.price,
    stock: products.stock,
    imageUrl: products.imageUrl,
    isActive: products.isActive,
    sellerId: products.sellerId,
    quantity: sql<number>`coalesce(${cartItems.quantity}, 1)`.mapWith(Number),
    sellerName: sellerProfiles.businessName,
    sellerBlocked: sellerProfiles.isBlocked,
  }).from(cartItems)
    .innerJoin(products, eq(cartItems.productId, products.id))
    .innerJoin(sellerProfiles, eq(sellerProfiles.userId, products.sellerId))
    .where(eq(cartItems.buyerId, buyerId));
  const rows = await withDiscounts(baseRows, row => row.productId);

  const groups = new Map<number, typeof rows>();
  for (const row of rows) groups.set(row.sellerId, [...(groups.get(row.sellerId) ?? []), row]);

  const result = [];
  for (const [sellerId, items] of Array.from(groups)) {
    const settings = await getSellerStoreSettings(sellerId);
    const config = settings ?? { minimumOrderAmount: 0, shippingCost: 0, freeShippingThreshold: 0, deliveryEnabled: 1, paymentMethods: DEFAULT_PAYMENT_METHODS, paymentAlias: null };
    const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const shipping = calculateShipping(config, subtotal);
    const problems = items.flatMap(item => [
      item.isActive !== 1 || item.sellerBlocked ? `${item.name} ya no está disponible` : null,
      (item.stock ?? 0) < item.quantity ? `${item.name}: solo quedan ${item.stock ?? 0}` : null,
    ]).filter((value): value is string => Boolean(value));
    if (subtotal < Number(config.minimumOrderAmount ?? 0)) problems.push(`El pedido mínimo de esta tienda es de ₲${Number(config.minimumOrderAmount).toLocaleString("es-PY")}`);
    result.push({
      sellerId,
      sellerName: items[0].sellerName,
      items: items.map(({ sellerName, sellerBlocked, isActive, ...item }) => item),
      subtotal,
      shipping,
      total: subtotal + shipping,
      paymentMethods: parsePaymentMethods(config.paymentMethods),
      paymentAlias: config.paymentAlias ?? null,
      problems,
    });
  }
  return result;
}

export type CheckoutPaymentSelection = { sellerId: number; method: string; expectedSubtotal?: number };

/** Resuelve una única forma permitida para cada tienda antes de crear cualquier pedido. */
export function resolveCheckoutPayments(
  groups: Array<{ sellerId: number; sellerName: string; paymentMethods: readonly string[] }>,
  payments: CheckoutPaymentSelection[],
) {
  const selected = new Map<number, string>();
  for (const group of groups) {
    const matches = payments.filter(payment => payment.sellerId === group.sellerId);
    if (matches.length !== 1) throw new Error(`Selecciona una forma de pago para ${group.sellerName}`);
    if (!group.paymentMethods.includes(matches[0].method)) {
      throw new Error(`Método de pago no disponible para ${group.sellerName}`);
    }
    selected.set(group.sellerId, matches[0].method);
  }
  return selected;
}

/** Crea un pedido por cada tienda del carrito y quita del carrito lo que se pidió. */
export async function checkoutCart(input: {
  buyerId: number;
  attemptKey: string;
  deliveryAddress: string;
  phone: string;
  payments: CheckoutPaymentSelection[];
  notes?: string;
  cashTendered?: Record<number, number>;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const groups = await getCheckoutPreview(input.buyerId);
  if (groups.length === 0) throw new Error("Tu carrito está vacío");
  const selectedPayments = resolveCheckoutPayments(groups, input.payments);
  for (const group of groups) {
    const expected = input.payments.find(payment => payment.sellerId === group.sellerId)?.expectedSubtotal;
    if (expected !== undefined && expected !== group.subtotal) throw new Error(`Los precios de ${group.sellerName} cambiaron. Revisa el resumen y confirma de nuevo.`);
  }
  const created: { orderId: number; sellerId: number; sellerName: string; total: number }[] = [];
  const failed: { sellerId: number; sellerName: string; message: string }[] = [];

  for (const group of groups) {
    try {
      const result = await createSecureOrder({
        buyerId: input.buyerId,
        sellerId: group.sellerId,
        idempotencyKey: `${input.attemptKey}:${group.sellerId}`,
        items: group.items.map(item => ({ productId: item.productId, quantity: item.quantity })),
        deliveryAddress: input.deliveryAddress,
        phone: input.phone,
        paymentMethod: selectedPayments.get(group.sellerId)!,
        cashTendered: input.cashTendered?.[group.sellerId] ?? null,
        notes: input.notes,
      });
      await db.delete(cartItems).where(and(eq(cartItems.buyerId, input.buyerId), inArray(cartItems.productId, group.items.map(item => item.productId))));
      created.push({ orderId: result.order.id, sellerId: group.sellerId, sellerName: group.sellerName, total: result.order.totalAmount });
    } catch (error) {
      failed.push({ sellerId: group.sellerId, sellerName: group.sellerName, message: error instanceof Error ? error.message : "No se pudo crear el pedido" });
    }
  }
  return { created, failed };
}

/** La tienda (o el repartidor, a través de ella) registra el cobro y la forma de pago realmente usada. */
export async function registerOrderPayment(input: {
  orderId: number;
  actorId: number;
  actorRole: string;
  /** true solo cuando quien llama ya comprobó que la orden está asignada a este repartidor. */
  viaAssignment?: boolean;
  method: string;
  reference?: string;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  if (!(PAYMENT_METHODS as readonly string[]).includes(input.method)) throw new Error("Forma de pago no válida");
  return db.transaction(async (tx) => {
    const [order] = await tx.select().from(orders).where(eq(orders.id, input.orderId)).limit(1).for("update");
    if (!order) throw new Error("Orden no encontrada");
    if (input.actorRole !== "admin" && !input.viaAssignment && order.sellerId !== input.actorId) throw new Error("Unauthorized");
    if (order.status === "cancelled" || order.status === "refunded") throw new Error("No se puede cobrar una orden cancelada o reembolsada");
    if (order.paymentStatus === "paid") return { changed: false, order };
    await tx.update(orders).set({
      paymentStatus: "paid",
      paidMethod: input.method,
      paymentReference: input.reference?.trim() || null,
      paidAt: new Date(),
      paidBy: input.actorId,
    }).where(eq(orders.id, input.orderId));
    await tx.insert(notifications).values({
      recipientId: order.buyerId,
      type: "payment_received",
      title: `Pago de la orden #${order.id} registrado`,
      message: `Se registró el pago de ₲${Number(order.totalAmount).toLocaleString("es-PY")} de tu orden #${order.id}.`,
      orderId: order.id,
    });
    const [updated] = await tx.select().from(orders).where(eq(orders.id, input.orderId)).limit(1);
    return { changed: true, order: updated };
  });
}


// ---------------------------------------------------------------------------
// Listados paginados del panel del vendedor
// ---------------------------------------------------------------------------

type Paging = { page: number; pageSize: number };
// La base usa una colación binaria: se compara en minúsculas para no distinguir mayúsculas.
const containsText = (column: AnyColumn, text: string) => sql`lower(${column}) like ${likeValue(text.toLowerCase())}`;
const total = (rows: { count: unknown }[]) => Number(rows[0]?.count ?? 0);

export type ProductListQuery = Paging & {
  search?: string;
  status?: "all" | "active" | "inactive" | "low-stock";
  categoryId?: number;
  sort?: "recent" | "name" | "price-low" | "price-high" | "stock-low";
};

export async function listSellerProducts(sellerId: number, query: ProductListQuery): Promise<Paged<typeof products.$inferSelect>> {
  const db = await getDb();
  if (!db) return { items: [], total: 0, page: 1, pageSize: query.pageSize, pageCount: 1 };
  const conditions = [eq(products.sellerId, sellerId)];
  const search = query.search?.trim();
  if (search) conditions.push(or(containsText(products.name, search), containsText(products.sku, search))!);
  if (query.status === "active") conditions.push(eq(products.isActive, 1));
  if (query.status === "inactive") conditions.push(eq(products.isActive, 0));
  if (query.status === "low-stock") conditions.push(sql`coalesce(${products.stock}, 0) <= 5`);
  if (query.categoryId) conditions.push(eq(products.categoryId, query.categoryId));
  const where = and(...conditions);
  const count = await db.select({ count: sql<number>`count(*)` }).from(products).where(where);
  const window = pageWindow(total(count), query.page, query.pageSize);
  const stock = sql`coalesce(${products.stock}, 0)`;
  const order = query.sort === "name" ? [asc(products.name), desc(products.id)]
    : query.sort === "price-low" ? [asc(products.price), desc(products.id)]
    : query.sort === "price-high" ? [desc(products.price), desc(products.id)]
    : query.sort === "stock-low" ? [asc(stock), desc(products.id)]
    : [desc(products.id)];
  const items = await db.select().from(products).where(where).orderBy(...order).limit(window.pageSize).offset(window.offset);
  return { items, total: window.total, page: window.page, pageSize: window.pageSize, pageCount: window.pageCount };
}

/** Cifras de las tarjetas del panel: no dependen de la página ni de los filtros. */
export async function getSellerProductsSummary(sellerId: number) {
  const db = await getDb();
  if (!db) return { total: 0, active: 0, lowStock: 0 };
  const [row] = await db.select({
    total: sql<number>`count(*)`,
    active: sql<number>`coalesce(sum(case when ${products.isActive} = 1 then 1 else 0 end), 0)`,
    lowStock: sql<number>`coalesce(sum(case when ${products.isActive} = 1 and coalesce(${products.stock}, 0) <= 5 then 1 else 0 end), 0)`,
  }).from(products).where(eq(products.sellerId, sellerId));
  return { total: Number(row?.total ?? 0), active: Number(row?.active ?? 0), lowStock: Number(row?.lowStock ?? 0) };
}

export type OrderListQuery = { search?: string; status?: string };

function sellerOrderFilter(sellerId: number, query: OrderListQuery) {
  const conditions = [eq(orders.sellerId, sellerId)];
  if (query.status && query.status !== "all") conditions.push(eq(orders.status, query.status));
  const search = query.search?.trim();
  if (search) {
    conditions.push(or(sql`CAST(${orders.id} AS CHAR) LIKE ${likeValue(search)}`, containsText(orders.paymentMethod, search), containsText(orders.deliveryAddress, search))!);
  }
  return and(...conditions);
}

export async function listSellerOrders(sellerId: number, query: OrderListQuery & Paging): Promise<Paged<typeof orders.$inferSelect>> {
  const db = await getDb();
  if (!db) return { items: [], total: 0, page: 1, pageSize: query.pageSize, pageCount: 1 };
  const where = sellerOrderFilter(sellerId, query);
  const count = await db.select({ count: sql<number>`count(*)` }).from(orders).where(where);
  const window = pageWindow(total(count), query.page, query.pageSize);
  const items = await db.select().from(orders).where(where).orderBy(desc(orders.createdAt), desc(orders.id)).limit(window.pageSize).offset(window.offset);
  return { items, total: window.total, page: window.page, pageSize: window.pageSize, pageCount: window.pageCount };
}

/** Para exportar a CSV todo lo que coincide con el filtro (con un tope para no saturar el servidor). */
export async function exportSellerOrders(sellerId: number, query: OrderListQuery) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(orders).where(sellerOrderFilter(sellerId, query)).orderBy(desc(orders.createdAt), desc(orders.id)).limit(5000);
}

const inventoryColumns = () => ({
  id: products.id, name: products.name, sku: products.sku, stock: products.stock,
  lowStockThreshold: products.lowStockThreshold, isActive: products.isActive,
  reserved: sql<number>`coalesce((select sum(ir.quantity) from inventoryReservations ir where ir.productId = ${sql.raw("products.id")} and ir.status = 'active'), 0)`.mapWith(Number),
});

export async function listSellerInventory(sellerId: number, query: Paging & { search?: string }) {
  const db = await getDb();
  if (!db) return { items: [], total: 0, page: 1, pageSize: query.pageSize, pageCount: 1 };
  const conditions = [eq(products.sellerId, sellerId)];
  const search = query.search?.trim();
  if (search) conditions.push(or(containsText(products.name, search), containsText(products.sku, search))!);
  const where = and(...conditions);
  const count = await db.select({ count: sql<number>`count(*)` }).from(products).where(where);
  const window = pageWindow(total(count), query.page, query.pageSize);
  const items = await db.select(inventoryColumns()).from(products).where(where)
    .orderBy(sql`${products.stock} asc, ${products.name} asc`).limit(window.pageSize).offset(window.offset);
  return { items, total: window.total, page: window.page, pageSize: window.pageSize, pageCount: window.pageCount };
}

export async function getSellerInventorySummary(sellerId: number) {
  const db = await getDb();
  if (!db) return { skus: 0, lowStock: 0, activeReservations: 0 };
  const [stock] = await db.select({
    skus: sql<number>`count(*)`,
    lowStock: sql<number>`coalesce(sum(case when coalesce(${products.stock}, 0) <= coalesce(${products.lowStockThreshold}, 5) then 1 else 0 end), 0)`,
  }).from(products).where(eq(products.sellerId, sellerId));
  const reserved = await db.execute(sql`SELECT COUNT(*) AS count FROM inventoryReservations ir INNER JOIN products p ON p.id = ir.productId WHERE p.sellerId = ${sellerId} AND ir.status = 'active'`);
  return { skus: Number(stock?.skus ?? 0), lowStock: Number(stock?.lowStock ?? 0), activeReservations: Number(sqlRows(reserved)[0]?.count ?? 0) };
}

/** Reservas activas, la más reciente primero. */
export async function listSellerActiveReservations(sellerId: number, query: Paging) {
  const db = await getDb();
  if (!db) return { items: [], total: 0, page: 1, pageSize: query.pageSize, pageCount: 1 };
  const counted = await db.execute(sql`SELECT COUNT(*) AS count FROM inventoryReservations ir INNER JOIN products p ON p.id = ir.productId WHERE p.sellerId = ${sellerId} AND ir.status = 'active'`);
  const window = pageWindow(Number(sqlRows(counted)[0]?.count ?? 0), query.page, query.pageSize);
  const rows = await db.execute(sql`SELECT ir.id, ir.orderId, ir.productId, p.name AS productName, ir.quantity, ir.status, ir.createdAt FROM inventoryReservations ir INNER JOIN products p ON p.id = ir.productId WHERE p.sellerId = ${sellerId} AND ir.status = 'active' ORDER BY ir.id DESC LIMIT ${window.pageSize} OFFSET ${window.offset}`);
  return { items: sqlRows(rows) as { id: number; orderId: number; productId: number; productName: string; quantity: number; status: string }[], total: window.total, page: window.page, pageSize: window.pageSize, pageCount: window.pageCount };
}

export type CustomerListQuery = Paging & { search?: string; filter?: "all" | "orders" | "manual" };

/** Clientes de la tienda (pedidos + contactos propios), filtrados y paginados. */
export async function listSellerCustomers(sellerId: number, query: CustomerListQuery) {
  const all = await getSellerCustomers(sellerId);
  const needle = query.search?.trim().toLowerCase() ?? "";
  const matches = all.filter(customer => {
    const text = `${customer.name} ${customer.email ?? ""} ${customer.phone ?? ""} ${customer.city ?? ""}`.toLowerCase();
    const filter = query.filter ?? "all";
    return text.includes(needle) && (filter === "all" || (filter === "orders" ? customer.source === "order" : customer.source !== "order"));
  }).sort((a, b) => a.name.localeCompare(b.name, "es"));
  const window = pageWindow(matches.length, query.page, query.pageSize);
  return { items: matches.slice(window.offset, window.offset + window.pageSize), total: window.total, page: window.page, pageSize: window.pageSize, pageCount: window.pageCount };
}

// Descuentos por producto
/** Reemplaza price por el precio vigente y conserva el anterior en originalPrice. */
async function withDiscounts<T extends { price: number }>(rows: T[], productId: (row: T) => number) {
  type Priced = T & { originalPrice?: number; discountEndsAt?: Date };
  const db = await getDb();
  if (!db || rows.length === 0) return rows as Priced[];
  const found = await db.select().from(productDiscounts)
    .where(and(inArray(productDiscounts.productId, rows.map(productId)), eq(productDiscounts.isPaused, 0)));
  const now = Date.now();
  const active = new Map(found.filter(d => d.startsAt.getTime() <= now && d.endsAt.getTime() > now).map(d => [d.productId, d]));
  return rows.map((row): Priced => {
    const discount = active.get(productId(row));
    if (!discount) return row;
    const price = discountedPrice(row.price, discount.type, discount.value);
    return price === row.price ? row : { ...row, price, originalPrice: row.price, discountEndsAt: discount.endsAt };
  });
}

export async function getSellerDiscounts(sellerId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select({ ...getTableColumns(productDiscounts), productName: products.name, price: products.price })
    .from(productDiscounts).innerJoin(products, eq(products.id, productDiscounts.productId))
    .where(eq(productDiscounts.sellerId, sellerId)).orderBy(desc(productDiscounts.id));
}

export async function createProductDiscount(sellerId: number, input: { productId: number; type: DiscountType; value: number; startsAt: Date; endsAt: Date }) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  if (input.endsAt <= input.startsAt || input.endsAt.getTime() <= Date.now()) throw new Error("La fecha final debe ser futura y posterior al inicio");
  await db.transaction(async tx => {
    // El bloqueo del producto evita dos promociones superpuestas creadas a la vez.
    const [product] = await tx.select().from(products).where(and(eq(products.id, input.productId), eq(products.sellerId, sellerId))).for("update");
    if (!product) throw new Error("Producto no encontrado en tu tienda");
    if (input.type === "percent" && input.value > 90) throw new Error("El porcentaje máximo es 90");
    if (discountedPrice(product.price, input.type, input.value) >= product.price) throw new Error("El descuento debe dejar un precio mayor que cero y menor que el actual");
    const others = await tx.select().from(productDiscounts).where(eq(productDiscounts.productId, input.productId)).for("update");
    if (others.some(other => other.startsAt < input.endsAt && other.endsAt > input.startsAt)) throw new Error("Ese producto ya tiene un descuento en esas fechas");
    await tx.insert(productDiscounts).values({ ...input, sellerId });
  });
}

export async function setProductDiscountPaused(sellerId: number, id: number, paused: boolean) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(productDiscounts).set({ isPaused: paused ? 1 : 0 }).where(and(eq(productDiscounts.id, id), eq(productDiscounts.sellerId, sellerId)));
}

export async function deleteProductDiscount(sellerId: number, id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(productDiscounts).where(and(eq(productDiscounts.id, id), eq(productDiscounts.sellerId, sellerId)));
}
