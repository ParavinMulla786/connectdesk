
import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import { rateLimit } from "express-rate-limit";

import authRoutes from "./routes/authRoutes.js";
import workspaceRoutes from "./routes/workspaceRoutes.js";
import agentRoutes from "./routes/agentRoutes.js";
import customerRoutes from "./routes/customerRoutes.js";
import conversationRoutes from "./routes/conversationRoutes.js";
import messageRoutes from "./routes/messageRoutes.js";

import Workspace from "./models/Workspace.js";

const app = express();

// 1. Security headers
app.use(helmet());

// 2. CORS configuration
app.use(
  cors({
    origin: async (origin, callback) => {
      // Allow requests without an Origin header and dashboard origin.
      if (!origin || origin === process.env.CLIENT_URL) {
        return callback(null, true);
      }

      try {
        const parsedOrigin = new URL(origin);

        if (!["http:", "https:"].includes(parsedOrigin.protocol)) {
          return callback(new Error("Origin not allowed"));
        }

        const hostname = parsedOrigin.hostname.toLowerCase();

        const workspace = await Workspace.exists({
          isActive: true,
          allowedDomains: hostname,
        });

        if (workspace) {
          return callback(null, true);
        }

        return callback(new Error("Origin not allowed"));
      } catch {
        return callback(new Error("Origin not allowed"));
      }
    },
    credentials: true,
  })
);

// 3. Request body parsing
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true }));

// 4. Request logging
if (process.env.NODE_ENV === "development") {
  app.use(morgan("dev"));
}

// 5. General API rate limiting
app.use(
  "/api",
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 200,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: {
      success: false,
      message: "Too many requests. Please try again later.",
    },
  })
);

// 6. Health check
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "ConnectDesk API is running",
    environment: process.env.NODE_ENV,
  });
});

// 7. API routes
app.use("/api/auth", authRoutes);
app.use("/api/workspaces", workspaceRoutes);
app.use("/api/agents", agentRoutes);
app.use("/api/customers", customerRoutes);
app.use("/api/conversations", conversationRoutes);
app.use("/api/messages", messageRoutes);

// 8. Unknown route handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
});

// 9. Centralized error handler
app.use((err, req, res, next) => {
  console.error(err);

  const statusCode = err.statusCode || 500;

  res.status(statusCode).json({
    success: false,
    message:
      process.env.NODE_ENV === "production"
        ? "Internal server error"
        : err.message,
  });
});

export default app;
