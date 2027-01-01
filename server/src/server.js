
import dotenv from "dotenv";
dotenv.config();

import http from "http";
import { Server } from "socket.io";

import app from "./app.js";
import connectDB from "./config/db.js";
import Workspace from "./models/Workspace.js";
import initializeSocketHandlers from "./sockets/socketHandler.js";

const PORT = process.env.PORT || 5000;

const server = http.createServer(app);

// Authorize dashboard and registered widget origins.
const isAllowedSocketOrigin = async (origin) => {
  // Permit requests without Origin for non-browser clients.
  if (!origin) {
    return true;
  }

  try {
    const parsedOrigin = new URL(origin);

    if (!["http:", "https:"].includes(parsedOrigin.protocol)) {
      return false;
    }

    // Dashboard application origin.
    if (origin === process.env.CLIENT_URL) {
      return true;
    }

    // Approved customer website origins.
    const hostname = parsedOrigin.hostname.toLowerCase();

    const workspace = await Workspace.exists({
      isActive: true,
      allowedDomains: hostname,
    });

    return Boolean(workspace);
  } catch {
    return false;
  }
};

const startServer = async () => {
  try {
    // 1. Connect MongoDB.
    await connectDB();

    console.log("MongoDB connected successfully");

    // 2. Initialize Socket.IO.
    const io = new Server(server, {
      cors: {
        origin: async (origin, callback) => {
          try {
            const allowed = await isAllowedSocketOrigin(origin);

            if (!allowed) {
              return callback(new Error("Origin not allowed"));
            }

            return callback(null, true);
          } catch {
            return callback(new Error("Origin not allowed"));
          }
        },
        methods: ["GET", "POST"],
        credentials: true,
      },
      transports: ["websocket", "polling"],
    });

    // 3. Make Socket.IO available in Express controllers.
    app.set("io", io);

    // 4. Initialize socket authentication and events.
    initializeSocketHandlers(io);

    // 5. Start server.
    server.listen(PORT, () => {
      console.log("----------------------------------");
      console.log("ConnectDesk server started");
      console.log(`Port: ${PORT}`);
      console.log(`Environment: ${process.env.NODE_ENV}`);
      console.log(`API: http://localhost:${PORT}/api`);
      console.log("Socket.IO: Enabled");
      console.log("Socket.IO origin authorization: Enabled");
      console.log("----------------------------------");
    });
  } catch (error) {
    console.error("Failed to start ConnectDesk:", error);
    process.exit(1);
  }
};

startServer();
