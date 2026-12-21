CREATE TABLE IF NOT EXISTS `adminModulePermissions` (
  `id` int AUTO_INCREMENT PRIMARY KEY,
  `adminId` int NOT NULL,
  `module` varchar(50) NOT NULL,
  `canView` int NOT NULL DEFAULT 1,
  `canManage` int NOT NULL DEFAULT 0,
  `createdAt` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS `storeAdminPermissions` (
  `id` int AUTO_INCREMENT PRIMARY KEY,
  `adminId` int NOT NULL,
  `sellerId` int NOT NULL,
  `canView` int NOT NULL DEFAULT 1,
  `canManage` int NOT NULL DEFAULT 0,
  `createdAt` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
--> statement-breakpoint
ALTER TABLE `adminModulePermissions`
  ADD `canExport` int NOT NULL DEFAULT 0,
  ADD UNIQUE `adminModulePermissions_admin_module_idx` (`adminId`, `module`);
--> statement-breakpoint
ALTER TABLE `storeAdminPermissions`
  ADD UNIQUE `storeAdminPermissions_admin_store_idx` (`adminId`, `sellerId`);
