/*
  Warnings:

  - You are about to drop the column `image` on the `banner` table. All the data in the column will be lost.
  - You are about to drop the column `link` on the `banner` table. All the data in the column will be lost.
  - You are about to alter the column `position` on the `banner` table. The data in that column could be lost. The data in that column will be cast from `VarChar(191)` to `Int`.
  - Added the required column `imageUrl` to the `Banner` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE `banner` DROP COLUMN `image`,
    DROP COLUMN `link`,
    ADD COLUMN `imageUrl` VARCHAR(191) NOT NULL,
    ADD COLUMN `linkUrl` VARCHAR(191) NULL,
    MODIFY `position` INTEGER NOT NULL DEFAULT 1;

-- CreateIndex
CREATE INDEX `Product_name_idx` ON `Product`(`name`);
