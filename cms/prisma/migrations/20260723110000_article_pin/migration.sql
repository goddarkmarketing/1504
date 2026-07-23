-- AlterTable
ALTER TABLE `articles` ADD COLUMN `isPinned` BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE `articles` ADD COLUMN `pinnedAt` DATETIME(3) NULL;

-- CreateIndex
CREATE INDEX `articles_kind_isPinned_pinnedAt_idx` ON `articles`(`kind`, `isPinned`, `pinnedAt`);
