CREATE TABLE `sellerCustomers` (
	`id` int AUTO_INCREMENT NOT NULL,
	`sellerId` int NOT NULL,
	`buyerId` int,
	`name` varchar(160) NOT NULL,
	`email` varchar(320),
	`phone` varchar(30),
	`address` text,
	`city` varchar(100),
	`notes` text,
	`source` varchar(30) NOT NULL DEFAULT 'manual',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `sellerCustomers_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `categories` DROP INDEX `categories_name_unique`;--> statement-breakpoint
ALTER TABLE `categories` ADD `sellerId` int;