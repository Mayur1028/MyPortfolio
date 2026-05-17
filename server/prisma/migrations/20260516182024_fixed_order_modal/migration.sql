-- AlterTable
ALTER TABLE "orders" ADD COLUMN     "provider" TEXT NOT NULL DEFAULT 'razorpay',
ADD COLUMN     "providerSignature" TEXT,
ALTER COLUMN "currency" SET DEFAULT 'inr';
