import express from "express";
import cors from "cors";
import apiRouter from "./routes/api.js";
import { checkSupabaseConnectivity } from "./config/supabase.js";

const app = express();

const isProduction = process.env.NODE_ENV === "production";
const configuredOrigins = (process.env.CORS_ORIGINS ?? "").split(",").map((origin) => origin.trim()).filter(Boolean);
const allowedOrigins = configuredOrigins.length ? configuredOrigins : (isProduction ? [] : ["http://localhost:5173"]);

export function verifyCorsConfiguration() {
  if (!isProduction) return;
  if (!allowedOrigins.length) throw new Error("Configura CORS_ORIGINS con el origen HTTPS exacto del frontend de producción.");
  for (const origin of allowedOrigins) {
    let parsed: URL;
    try { parsed = new URL(origin); } catch { throw new Error("CORS_ORIGINS debe contener orígenes HTTPS válidos, sin rutas ni comodines."); }
    if (parsed.protocol !== "https:" || parsed.origin !== origin) {
      throw new Error("CORS_ORIGINS debe contener orígenes HTTPS exactos, sin rutas ni comodines.");
    }
  }
}

app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
    return callback(new Error("Origen no permitido por CORS"));
  },
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
  maxAge: 600,
}));

// Permitir recibir datos en formato JSON
app.use(express.json({ limit: "1mb" }));

// Ruta para comprobar que el backend funciona
app.get("/api/health", async (_req, res) => {
  const databaseReachable = await checkSupabaseConnectivity();
  res.status(databaseReachable ? 200 : 503).json({
    status: databaseReachable ? "ok" : "degraded",
    api: "ok",
    supabaseReachable: databaseReachable,
  });
});

app.use("/api", apiRouter);
app.use((req, res) => res.status(404).json({ error: "Endpoint no encontrado." }));
app.use((error: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  const status = typeof error === "object" && error !== null && "status" in error ? Number((error as { status?: unknown }).status) : 500;
  const message = status >= 500 ? "Ocurrió un error interno. Intenta de nuevo más tarde." : (error instanceof Error ? error.message : "Solicitud inválida.");
  if (status >= 500) console.error("Error interno de API:", error instanceof Error ? error.message : "error desconocido");
  res.status(status >= 400 && status < 600 ? status : 500).json({ error: message });
});

export default app;
