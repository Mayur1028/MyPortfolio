/*
  Warnings:

  - You are about to drop the column `colorFrom` on the `skill_categories` table. All the data in the column will be lost.
  - You are about to drop the column `colorTo` on the `skill_categories` table. All the data in the column will be lost.
  - Added the required column `colorKey` to the `skill_categories` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "skill_categories" DROP COLUMN "colorFrom",
DROP COLUMN "colorTo",
ADD COLUMN     "colorKey" TEXT NOT NULL;
