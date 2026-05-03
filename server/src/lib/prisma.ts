import { PrismaClient } from "@prisma/client";

// ─────────────────────────────────────────────────────────────────
// Prisma Client Singleton
//
// In development, Next.js / Node hot-reload creates a new module
// instance on every file change. Without this pattern every reload
// would open a fresh DB connection pool and you'd exhaust Postgres
// connections quickly.
//
// Solution: attach the client to `globalThis` in development so it
// survives hot-reloads. In production we just create one instance
// normally (the process never reloads).
// ─────────────────────────────────────────────────────────────────

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log:
      process.env.NODE_ENV === "development"
        ? ["query", "error", "warn"]
        : ["error"],
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}

export default prisma;
