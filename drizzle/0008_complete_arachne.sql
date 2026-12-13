ALTER TABLE `adminModulePermissions`
  ADD `canExport` int NOT NULL DEFAULT 0,
  ADD UNIQUE `adminModulePermissions_admin_module_idx` (`adminId`, `module`);
--> statement-breakpoint
ALTER TABLE `storeAdminPermissions`
  ADD UNIQUE `storeAdminPermissions_admin_store_idx` (`adminId`, `sellerId`);
