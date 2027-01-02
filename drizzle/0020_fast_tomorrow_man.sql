CREATE TABLE `subscriptionPayments` (
	`id` int AUTO_INCREMENT NOT NULL,
	`sellerId` int NOT NULL,
	`plan` enum('pro','empresarial') NOT NULL,
	`amount` int NOT NULL,
	`method` varchar(80) NOT NULL,
	`reference` varchar(80) NOT NULL,
	`status` enum('pending','approved','rejected') NOT NULL DEFAULT 'pending',
	`notes` text,
	`periodEnd` datetime,
	`reviewedBy` int,
	`reviewedAt` datetime,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `subscriptionPayments_id` PRIMARY KEY(`id`),
	CONSTRAINT `subscriptionPayments_reference_unique` UNIQUE(`reference`)
);
