CREATE TABLE `catalogProducts` (
	`id` int AUTO_INCREMENT NOT NULL,
	`categoryId` int NOT NULL,
	`sku` varchar(100),
	`name` varchar(255) NOT NULL,
	`description` text,
	`unit` varchar(50) NOT NULL DEFAULT 'unidad',
	`imageUrl` text,
	`isActive` int NOT NULL DEFAULT 1,
	`createdBy` int NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `catalogProducts_id` PRIMARY KEY(`id`)
);
