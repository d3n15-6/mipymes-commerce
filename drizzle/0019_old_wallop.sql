CREATE TABLE `productDiscounts` (
	`id` int AUTO_INCREMENT NOT NULL,
	`sellerId` int NOT NULL,
	`productId` int NOT NULL,
	`type` enum('percent','fixed') NOT NULL,
	`value` int NOT NULL,
	`startsAt` datetime NOT NULL,
	`endsAt` datetime NOT NULL,
	`isPaused` int NOT NULL DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `productDiscounts_id` PRIMARY KEY(`id`)
);
