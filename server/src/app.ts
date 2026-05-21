import express, { Application, Request, Response, NextFunction } from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import cookieParser from "cookie-parser";
import compression from "compression";
import rateLimit from "express-rate-limit";
import projectRoutes from "./routes/projects";
import experienceRoutes from "./routes/experience";
import authRoutes from "./routes/auth";
import profileRoutes from "./routes/profile";
import skillRoutes from "./routes/skills";
import educationRoutes from "./routes/education";
import productRoutes from "./routes/products";
import blogRoutes from "./routes/blog";
import messageRoutes from "./routes/message";
import subscribeRoutes from "./routes/subscribers";
import uploadRoutes from "./routes/upload";
import paymentsRoutes from "./routes/payments";
import { handleWebhook } from "./controllers/payments.controller";

const app: Application = express();

// ─────────────────────────────────────────────────────────────────
// Security Middleware
// ─────────────────────────────────────────────────────────────────

// Helmet sets security-related HTTP headers (XSS, clickjacking, etc.)
app.use(helmet());

// CORS — only allow requests from the frontend origin
app.use(
  cors({
    origin: process.env.CLIENT_URL || "https://mayursdev.online",
    credentials: true, // allow cookies / auth headers
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);

// Global rate limiter — 100 requests per 15 minutes per IP
const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many requests, please try again later." },
});
app.use("/api", globalLimiter);

// Tighter limiter for auth endpoints (prevent brute force)
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: { error: "Too many login attempts, please try again later." },
});

app.post(
  "/api/payments/webhook",
  express.raw({ type: "application/json" }),
  handleWebhook,
);

// ─────────────────────────────────────────────────────────────────
// Body Parsing & Utility Middleware
// ─────────────────────────────────────────────────────────────────

app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));
app.use(cookieParser());
app.use(compression() as unknown as express.RequestHandler);

// HTTP request logger (only in development)
if (process.env.NODE_ENV === "development") {
  app.use(morgan("dev"));
}

// ─────────────────────────────────────────────────────────────────
// Health Check
// ─────────────────────────────────────────────────────────────────

app.get("/health", (_req: Request, res: Response) => {
  res.status(200).json({
    status: "ok",
    env: process.env.NODE_ENV,
    timestamp: new Date().toISOString(),
  });
});

// ─────────────────────────────────────────────────────────────────
// API Routes
// All routes will be mounted here as they're built
// ─────────────────────────────────────────────────────────────────

app.use("/api/auth", authLimiter, authRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api/blog", blogRoutes);
app.use("/api/products", productRoutes);
app.use("/api/experience", experienceRoutes);
app.use("/api/education", educationRoutes);
app.use("/api/skills", skillRoutes);
// app.use('/api/testimonials', testimonialRoutes)
app.use("/api/messages", messageRoutes);
app.use("/api/subscribes", subscribeRoutes);
app.use("/api/upload", uploadRoutes);
app.use("/api/payments", paymentsRoutes);

// ─────────────────────────────────────────────────────────────────
// 404 Handler — catches any unmatched route
// ─────────────────────────────────────────────────────────────────

app.use((_req: Request, res: Response) => {
  res.status(404).json({ error: "Route not found" });
});

// ─────────────────────────────────────────────────────────────────
// Global Error Handler
// Express requires 4 params for error middleware (err, req, res, next)
// ─────────────────────────────────────────────────────────────────

app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error(`[ERROR] ${err.message}`);

  // Don't leak stack traces to client in production
  if (process.env.NODE_ENV === "production") {
    res.status(500).json({ error: "Internal server error" });
  } else {
    res.status(500).json({
      error: err.message,
      stack: err.stack,
    });
  }
});

export default app;
