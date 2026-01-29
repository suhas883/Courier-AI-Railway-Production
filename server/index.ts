import { createServer } from "http";
import { createApp, log } from "./app";
import { serveStatic } from "./static";

declare module "http" {
  interface IncomingMessage {
    rawBody: unknown;
  }
}

(async () => {
  const app = await createApp();

  if (process.env.NODE_ENV === "production" && !process.env.VERCEL) {
    serveStatic(app);
  } else if (process.env.NODE_ENV !== "production") {
    const { setupVite } = await import("./vite");
    const httpServer = createServer(app);
    await setupVite(httpServer, app);
    const port = parseInt(process.env.PORT || "5000", 10);
    httpServer.on("error", (err: NodeJS.ErrnoException) => {
      console.error("[express] Server error:", err.message);
      if (err.code === "EADDRINUSE") console.error("[express] Port " + port + " in use");
      process.exit(1);
    });
    httpServer.listen({ port, host: "0.0.0.0" }, () => log("serving on port " + port));
    return;
  }

  if (process.env.VERCEL) {
    return;
  }

  const httpServer = createServer(app);
  const port = parseInt(process.env.PORT || "5000", 10);
  httpServer.on("error", (err: NodeJS.ErrnoException) => {
    console.error("[express] Server error:", err.message);
    if (err.code === "EADDRINUSE") console.error("[express] Port " + port + " in use");
    process.exit(1);
  });
  httpServer.listen({ port, host: "0.0.0.0" }, () => log("serving on port " + port));
})();
