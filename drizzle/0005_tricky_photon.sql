CREATE TABLE `analyticsEvents` (
	`id` int AUTO_INCREMENT NOT NULL,
	`eventType` varchar(50) NOT NULL,
	`userId` int,
	`sellerId` int,
	`productId` int,
	`deviceType` varchar(20),
	`gender` varchar(30),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `analyticsEvents_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `buyerProfiles` ADD `gender` varchar(30);--> statement-breakpoint
ALTER TABLE `sellerProfiles` ADD `isBlocked` int DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE `users` ADD `isBlocked` int DEFAULT 0 NOT NULL;