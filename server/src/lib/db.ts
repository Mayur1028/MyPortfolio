import { execSync } from "child_process";
import { Client } from "pg";
import prisma from "./prisma";

// ─────────────────────────────────────────────────────────────────
// parseDatabaseUrl
//
// Extracts connection parts from DATABASE_URL so we can connect
// to the default "postgres" database first and create our DB if
// it doesn't exist yet.
// ─────────────────────────────────────────────────────────────────

function parseDatabaseUrl(url: string) {
  // postgresql://USER:PASSWORD@HOST:PORT/DBNAME?schema=public
  const match = url.match(
    /postgresql:\/\/([^:]+):([^@]+)@([^:]+):(\d+)\/([^?]+)/,
  );
  if (!match) {
    throw new Error(
      "Invalid DATABASE_URL format.\n" +
        "Expected: postgresql://USER:PASSWORD@HOST:PORT/DBNAME?schema=public",
    );
  }
  return {
    user: match[1],
    password: match[2],
    host: match[3],
    port: parseInt(match[4]),
    database: match[5],
  };
}

// ─────────────────────────────────────────────────────────────────
// ensureDatabaseExists
//
// Connects to the default "postgres" system database (which always
// exists) and runs CREATE DATABASE if our target DB is missing.
// Safe to call every time — IF NOT EXISTS means it's a no-op when
// the DB already exists.
// ─────────────────────────────────────────────────────────────────

async function ensureDatabaseExists(): Promise<void> {
  const dbUrl = process.env.DATABASE_URL;

  if (!dbUrl) {
    console.error("❌ DATABASE_URL is not set in your .env file");
    process.exit(1);
  }

  const { user, password, host, port, database } = parseDatabaseUrl(dbUrl);

  // Connect to the default "postgres" DB — this always exists
  const client = new Client({
    user,
    password,
    host,
    port,
    database: "postgres",
    connectionTimeoutMillis: 5000,
  });

  try {
    await client.connect();

    // Check if our target database already exists
    const result = await client.query(
      `SELECT 1 FROM pg_database WHERE datname = $1`,
      [database],
    );

    if (result.rowCount === 0) {
      // Database doesn't exist — create it
      const safeName = database.replace(/[^a-zA-Z0-9_]/g, "");
      await client.query(`CREATE DATABASE "${safeName}"`);
      console.log(`✅ Database "${safeName}" created`);
    } else {
      console.log(`✅ Database "${database}" already exists`);
    }
  } catch (err: any) {
    if (err.code === "ECONNREFUSED") {
      console.error("❌ Cannot reach PostgreSQL server.");
      console.error(`   Tried to connect to ${host}:${port}`);
      console.error("   Make sure PostgreSQL is running in pgAdmin.\n");
    } else if (err.code === "28P01") {
      console.error("❌ Authentication failed.");
      console.error("   Check your username and password in DATABASE_URL\n");
    } else {
      console.error("❌ Failed to ensure database exists:\n", err.message);
    }
    process.exit(1);
  } finally {
    await client.end();
  }
}

// ─────────────────────────────────────────────────────────────────
// connectDB
//
// Called once at server startup. Does three things:
//   1. Pings Postgres — if unreachable, exits with a clear error
//   2. Runs `prisma migrate deploy` — creates the DB + all tables
//      if they don't exist yet. If they already exist, it's a no-op.
//   3. Confirms connection with a final test query
//
// "migrate deploy" (not "migrate dev") is used here because:
//   - It works in both development and production
//   - It never prompts for input (safe for auto-run)
//   - It only applies pending migrations, never rolls back
// ─────────────────────────────────────────────────────────────────

export async function connectDB(): Promise<void> {
  console.log("\n📦 Connecting to database...");
  await ensureDatabaseExists();

  // ── Step 1: Test raw TCP connectivity ──────────────────────────
  try {
    await prisma.$connect();
    console.log("✅ Prisma connected to PostgreSQL");
  } catch (err) {
    console.error("❌ Could not connect to PostgreSQL.");
    console.error("   Check that:");
    console.error("   • PostgreSQL / pgAdmin is running");
    console.error("   • DATABASE_URL in .env is correct");
    console.error("   • The database user has CREATE privileges\n");
    console.error(err);
    process.exit(1);
  }

  // ── Step 2: Run migrations (creates tables if not exist) ────────
  try {
    console.log("🔄 Running Prisma migrations...");
    execSync("npx prisma migrate deploy", {
      stdio: "inherit", // stream migration output to terminal
      env: process.env,
    });
    console.log("✅ Database schema is up to date");
  } catch (err) {
    console.error("❌ Migration failed.");
    console.error("   If this is your first run, make sure you have");
    console.error("   run: npx prisma migrate dev --name init\n");
    console.error(err);
    process.exit(1);
  }

  // ── Step 3: Sanity-check query ──────────────────────────────────
  try {
    await prisma.$queryRaw`SELECT 1`;
    console.log("✅ Database is ready\n");
  } catch (err) {
    console.error("❌ Database health check failed after migration\n");
    console.error(err);
    process.exit(1);
  }
}

// ─────────────────────────────────────────────────────────────────
// disconnectDB
//
// Cleanly closes the Prisma connection pool.
// Called when the process receives SIGINT / SIGTERM.
// ─────────────────────────────────────────────────────────────────

export async function disconnectDB(): Promise<void> {
  await prisma.$disconnect();
  console.log("🔌 Database disconnected");
}
