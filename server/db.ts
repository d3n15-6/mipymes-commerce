import { eq, and, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, buyerProfiles, InsertBuyerProfile, sellerProfiles, InsertSellerProfile, products, InsertProduct, categories, InsertCategory, productReviews, InsertProductReview, wishlists, InsertWishlist, storeFollows, cartItems, InsertCartItem, paymentGatewayConfigs, InsertPaymentGatewayConfig, orders, InsertOrder, orderItems, InsertOrderItem } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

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
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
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
  return await db.select().from(categories);
}

export async function getProductsBySeller(sellerId: number) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(products).where(and(eq(products.sellerId, sellerId), eq(products.isActive, 1)));
}

export async function getPublicSellerStore(sellerId: number) {
  const [profile, sellerProducts] = await Promise.all([
    getSellerProfile(sellerId),
    getProductsBySeller(sellerId),
  ]);

  if (!profile) return undefined;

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
  const profiles = await db.select().from(sellerProfiles);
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
  return await db.select().from(products).where(and(eq(products.categoryId, categoryId), eq(products.isActive, 1)));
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

// Cart queries
export async function getCartItems(buyerId: number) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(cartItems).where(eq(cartItems.buyerId, buyerId));
}

export async function addToCart(buyerId: number, productId: number, quantity: number = 1) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.insert(cartItems).values({ buyerId, productId, quantity });
}

export async function updateCartItem(cartItemId: number, quantity: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(cartItems).set({ quantity }).where(eq(cartItems.id, cartItemId));
}

export async function removeFromCart(cartItemId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  // Note: Drizzle doesn't have a delete method in this version, so we'll use raw query
  // For now, we'll just mark it as deleted or handle it differently
}

// Wishlist queries
export async function getWishlistItems(buyerId: number) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(wishlists).where(eq(wishlists.buyerId, buyerId));
}

export async function addToWishlist(buyerId: number, productId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.insert(wishlists).values({ buyerId, productId });
}

// TODO: add feature queries here as your schema grows.

// Payment Gateway Configuration queries
export async function getPaymentConfig(sellerId: number) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.select().from(paymentGatewayConfigs).where(eq(paymentGatewayConfigs.sellerId, sellerId)).limit(1);
  return result.length > 0 ? result[0] : null;
}

export async function createPaymentConfig(sellerId: number, config: Omit<InsertPaymentGatewayConfig, 'sellerId'>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.insert(paymentGatewayConfigs).values({ ...config, sellerId } as InsertPaymentGatewayConfig);
}

export async function updatePaymentConfig(sellerId: number, config: Partial<Omit<InsertPaymentGatewayConfig, 'sellerId'>>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(paymentGatewayConfigs).set(config as any).where(eq(paymentGatewayConfigs.sellerId, sellerId));
}

// Orders queries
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

export async function updateOrderStatus(orderId: number, status: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(orders).set({ status }).where(eq(orders.id, orderId));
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
