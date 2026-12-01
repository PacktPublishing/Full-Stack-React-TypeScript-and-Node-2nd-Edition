import { app } from "./app.js";
import { prisma } from "./db.js";

const PORT = Number(process.env.PORT) || 3000;

const server = app.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});

// Graceful shutdown: stop accepting new connections, give in-flight requests a
// short grace period to finish, disconnect Prisma, then exit cleanly.
const SHUTDOWN_GRACE_MS = 5000;
let shuttingDown = false;

const shutdown = async (signal: string): Promise<void> => {
  if (shuttingDown) {
    return;
  }
  shuttingDown = true;
  console.log(`Received ${signal}, shutting down gracefully...`);

  // Force-exit if the graceful path stalls past the grace period.
  const forceTimer = setTimeout(() => {
    console.error("Graceful shutdown timed out, forcing exit");
    process.exit(1);
  }, SHUTDOWN_GRACE_MS);
  forceTimer.unref();

  // Stop accepting new connections and wait for in-flight requests to drain.
  server.close(async (err) => {
    if (err) {
      console.error("Error during server close:", err);
    }
    try {
      await prisma.$disconnect();
      console.log("Prisma disconnected, exiting");
      clearTimeout(forceTimer);
      process.exit(err ? 1 : 0);
    } catch (disconnectErr) {
      console.error("Error disconnecting Prisma:", disconnectErr);
      clearTimeout(forceTimer);
      process.exit(1);
    }
  });
};

process.on("SIGTERM", () => {
  void shutdown("SIGTERM");
});
process.on("SIGINT", () => {
  void shutdown("SIGINT");
});
