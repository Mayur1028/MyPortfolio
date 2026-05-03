/*
  Warnings:

  - You are about to drop the column `bio` on the `profile` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "profile" DROP COLUMN "bio",
ADD COLUMN     "aboutBio" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "aboutHighlights" TEXT NOT NULL DEFAULT '[]',
ADD COLUMN     "heroBio" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "servicesText" TEXT NOT NULL DEFAULT 'Open to freelance, full-time & long-term collaborations';
