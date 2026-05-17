-- AlterTable
ALTER TABLE "projects" ADD COLUMN     "previewImages" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "videoUrl" TEXT;
