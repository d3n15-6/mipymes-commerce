-- Se puede ejecutar más de una vez sin duplicar tablas.
-- Delivery management: repartidores propios, transportadoras nacionales y asignaciones.
-- Esta migración es aditiva y debe aplicarse con revisión previa en cada entorno.
ALTER TABLE `users` MODIFY COLUMN `role` enum('user','admin','buyer','seller','driver') NOT NULL DEFAULT 'buyer';
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS `deliveryDrivers` (
  `id` int AUTO_INCREMENT NOT NULL,
  `sellerId` int NOT NULL,
  `userId` int,
  `name` varchar(160) NOT NULL,
  `phone` varchar(30) NOT NULL,
  `vehicleType` varchar(40) NOT NULL DEFAULT 'motocicleta',
  `vehiclePlate` varchar(30),
  `coverageDepartments` varchar(500),
  `isAvailable` int NOT NULL DEFAULT 1,
  `isActive` int NOT NULL DEFAULT 1,
  `createdAt` timestamp NOT NULL DEFAULT (now()),
  `updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT `deliveryDrivers_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS `shippingCarriers` (
  `id` int AUTO_INCREMENT NOT NULL,
  `name` varchar(160) NOT NULL,
  `phone` varchar(30),
  `trackingUrl` text,
  `coverageDepartments` varchar(500),
  `isActive` int NOT NULL DEFAULT 1,
  `createdAt` timestamp NOT NULL DEFAULT (now()),
  `updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT `shippingCarriers_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS `deliveryAssignments` (
  `id` int AUTO_INCREMENT NOT NULL,
  `orderId` int NOT NULL,
  `sellerId` int NOT NULL,
  `deliveryType` varchar(30) NOT NULL,
  `driverId` int,
  `carrierId` int,
  `status` varchar(30) NOT NULL DEFAULT 'notified',
  `trackingCode` varchar(120),
  `notifiedAt` timestamp,
  `acceptedAt` timestamp,
  `pickedUpAt` timestamp,
  `deliveredAt` timestamp,
  `notes` text,
  `createdAt` timestamp NOT NULL DEFAULT (now()),
  `updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT `deliveryAssignments_id` PRIMARY KEY(`id`),
  CONSTRAINT `deliveryAssignments_orderId_unique` UNIQUE(`orderId`)
);
