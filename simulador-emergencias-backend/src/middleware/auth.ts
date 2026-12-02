import type { NextFunction, Request, Response } from "express";
import { createUserSupabaseClient } from "../config/supabase.js";

export async function authenticate(req: Request, res: Response, next: NextFunction) {
  const token = req.header("authorization")?.match(/^Bearer\s+(.+)$/i)?.[1];
  if (!token) return res.status(401).json({ error: "Inicia sesión para continuar." });
  try {
    const db = createUserSupabaseClient(token);
    const { data: { user }, error: authError } = await db.auth.getUser(token);
    if (authError || !user) return res.status(401).json({ error: "La sesión no es válida o expiró. Inicia sesión de nuevo." });
    const { data: profile, error } = await db.from("profiles").select("id, email, role, status, display_name").eq("id", user.id).maybeSingle();
    if (error) throw error;
    if (!profile) return res.status(403).json({ error: "Tu perfil todavía no está habilitado. Contacta al administrador." });
    req.authUser = user;
    req.db = db;
    req.profile = profile;
    next();
  } catch (error) {
    next(error);
  }
}

export function requireActive(req: Request, res: Response, next: NextFunction) {
  if (!req.profile || req.profile.status !== "active") return res.status(403).json({ error: "Tu cuenta está pendiente de autorización o deshabilitada." });
  next();
}

export function requireAdministrator(req: Request, res: Response, next: NextFunction) {
  if (!req.profile || req.profile.role !== "administrator" || req.profile.status !== "active") return res.status(403).json({ error: "Esta operación requiere permisos de administrador." });
  next();
}
