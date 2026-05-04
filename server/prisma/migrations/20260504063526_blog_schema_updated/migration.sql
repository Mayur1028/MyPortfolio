/*
  Warnings:

  - You are about to drop the column `imageUrl` on the `blog_posts` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "blog_posts" DROP COLUMN "imageUrl",
ADD COLUMN     "authorAvatar" TEXT,
ADD COLUMN     "authorName" TEXT,
ADD COLUMN     "authorTitle" TEXT,
ADD COLUMN     "coverImage" TEXT,
ADD COLUMN     "likes" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "metaDescription" TEXT,
ADD COLUMN     "metaTitle" TEXT,
ADD COLUMN     "sectionImages" TEXT NOT NULL DEFAULT '[]',
ADD COLUMN     "tags" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "views" INTEGER NOT NULL DEFAULT 0;
