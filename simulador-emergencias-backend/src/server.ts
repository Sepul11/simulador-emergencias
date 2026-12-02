import "dotenv/config";
import app, { verifyCorsConfiguration } from "./app.js";
import { verifySupabaseConfiguration } from "./config/supabase.js";

const PORT = Number(process.env.PORT || 3000);
const HOST = process.env.HOST || (process.env.NODE_ENV === "production" ? "0.0.0.0" : "127.0.0.1");

try {
  if (!Number.isInteger(PORT) || PORT < 1 || PORT > 65535) throw new Error("PORT debe ser un puerto TCP válido.");
  verifySupabaseConfiguration();
  verifyCorsConfiguration();
} catch (error) {
  console.error(error instanceof Error ? error.message : "Configuración inválida del backend.");
  process.exit(1);
}

app.listen(PORT, HOST, () => console.log(`Servidor del simulador listo en http://${HOST}:${PORT}`));
