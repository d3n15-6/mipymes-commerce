ALTER TABLE `orders` ADD `paymentStatus` varchar(20) DEFAULT 'pending' NOT NULL;--> statement-breakpoint
ALTER TABLE `orders` ADD `cashTendered` int;--> statement-breakpoint
ALTER TABLE `orders` ADD `paidMethod` varchar(80);--> statement-breakpoint
ALTER TABLE `orders` ADD `paymentReference` varchar(120);--> statement-breakpoint
ALTER TABLE `orders` ADD `paidAt` timestamp;--> statement-breakpoint
ALTER TABLE `orders` ADD `paidBy` int;