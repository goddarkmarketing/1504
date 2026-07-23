-- AlterTable
ALTER TABLE `plans` ADD COLUMN `isPinned` BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE `plans` ADD COLUMN `pinnedAt` DATETIME(3) NULL;

-- CreateIndex
CREATE INDEX `plans_isPinned_pinnedAt_idx` ON `plans`(`isPinned`, `pinnedAt`);
