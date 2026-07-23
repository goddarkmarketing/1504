-- AlterTable
ALTER TABLE `articles` ADD COLUMN `kind` ENUM('ARTICLE', 'NEWS') NOT NULL DEFAULT 'ARTICLE';

-- CreateIndex
CREATE INDEX `articles_kind_status_idx` ON `articles`(`kind`, `status`);
