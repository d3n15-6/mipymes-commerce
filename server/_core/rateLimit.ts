import type { NextFunction, Request, Response } from "express";

type Rule = { name: string; match: (req: Request) => boolean; limit: number; windowMs: number };
const hits = new Map<string, { count: number; resetAt: number }>();

/** IP del cliente. Se usa la primera de X-Forwarded-For para no bloquear a todos los usuarios detrás del mismo proxy. */
function clientKey(req: Request) {
  const forwarded = String(req.headers["x-forwarded-for"] ?? "").split(",")[0].trim();
  return forwarded || req.socket.remoteAddress || "desconocido";
}

/** Limitador simple en memoria: suficiente para frenar abusos básicos de una sola instancia. */
export function rateLimit(rules: Rule[]) {
  setInterval(() => { const now = Date.now(); hits.forEach((value, key) => { if (value.resetAt < now) hits.delete(key); }); }, 60_000).unref();
  return (req: Request, res: Response, next: NextFunction) => {
    const rule = rules.find(item => item.match(req));
    if (!rule) return next();
    const key = `${rule.name}:${clientKey(req)}`;
    const now = Date.now();
    const entry = hits.get(key);
    if (!entry || entry.resetAt < now) { hits.set(key, { count: 1, resetAt: now + rule.windowMs }); return next(); }
    entry.count += 1;
    if (entry.count > rule.limit) {
      res.setHeader("Retry-After", Math.ceil((entry.resetAt - now) / 1000));
      return res.status(429).json({ error: "Demasiadas solicitudes. Intenta de nuevo en un momento." });
    }
    return next();
  };
}

/** Cabeceras básicas. No se fuerza X-Frame-Options ni CSP para no romper la vista previa incrustada de Manus. */
export function securityHeaders(_req: Request, res: Response, next: NextFunction) {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  next();
}
