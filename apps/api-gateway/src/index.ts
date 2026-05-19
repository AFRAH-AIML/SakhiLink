// ============================================================
// SakhiLink API Gateway
// ============================================================

import express from "express";
import cors from "cors";
import helmet from "helmet";
import compression from "compression";
import morgan from "morgan";
import { createServer } from "http";
import { Server as SocketServer } from "socket.io";
import dotenv from "dotenv";
import path from "path";

dotenv.config({ path: path.resolve(__dirname, "../../../.env") });
dotenv.config({ path: path.resolve(__dirname, "../../../packages/database/.env") });

import { authRouter } from "./routes/auth";
import { productsRouter } from "./routes/products";
import { ordersRouter } from "./routes/orders";
import { artisansRouter } from "./routes/artisans";
import { clustersRouter } from "./routes/clusters";
import { wagesRouter } from "./routes/wages";
import { allocationRouter } from "./routes/allocation";
import { notificationsRouter } from "./routes/notifications";
import { adminRouter } from "./routes/admin";
import { leaderRouter } from "./routes/leader";
import { rateLimiter, apiLimiter } from "./middleware/rateLimiter";
import { errorHandler } from "./middleware/errorHandler";
import { setIo } from "./socket";

const app = express();
const httpServer = createServer(app);

// Socket.IO for realtime updates — registered with the socket module
// so route files can import from ./socket without circular deps
const io = new SocketServer(httpServer, {
  cors: {
    origin: process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",
    methods: ["GET", "POST"],
  },
});
setIo(io);

// ---- Middleware ----
app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
app.use(cors({
  origin: [
    process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",
    "http://localhost:3001",
    "http://localhost:3002",
  ],
  credentials: true,
}));
app.use(compression() as express.RequestHandler);
app.use(express.json({ limit: "5mb" }));
app.use(express.urlencoded({ extended: true }));

if (process.env.NODE_ENV !== "test") {
  app.use(morgan("combined"));
}

app.use(rateLimiter);

// ---- Health check ----
app.get("/health", (_req, res) => {
  res.json({
    status: "ok",
    service: "SakhiLink API Gateway",
    version: "1.0.0",
    timestamp: new Date().toISOString(),
  });
});

// ---- API Routes ----
app.use("/api/auth", authRouter);
app.use("/api/products", productsRouter);
app.use("/api/orders", ordersRouter);
app.use("/api/artisans", artisansRouter);
app.use("/api/clusters", clustersRouter);
app.use("/api/wages", wagesRouter);
app.use("/api/allocation", allocationRouter);
app.use("/api/notifications", notificationsRouter);
app.use("/api/admin", adminRouter);
app.use("/api/leader", leaderRouter);

// ---- Socket.IO realtime events ----
io.on("connection", (socket) => {
  console.log(`[WS] Client connected: ${socket.id}`);

  socket.on("join:order", (orderId: string) => {
    socket.join(`order:${orderId}`);
  });

  socket.on("join:cluster", (clusterId: string) => {
    socket.join(`cluster:${clusterId}`);
  });

  socket.on("disconnect", () => {
    console.log(`[WS] Client disconnected: ${socket.id}`);
  });
});

// ---- Error handler ----
app.use(errorHandler);

const PORT = process.env.API_PORT ?? 4000;
httpServer.listen(PORT, () => {
  console.log(`\n🌿 SakhiLink API Gateway running on port ${PORT}`);
  console.log(`   Health: http://localhost:${PORT}/health\n`);
});

export { app, httpServer };
