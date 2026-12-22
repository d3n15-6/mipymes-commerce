-- Administración avanzada del inventario: umbrales y reservas auditables.
ALTER TABLE `products` ADD COLUMN `lowStockThreshold` int NOT NULL DEFAULT 5;
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS `inventoryReservations` (
  `id` int AUTO_INCREMENT NOT NULL,
  `productId` int NOT NULL,
  `orderId` int NOT NULL,
  `quantity` int NOT NULL,
  `status` varchar(20) NOT NULL DEFAULT 'active',
  `operationKey` varchar(180) NOT NULL,
  `createdAt` timestamp NOT NULL DEFAULT (now()),
  `releasedAt` timestamp,
  CONSTRAINT `inventoryReservations_id` PRIMARY KEY(`id`),
  CONSTRAINT `inventoryReservations_operationKey_unique` UNIQUE(`operationKey`)
);
