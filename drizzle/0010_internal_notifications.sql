-- Fase 22: notificaciones internas para compradores y vendedores.
-- Migración aditiva: conserva usuarios, órdenes y datos existentes.

CREATE TABLE IF NOT EXISTS `notifications` (
  `id` int AUTO_INCREMENT PRIMARY KEY,
  `recipientId` int NOT NULL,
  `type` varchar(50) NOT NULL,
  `title` varchar(180) NOT NULL,
  `message` text NOT NULL,
  `orderId` int NULL,
  `readAt` timestamp NULL,
  `createdAt` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY `notifications_recipient_created_idx` (`recipientId`, `createdAt`)
);
