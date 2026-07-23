-- AlterTable
ALTER TABLE `categories` ADD COLUMN `group` ENUM('LIFE', 'NONLIFE') NULL;

-- CreateIndex
CREATE INDEX `categories_type_group_idx` ON `categories`(`type`, `group`);
