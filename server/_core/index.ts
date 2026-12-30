import { rateLimit, securityHeaders } from "./rateLimit";
import "dotenv/config";
import express from "express";
import { createServer } from "http";
import net from "net";
import { createExpressMiddleware } from "@trpc/server/adapters/express";
import { registerOAuthRoutes } from "./oauth";
import { registerStorageProxy } from "./storageProxy";
import { appRouter } from "../routers";
import { createContext } from "./context";
import { serveStatic, setupVite } from "./vite";

function isPortAvailable(port: number): Promise<boolean> {
  return new Promise(resolve => {
    const server = net.createServer();
    server.listen(port, () => {
      server.close(() => resolve(true));
    });
    server.on("error", () => resolve(false));
  });
}

async function findAvailablePort(startPort: number = 3000): Promise<number> {
  for (let port = startPort; port < startPort + 20; port++) {
    if (await isPortAvailable(port)) {
      return port;
    }
  }
  throw new Error(`No available port found starting from ${startPort}`);
}

async function startServer() {
  const app = express();
  const server = createServer(app);
  app.disable("x-powered-by");
  app.use(securityHeaders);
  // Límites contra abusos: las estadísticas públicas y el resto de la API tienen su propio tope por IP.
  app.use("/api", rateLimit([
    { name: "analytics", match: req => req.path.includes("analytics.track"), limit: 120, windowMs: 60_000 },
    { name: "api", match: () => true, limit: 900, windowMs: 60_000 },
  ]));
  // 5 MB bastan para las importaciones (CSV de productos o clientes); 50 MB permitían saturar el servidor.
  app.use(express.json({ limit: "5mb" }));
  app.use(express.urlencoded({ limit: "5mb", extended: true }));
  app.get("/healthz", (_req, res) => {
    res.status(200).json({ ok: true });
  });
  registerStorageProxy(app);
  registerOAuthRoutes(app);
  // tRPC API
  app.use(
    "/api/trpc",
    createExpressMiddleware({
      router: appRouter,
      createContext,
    })
  );
  // development mode uses Vite, production mode uses static files
  if (process.env.NODE_ENV === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }

  const preferredPort = parseInt(process.env.PORT || "3000");
  const port = await findAvailablePort(preferredPort);

  if (port !== preferredPort) {
    console.log(`Port ${preferredPort} is busy, using port ${port} instead`);
  }

  server.listen(port, () => {
    console.log(`Server running on http://localhost:${port}/`);
    // Do not mutate the owner's existing database during startup. Run the
    // explicit maintenance function only after reviewing and approving its SQL.
    if (process.env.AUTO_ENCRYPT_LEGACY_PAYMENT_KEYS === "true") {
      import("../db").then(({ encryptLegacyGatewayKeys }) => encryptLegacyGatewayKeys())
        .then(count => { if (count > 0) console.log(`[Seguridad] ${count} clave(s) de pasarela cifradas`); })
        .catch(error => console.error("[Seguridad] No se pudieron cifrar las claves de pasarela:", error));
    }
  });
}

startServer().catch(console.error);
