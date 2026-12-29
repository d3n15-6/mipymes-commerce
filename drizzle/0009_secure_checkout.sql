-- Fase 1: checkout seguro e inventario para el piloto adaptado.
-- La migración es deliberadamente aditiva y conserva órdenes existentes.

CREATE TABLE IF NOT EXISTS `sellerStoreSettings` (
  `id` int AUTO_INCREMENT PRIMARY KEY,
  `sellerId` int NOT NULL UNIQUE,
  `currency` varchar(10) NOT NULL DEFAULT 'PYG',
  `minimumOrderAmount` int NOT NULL DEFAULT 0,
  `shippingCost` int NOT NULL DEFAULT 0,
  `freeShippingThreshold` int NOT NULL DEFAULT 0,
  `deliveryEnabled` int NOT NULL DEFAULT 1,
  `businessHours` varchar(255),
  `whatsapp` varchar(30),
  `paymentMethods` varchar(255) NOT NULL DEFAULT 'transferencia',
  `paymentAlias` varchar(255),
  `createdAt` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
--> statement-breakpoint
ALTER TABLE `products`
  ADD COLUMN `sku` varchar(100) NULL,
  ADD COLUMN `unit` varchar(50) NOT NULL DEFAULT 'unidad';
--> statement-breakpoint
ALTER TABLE `orders`
  ADD COLUMN `idempotencyKey` varchar(128) NULL,
  ADD COLUMN `subtotal` int NOT NULL DEFAULT 0,
  ADD COLUMN `deliveryAddress` text NULL,
  ADD COLUMN `phone` varchar(30) NULL,
  ADD COLUMN `paymentMethod` varchar(80) NULL;
--> statement-breakpoint
UPDATE `orders`
SET `idempotencyKey` = CONCAT('legacy-', `id`),
    `subtotal` = GREATEST(`totalAmount` - COALESCE(`shipping`, 0), 0)
WHERE `idempotencyKey` IS NULL;
--> statement-breakpoint
ALTER TABLE `orders`
  MODIFY COLUMN `idempotencyKey` varchar(128) NOT NULL;
--> statement-breakpoint
ALTER TABLE `orders`
  ADD UNIQUE KEY `orders_idempotencyKey_unique` (`idempotencyKey`);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS `orderStatusHistory` (
  `id` int AUTO_INCREMENT PRIMARY KEY,
  `orderId` int NOT NULL,
  `fromStatus` varchar(50) NULL,
  `toStatus` varchar(50) NOT NULL,
  `actorId` int NOT NULL,
  `note` text NULL,
  `createdAt` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS `inventoryMovements` (
  `id` int AUTO_INCREMENT PRIMARY KEY,
  `productId` int NOT NULL,
  `orderId` int NULL,
  `movementType` varchar(30) NOT NULL,
  `quantity` int NOT NULL,
  `operationKey` varchar(160) NOT NULL UNIQUE,
  `createdAt` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
);
