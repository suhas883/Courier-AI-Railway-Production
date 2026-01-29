import express, { type Request, Response, NextFunction } from "express";
import { registerRoutes } from "./routes";

declare module "express-serve-static-core" {
  interface Request {
    rawBody?: unknown;
  }
}

export function log(message: string, source = "express") {
  const t = new Date().toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", second: "2-digit", hour12: true });
  console.log(`${t} [${source}] ${message}`);
}

export async function createApp() {
  const app = express();

  app.use(
    express.json({
      limit: "10mb",
      verify: (req, _res, buf) => {
        req.rawBody = buf;
      },
    })
  );
  app.use(express.urlencoded({ extended: false }));

  app.use((req, res, next) => {
    const start = Date.now();
    const path = req.path;
    let captured: Record<string, unknown> | undefined;
    const orig = res.json;
    res.json = function (body: unknown, ...args: unknown[]) {
      captured = body as Record<string, unknown>;
      return orig.apply(res, [body, ...args]);
    };
    res.on("finish", () => {
      if (path.startsWith("/api")) {
        let line = `${req.method} ${path} ${res.statusCode} in ${Date.now() - start}ms`;
        if (captured) line += ` :: ${JSON.stringify(captured)}`;
        log(line);
      }
    });
    next();
  });

  await registerRoutes(app);

  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    const status = (err as { status?: number; statusCode?: number }).status ?? (err as { statusCode?: number }).statusCode ?? 500;
    const message = (err as Error).message ?? "Internal Server Error";
    console.error(`[express] Error ${status}:`, message);
    if (!res.headersSent) res.status(status).json({ message });
  });

  return app;
}
