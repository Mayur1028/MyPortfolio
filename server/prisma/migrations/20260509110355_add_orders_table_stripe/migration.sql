/*
  Warnings:

  - You are about to drop the column `provider` on the `orders` table. All the data in the column will be lost.
  - You are about to alter the column `amount` on the `orders` table. The data in that column could be lost. The data in that column will be cast from `DoublePrecision` to `Integer`.

*/
-- AlterTable
ALTER TABLE "orders" DROP COLUMN "provider",
ALTER COLUMN "amount" SET DATA TYPE INTEGER,
ALTER COLUMN "currency" SET DEFAULT 'usd';
