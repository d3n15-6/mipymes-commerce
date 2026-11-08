CREATE TABLE `adminActions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`actorId` int NOT NULL,
	`action` varchar(50) NOT NULL,
	`targetType` varchar(30) NOT NULL,
	`targetId` int NOT NULL,
	`reason` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `adminActions_id` PRIMARY KEY(`id`)
);
