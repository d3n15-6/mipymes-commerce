-- Conserva el motivo de los ajustes manuales en el ledger de inventario.
ALTER TABLE `inventoryMovements` ADD COLUMN `reason` text;
