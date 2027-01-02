import { index, int, mysqlEnum, mysqlTable, text, timestamp, uniqueIndex, varchar, datetime } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin", "buyer", "seller", "driver"]).default("buyer").notNull(),
  adminLevel: varchar("adminLevel", { length: 30 }).default("analyst").notNull(),
  isBlocked: int("isBlocked").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Buyer profile table for additional buyer-specific information.
 */
export const buyerProfiles = mysqlTable("buyerProfiles", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().unique(),
  phone: varchar("phone", { length: 20 }),
  address: text("address"),
  city: varchar("city", { length: 100 }),
  country: varchar("country", { length: 100 }),
  gender: varchar("gender", { length: 30 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type BuyerProfile = typeof buyerProfiles.$inferSelect;
export type InsertBuyerProfile = typeof buyerProfiles.$inferInsert;

/**
 * Seller/MiPyME profile table for business-specific information.
 */
export const sellerProfiles = mysqlTable("sellerProfiles", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().unique(),
  businessName: varchar("businessName", { length: 255 }).notNull(),
  businessDescription: text("businessDescription"),
  businessCategory: varchar("businessCategory", { length: 100 }),
  phone: varchar("phone", { length: 20 }),
  email: varchar("email", { length: 320 }),
  address: text("address"),
  city: varchar("city", { length: 100 }),
  country: varchar("country", { length: 100 }),
  logoUrl: text("logoUrl"),
  bannerUrl: text("bannerUrl"),
  website: varchar("website", { length: 255 }),
  rating: int("rating").default(0),
  totalReviews: int("totalReviews").default(0),
  isVerified: int("isVerified").default(0),
  isBlocked: int("isBlocked").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type SellerProfile = typeof sellerProfiles.$inferSelect;
export type InsertSellerProfile = typeof sellerProfiles.$inferInsert;

/** Operational checkout and delivery rules configured independently by each seller. */
export const sellerStoreSettings = mysqlTable("sellerStoreSettings", {
  id: int("id").autoincrement().primaryKey(),
  sellerId: int("sellerId").notNull().unique(),
  currency: varchar("currency", { length: 10 }).default("PYG").notNull(),
  minimumOrderAmount: int("minimumOrderAmount").default(0).notNull(),
  shippingCost: int("shippingCost").default(0).notNull(),
  freeShippingThreshold: int("freeShippingThreshold").default(0).notNull(),
  deliveryEnabled: int("deliveryEnabled").default(1).notNull(),
  businessHours: varchar("businessHours", { length: 255 }),
  whatsapp: varchar("whatsapp", { length: 30 }),
  paymentMethods: varchar("paymentMethods", { length: 255 }).default("transferencia").notNull(),
  paymentAlias: varchar("paymentAlias", { length: 255 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type SellerStoreSettings = typeof sellerStoreSettings.$inferSelect;
export type InsertSellerStoreSettings = typeof sellerStoreSettings.$inferInsert;

/** Lightweight behavioral telemetry used for marketplace-level insights. */
export const analyticsEvents = mysqlTable("analyticsEvents", {
  id: int("id").autoincrement().primaryKey(),
  eventType: varchar("eventType", { length: 50 }).notNull(),
  userId: int("userId"),
  sellerId: int("sellerId"),
  productId: int("productId"),
  deviceType: varchar("deviceType", { length: 20 }),
  gender: varchar("gender", { length: 30 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type AnalyticsEvent = typeof analyticsEvents.$inferSelect;
export type InsertAnalyticsEvent = typeof analyticsEvents.$inferInsert;

export const adminActions = mysqlTable("adminActions", {
  id: int("id").autoincrement().primaryKey(),
  actorId: int("actorId").notNull(),
  action: varchar("action", { length: 50 }).notNull(),
  targetType: varchar("targetType", { length: 30 }).notNull(),
  targetId: int("targetId").notNull(),
  reason: text("reason"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type AdminAction = typeof adminActions.$inferSelect;
export type InsertAdminAction = typeof adminActions.$inferInsert;

/**
 * Product categories table.
 */
export const categories = mysqlTable("categories", {
  id: int("id").autoincrement().primaryKey(),
  sellerId: int("sellerId"),
  name: varchar("name", { length: 100 }).notNull(),
  description: text("description"),
  icon: varchar("icon", { length: 50 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Category = typeof categories.$inferSelect;
export type InsertCategory = typeof categories.$inferInsert;

/** Clientes propios de cada tienda, incluyendo contactos agregados manualmente o importados. */
export const sellerCustomers = mysqlTable("sellerCustomers", {
  id: int("id").autoincrement().primaryKey(),
  sellerId: int("sellerId").notNull(),
  buyerId: int("buyerId"),
  name: varchar("name", { length: 160 }).notNull(),
  email: varchar("email", { length: 320 }),
  phone: varchar("phone", { length: 30 }),
  address: text("address"),
  city: varchar("city", { length: 100 }),
  notes: text("notes"),
  source: varchar("source", { length: 30 }).default("manual").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type SellerCustomer = typeof sellerCustomers.$inferSelect;
export type InsertSellerCustomer = typeof sellerCustomers.$inferInsert;

/**
 * Products table for items sold by sellers.
 */
export const products = mysqlTable("products", {
  id: int("id").autoincrement().primaryKey(),
  sellerId: int("sellerId").notNull(),
  categoryId: int("categoryId").notNull(),
  sku: varchar("sku", { length: 100 }),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  unit: varchar("unit", { length: 50 }).default("unidad").notNull(),
  price: int("price").notNull(),
  stock: int("stock").default(0),
  lowStockThreshold: int("lowStockThreshold").default(5).notNull(),
  imageUrl: text("imageUrl"),
  rating: int("rating").default(0),
  totalReviews: int("totalReviews").default(0),
  isActive: int("isActive").default(1),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Product = typeof products.$inferSelect;
export type InsertProduct = typeof products.$inferInsert;

/** Catálogo de referencia global administrado por superadministradores. */
export const catalogProducts = mysqlTable("catalogProducts", {
  id: int("id").autoincrement().primaryKey(),
  categoryId: int("categoryId").notNull(),
  sku: varchar("sku", { length: 100 }),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  unit: varchar("unit", { length: 50 }).default("unidad").notNull(),
  imageUrl: text("imageUrl"),
  isActive: int("isActive").default(1).notNull(),
  createdBy: int("createdBy").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type CatalogProduct = typeof catalogProducts.$inferSelect;
export type InsertCatalogProduct = typeof catalogProducts.$inferInsert;

/**
 * Product reviews table.
 */
export const productReviews = mysqlTable("productReviews", {
  id: int("id").autoincrement().primaryKey(),
  productId: int("productId").notNull(),
  buyerId: int("buyerId").notNull(),
  rating: int("rating").notNull(),
  comment: text("comment"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type ProductReview = typeof productReviews.$inferSelect;
export type InsertProductReview = typeof productReviews.$inferInsert;

/**
 * Seller reviews table.
 */
export const sellerReviews = mysqlTable("sellerReviews", {
  id: int("id").autoincrement().primaryKey(),
  sellerId: int("sellerId").notNull(),
  buyerId: int("buyerId").notNull(),
  rating: int("rating").notNull(),
  comment: text("comment"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type SellerReview = typeof sellerReviews.$inferSelect;
export type InsertSellerReview = typeof sellerReviews.$inferInsert;

/**
 * Wishlist table for buyer favorites.
 */
export const wishlists = mysqlTable("wishlists", {
  id: int("id").autoincrement().primaryKey(),
  buyerId: int("buyerId").notNull(),
  productId: int("productId").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Wishlist = typeof wishlists.$inferSelect;
export type InsertWishlist = typeof wishlists.$inferInsert;

/**
 * Stores followed by buyers for quick access to preferred MiPyMEs.
 */
export const storeFollows = mysqlTable("storeFollows", {
  id: int("id").autoincrement().primaryKey(),
  buyerId: int("buyerId").notNull(),
  sellerId: int("sellerId").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type StoreFollow = typeof storeFollows.$inferSelect;
export type InsertStoreFollow = typeof storeFollows.$inferInsert;

/**
 * Shopping cart table.
 */
export const cartItems = mysqlTable("cartItems", {
  id: int("id").autoincrement().primaryKey(),
  buyerId: int("buyerId").notNull(),
  productId: int("productId").notNull(),
  quantity: int("quantity").default(1),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type CartItem = typeof cartItems.$inferSelect;
export type InsertCartItem = typeof cartItems.$inferInsert;

/**
 * Payment gateway configuration for sellers (PagoPar, Stripe, etc.)
 */
export const paymentGatewayConfigs = mysqlTable("paymentGatewayConfigs", {
  id: int("id").autoincrement().primaryKey(),
  sellerId: int("sellerId").notNull().unique(),
  gateway: varchar("gateway", { length: 50 }).notNull(),
  publicKey: text("publicKey").notNull(),
  privateKey: text("privateKey").notNull(),
  isActive: int("isActive").default(1),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type PaymentGatewayConfig = typeof paymentGatewayConfigs.$inferSelect;
export type InsertPaymentGatewayConfig = typeof paymentGatewayConfigs.$inferInsert;

/**
 * Orders table to track purchases.
 */
export const orders = mysqlTable("orders", {
  id: int("id").autoincrement().primaryKey(),
  buyerId: int("buyerId").notNull(),
  sellerId: int("sellerId").notNull(),
  idempotencyKey: varchar("idempotencyKey", { length: 128 }).notNull().unique(),
  subtotal: int("subtotal").notNull(),
  totalAmount: int("totalAmount").notNull(),
  status: varchar("status", { length: 50 }).default("pending"),
  paymentGateway: varchar("paymentGateway", { length: 50 }),
  paymentId: varchar("paymentId", { length: 255 }),
  pagoparTransactionHash: varchar("pagoparTransactionHash", { length: 255 }),
  discount: int("discount").default(0),
  shipping: int("shipping").default(0),
  deliveryAddress: text("deliveryAddress"),
  phone: varchar("phone", { length: 30 }),
  paymentMethod: varchar("paymentMethod", { length: 80 }),
  /** Estado del cobro: pending hasta que la tienda o el repartidor registra el pago. */
  paymentStatus: varchar("paymentStatus", { length: 20 }).default("pending").notNull(),
  /** Efectivo: monto con el que dice que pagará el cliente, para preparar el cambio. */
  cashTendered: int("cashTendered"),
  /** Forma de pago realmente usada al cobrar (puede diferir de la elegida). */
  paidMethod: varchar("paidMethod", { length: 80 }),
  paymentReference: varchar("paymentReference", { length: 120 }),
  paidAt: timestamp("paidAt"),
  paidBy: int("paidBy"),
  notes: text("notes"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Order = typeof orders.$inferSelect;
export type InsertOrder = typeof orders.$inferInsert;

/** Repartidores gestionados por una tienda para entregas locales. */
export const deliveryDrivers = mysqlTable("deliveryDrivers", {
  id: int("id").autoincrement().primaryKey(),
  sellerId: int("sellerId").notNull(),
  userId: int("userId"),
  /** Correo con el que la tienda invitó al repartidor; userId se completa cuando acepta. */
  email: varchar("email", { length: 320 }),
  name: varchar("name", { length: 160 }).notNull(),
  phone: varchar("phone", { length: 30 }).notNull(),
  vehicleType: varchar("vehicleType", { length: 40 }).default("motocicleta").notNull(),
  vehiclePlate: varchar("vehiclePlate", { length: 30 }),
  coverageDepartments: varchar("coverageDepartments", { length: 500 }),
  isAvailable: int("isAvailable").default(1).notNull(),
  isActive: int("isActive").default(1).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type DeliveryDriver = typeof deliveryDrivers.$inferSelect;
export type InsertDeliveryDriver = typeof deliveryDrivers.$inferInsert;

/** Transportadoras externas habilitadas para envíos interdepartamentales. */
export const shippingCarriers = mysqlTable("shippingCarriers", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 160 }).notNull(),
  phone: varchar("phone", { length: 30 }),
  trackingUrl: text("trackingUrl"),
  coverageDepartments: varchar("coverageDepartments", { length: 500 }),
  isActive: int("isActive").default(1).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type ShippingCarrier = typeof shippingCarriers.$inferSelect;
export type InsertShippingCarrier = typeof shippingCarriers.$inferInsert;

/** Asignación de una orden a un repartidor propio o a una transportadora. */
export const deliveryAssignments = mysqlTable("deliveryAssignments", {
  id: int("id").autoincrement().primaryKey(),
  orderId: int("orderId").notNull().unique(),
  sellerId: int("sellerId").notNull(),
  deliveryType: varchar("deliveryType", { length: 30 }).notNull(),
  driverId: int("driverId"),
  carrierId: int("carrierId"),
  status: varchar("status", { length: 30 }).default("notified").notNull(),
  trackingCode: varchar("trackingCode", { length: 120 }),
  notifiedAt: timestamp("notifiedAt"),
  acceptedAt: timestamp("acceptedAt"),
  pickedUpAt: timestamp("pickedUpAt"),
  deliveredAt: timestamp("deliveredAt"),
  notes: text("notes"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type DeliveryAssignment = typeof deliveryAssignments.$inferSelect;
export type InsertDeliveryAssignment = typeof deliveryAssignments.$inferInsert;

/**
 * Order items table to track individual products in an order.
 */
/** Descuento de una tienda sobre un producto. El estado se deduce de las fechas (UTC) y de isPaused. */
export const productDiscounts = mysqlTable("productDiscounts", {
  id: int("id").autoincrement().primaryKey(),
  sellerId: int("sellerId").notNull(),
  productId: int("productId").notNull(),
  type: mysqlEnum("type", ["percent", "fixed"]).notNull(),
  value: int("value").notNull(),
  startsAt: datetime("startsAt").notNull(),
  endsAt: datetime("endsAt").notNull(),
  isPaused: int("isPaused").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const orderItems = mysqlTable("orderItems", {
  id: int("id").autoincrement().primaryKey(),
  orderId: int("orderId").notNull(),
  productId: int("productId").notNull(),
  quantity: int("quantity").notNull(),
  priceAtPurchase: int("priceAtPurchase").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type OrderItem = typeof orderItems.$inferSelect;
export type InsertOrderItem = typeof orderItems.$inferInsert;

/** Immutable order transition log used for authorization and operational auditing. */
export const orderStatusHistory = mysqlTable("orderStatusHistory", {
  id: int("id").autoincrement().primaryKey(),
  orderId: int("orderId").notNull(),
  fromStatus: varchar("fromStatus", { length: 50 }),
  toStatus: varchar("toStatus", { length: 50 }).notNull(),
  actorId: int("actorId").notNull(),
  note: text("note"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type OrderStatusHistory = typeof orderStatusHistory.$inferSelect;
export type InsertOrderStatusHistory = typeof orderStatusHistory.$inferInsert;

/** Stock ledger. A unique operation key makes reservation/release idempotent. */
export const inventoryMovements = mysqlTable("inventoryMovements", {
  id: int("id").autoincrement().primaryKey(),
  productId: int("productId").notNull(),
  orderId: int("orderId"),
  movementType: varchar("movementType", { length: 30 }).notNull(),
  quantity: int("quantity").notNull(),
  operationKey: varchar("operationKey", { length: 160 }).notNull().unique(),
  reason: text("reason"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type InventoryMovement = typeof inventoryMovements.$inferSelect;
export type InsertInventoryMovement = typeof inventoryMovements.$inferInsert;

/** Reservas auditables asociadas a órdenes; el stock físico ya se descuenta atómicamente al crear la orden. */
export const inventoryReservations = mysqlTable("inventoryReservations", {
  id: int("id").autoincrement().primaryKey(),
  productId: int("productId").notNull(),
  orderId: int("orderId").notNull(),
  quantity: int("quantity").notNull(),
  status: varchar("status", { length: 20 }).default("active").notNull(),
  operationKey: varchar("operationKey", { length: 180 }).notNull().unique(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  releasedAt: timestamp("releasedAt"),
});

export type InventoryReservation = typeof inventoryReservations.$inferSelect;
export type InsertInventoryReservation = typeof inventoryReservations.$inferInsert;

/** In-app notifications for buyers, sellers and future operational roles. */
export const notifications = mysqlTable("notifications", {
  id: int("id").autoincrement().primaryKey(),
  recipientId: int("recipientId").notNull(),
  type: varchar("type", { length: 50 }).notNull(),
  title: varchar("title", { length: 180 }).notNull(),
  message: text("message").notNull(),
  orderId: int("orderId"),
  readAt: timestamp("readAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, (table) => ({
  recipientCreatedIdx: index("notifications_recipient_created_idx").on(table.recipientId, table.createdAt),
}));

export type Notification = typeof notifications.$inferSelect;
export type InsertNotification = typeof notifications.$inferInsert;

/** Custom permissions that override the default administrative level per module. */
export const adminModulePermissions = mysqlTable("adminModulePermissions", {
  id: int("id").autoincrement().primaryKey(),
  adminId: int("adminId").notNull(),
  module: varchar("module", { length: 50 }).notNull(),
  canView: int("canView").default(1).notNull(),
  canManage: int("canManage").default(0).notNull(),
  canExport: int("canExport").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => ({
  adminModuleUnique: uniqueIndex("adminModulePermissions_admin_module_idx").on(table.adminId, table.module),
}));

export type AdminModulePermission = typeof adminModulePermissions.$inferSelect;
export type InsertAdminModulePermission = typeof adminModulePermissions.$inferInsert;

/** Store-level access grants for administrators managing MiPyME operations. */
export const storeAdminPermissions = mysqlTable("storeAdminPermissions", {
  id: int("id").autoincrement().primaryKey(),
  adminId: int("adminId").notNull(),
  sellerId: int("sellerId").notNull(),
  canView: int("canView").default(1).notNull(),
  canManage: int("canManage").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => ({
  adminStoreUnique: uniqueIndex("storeAdminPermissions_admin_store_idx").on(table.adminId, table.sellerId),
}));

export type StoreAdminPermission = typeof storeAdminPermissions.$inferSelect;
export type InsertStoreAdminPermission = typeof storeAdminPermissions.$inferInsert;

/** Cobros de suscripción que las tiendas pagan a la plataforma. */
export const subscriptionPayments = mysqlTable("subscriptionPayments", {
  id: int("id").autoincrement().primaryKey(),
  sellerId: int("sellerId").notNull(),
  plan: mysqlEnum("plan", ["pro", "empresarial"]).notNull(),
  amount: int("amount").notNull(),
  method: varchar("method", { length: 80 }).notNull(),
  reference: varchar("reference", { length: 80 }).notNull().unique(),
  status: mysqlEnum("status", ["pending", "approved", "rejected"]).default("pending").notNull(),
  notes: text("notes"),
  periodEnd: datetime("periodEnd"),
  reviewedBy: int("reviewedBy"),
  reviewedAt: datetime("reviewedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});
