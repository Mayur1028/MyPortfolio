import "dotenv/config";
import app from "./app";
import { connectDB, disconnectDB } from "./lib/db";

const PORT = process.env.PORT || 4000;

// ─────────────────────────────────────────────────────────────────
// Bootstrap
//
// Order matters:
//   1. Connect DB + run migrations  (exit if this fails)
//   2. Start Express server         (only after DB is ready)
// ─────────────────────────────────────────────────────────────────

async function bootstrap() {
  try {
    // 1. Database
    await connectDB();

    // 2. HTTP server
    const server = app.listen(PORT, () => {
      console.log("─────────────────────────────────────");
      console.log(`🚀 Server running on http://localhost:${PORT}`);
      console.log(`🌍 Environment : ${process.env.NODE_ENV || "development"}`);
      console.log(
        `🔗 Frontend    : ${process.env.CLIENT_URL || "http://localhost:5173"}`,
      );
      console.log(`❤️  Health      : http://localhost:${PORT}/health`);
      console.log("─────────────────────────────────────\n");
    });

    // ── Graceful Shutdown ─────────────────────────────────────────
    // On Ctrl+C or Docker stop:
    //   1. Stop accepting new connections
    //   2. Wait for in-flight requests to finish
    //   3. Close DB pool
    //   4. Exit cleanly

    const shutdown = async (signal: string) => {
      console.log(`\n⚠️  ${signal} received — shutting down gracefully...`);

      server.close(async () => {
        console.log("🛑 HTTP server closed");
        await disconnectDB();
        console.log("👋 Process exiting\n");
        process.exit(0);
      });

      // Force exit if shutdown takes too long
      setTimeout(() => {
        console.error("❌ Forced exit after timeout");
        process.exit(1);
      }, 10_000);
    };

    process.on("SIGINT", () => shutdown("SIGINT")); // Ctrl+C
    process.on("SIGTERM", () => shutdown("SIGTERM")); // Docker / hosting
  } catch (err) {
    console.error("❌ Bootstrap failed:", err);
    process.exit(1);
  }
}

bootstrap();
