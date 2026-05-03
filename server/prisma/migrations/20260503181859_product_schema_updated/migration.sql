/*
  Warnings:

  - You are about to drop the column `description` on the `products` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "products" DROP COLUMN "description",
ADD COLUMN     "demoUrl" TEXT,
ADD COLUMN     "docsUrl" TEXT,
ADD COLUMN     "lastUpdated" TIMESTAMP(3),
ADD COLUMN     "licenseType" TEXT NOT NULL DEFAULT 'Commercial',
ADD COLUMN     "longDescription" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "previewImages" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "requirements" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "shortDescription" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "supportedPlatforms" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "techStack" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "version" TEXT;
