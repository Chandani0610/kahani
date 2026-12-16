const env = require("./config/env");
const fs = require("fs");
const path = require("path");
const http = require("http");
const app = require("./app");
const db = require("./config/db");
const youtubeSyncService = require("./web/services/youtubeSyncService");

// Configure ports to try
const primaryPort = env.PORT;
const configuredPorts = env.PORTS;

// Only use ports explicitly configured in .env so clients do not silently lose the API.
const candidatePorts = Array.from(
  new Set([
    primaryPort,
    ...configuredPorts,
  ])
);

let activeServer = null;
let isShuttingDown = false;
const activeSockets = new Set();

const portFilePath = path.join(__dirname, "../.active_port");
const pidFilePath = path.join(__dirname, "../.active_pid");
const fePortPath = path.resolve(__dirname, "../../frontend/.active_port");

const cleanActiveFiles = () => {
  try {
    if (fs.existsSync(portFilePath)) fs.unlinkSync(portFilePath);
  } catch (_) {}
  try {
    if (fs.existsSync(pidFilePath)) fs.unlinkSync(pidFilePath);
  } catch (_) {}
};

const saveActiveFiles = (port) => {
  try {
    fs.writeFileSync(portFilePath, String(port));
    fs.writeFileSync(pidFilePath, String(process.pid));
    fs.writeFileSync(fePortPath, String(port));
  } catch (_) {}
};

const startServer = (portIndex = 0) => {
  if (portIndex >= candidatePorts.length) {
    console.error("\n❌ All candidate ports are currently in use! Tried:", candidatePorts.join(", "));
    console.error("👉 To free port 5000, stop the process or run: npm run kill-port\n");
    cleanActiveFiles();
    process.exit(1);
  }

  const currentPort = candidatePorts[portIndex];
  const server = http.createServer(app);

  // Track active sockets for graceful termination
  server.on("connection", (socket) => {
    activeSockets.add(socket);
    socket.on("close", () => activeSockets.delete(socket));
  });

  const host = env.HOST || (env.IS_PROD ? "127.0.0.1" : "0.0.0.0");

  server.listen(currentPort, host, () => {
    activeServer = server;
    console.log("========================================");
    console.log(`🚀 KahaniLand Server Running on http://${host}:${currentPort}`);
    console.log(`📚 Environment     : ${env.NODE_ENV}`);
    console.log(`❤️ Health Check    : http://${host}:${currentPort}/api/health`);
    console.log("========================================");

    saveActiveFiles(currentPort);
    if (env.NODE_ENV !== "test") {
      youtubeSyncService.startScheduledSync();
    }
  });

  server.on("error", (err) => {
    if (err.code === "EADDRINUSE") {
      try { server.close(); } catch (_) {}
      server.removeAllListeners();

      const nextPort = candidatePorts[portIndex + 1];
      if (nextPort) {
        console.warn(`⚠️ Port ${currentPort} is in use. Trying fallback port ${nextPort}...`);
        startServer(portIndex + 1);
      } else {
        console.error(`\n❌ Port ${currentPort} is currently in use by another process.`);
        console.error("👉 Please stop the existing process or run: npm run kill-port\n");
        cleanActiveFiles();
        process.exit(1);
      }
    } else {
      console.error("Server Error:", err);
      cleanActiveFiles();
      process.exit(1);
    }
  });
};

// Graceful shutdown handling
const shutdown = (signal) => {
  if (isShuttingDown) return;
  isShuttingDown = true;

  console.log(`\n🛑 Received ${signal || "shutdown"}. Gracefully stopping KahaniLand server...`);
  youtubeSyncService.stopScheduledSync();

  // Force close remaining sockets after 3 seconds if any hang
  const forceExitTimeout = setTimeout(() => {
    console.warn("⚠️ Forcefully terminating remaining active connections...");
    for (const socket of activeSockets) {
      try { socket.destroy(); } catch (_) {}
    }
    cleanActiveFiles();
    process.exit(0);
  }, 3000);
  forceExitTimeout.unref();

  if (activeServer) {
    activeServer.close(() => {
      console.log("✅ HTTP server closed.");
      cleanActiveFiles();

      // Gracefully close MySQL pool connections
      if (db && typeof db.end === "function") {
        db.end(() => {
          console.log("✅ Database pool disconnected.");
          process.exit(0);
        });
      } else {
        process.exit(0);
      }
    });

    // Close idle connections immediately to speed up port release
    if (typeof activeServer.closeIdleConnections === "function") {
      activeServer.closeIdleConnections();
    }
  } else {
    cleanActiveFiles();
    process.exit(0);
  }
};

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));

// Windows terminal compatibility for Ctrl+C
if (process.platform === "win32") {
  const readline = require("readline");
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });
  rl.on("SIGINT", () => {
    process.emit("SIGINT");
  });
}

startServer(0);
