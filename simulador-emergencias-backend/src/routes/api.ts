import { Router, type Request, type Response, type NextFunction } from "express";
import { authenticate, requireActive, requireAdministrator } from "../middleware/auth.js";
import { validateScenario } from "../utils/scenarioValidation.js";

const router = Router();
router.use(authenticate);
const db = (req: Request) => req.db!;
const fail = (res: Response, error: unknown) => {
  const code = typeof error === "object" && error !== null && "code" in error ? String((error as { code: unknown }).code) : "";
  const status = code === "42501" ? 403 : code === "23505" ? 409 : code.startsWith("22") || code.startsWith("23") ? 422 : 500;
  const message = status >= 500 ? "No fue posible guardar la información. Revisa que la migración esté aplicada y vuelve a intentarlo." : error instanceof Error ? error.message : "No fue posible completar la operación.";
  res.status(status).json({ error: message });
};

router.get("/me", (req, res) => res.json({ user: { id: req.authUser?.id, email: req.authUser?.email }, profile: req.profile }));

router.get("/scenarios", requireActive, async (req, res, next) => {
  try {
    let query = db(req).from("scenarios")
      .select("*, escenas:scenario_scenes(*, opciones:scenario_options(*))")
      .order("updated_at", { ascending: false });
    if (req.query.mine === "true") query = query.eq("owner_id", req.authUser!.id);
    const { data, error } = await query;
    if (error) throw error;
    res.json((data ?? []).map(toScenario));
  } catch (e) { next(e); }
});

router.post("/scenarios", requireActive, async (req, res) => saveScenario(req, res));
router.put("/scenarios/:id", requireActive, async (req, res) => saveScenario(req, res));
async function saveScenario(req: Request, res: Response) {
  const input = { ...req.body, id: req.params.id ?? req.body.id };
  const checked = validateScenario(input);
  if (!checked.valid) return res.status(422).json({ error: "El escenario tiene errores de validación.", details: checked.errors });
  try {
    const scenario = { ...checked.value, estado: checked.value.estado === "publicado" ? "published" : "draft" };
    const { data, error } = await db(req).rpc("save_scenario", { p_scenario: scenario });
    if (error) throw error;
    res.status(req.method === "POST" ? 201 : 200).json({ id: data });
  } catch (e) { fail(res, e); }
}

router.delete("/scenarios/:id", requireActive, async (req, res, next) => {
  try {
    const { error } = await db(req).from("scenarios").delete().eq("id", req.params.id);
    if (error) throw error;
    res.status(204).end();
  } catch (e) { next(e); }
});

router.get("/sessions", requireActive, async (req, res, next) => {
  try {
    const limit = Math.min(Math.max(Number(req.query.limit) || 100, 1), 500);
    const { data, error } = await db(req).from("simulation_sessions")
      .select("*, decisiones:simulation_decisions(*), resultado:simulation_results(*)")
      .order("created_at", { ascending: false }).limit(limit);
    if (error) throw error;
    res.json((data ?? []).map(toHistoryEntry));
  } catch (e) { next(e); }
});

router.post("/sessions", requireActive, async (req, res) => {
  const { sessionId, scenarioId = null, scenarioType, scenarioName, outcome, decisions, startedAt } = req.body ?? {};
  if (!scenarioType || !scenarioName || !["excelente", "aceptable", "critico"].includes(outcome) || !Array.isArray(decisions) || decisions.length > 200) {
    return res.status(422).json({ error: "La sesión requiere escenario, resultado y una lista válida de decisiones." });
  }
  if (typeof sessionId !== "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(sessionId) || typeof scenarioType !== "string" || scenarioType.length > 100 || typeof scenarioName !== "string" || scenarioName.length > 160 || decisions.some((decision) => !decision || typeof decision !== "object" || typeof decision.opcionTexto !== "string" || typeof decision.esCorrecta !== "boolean")) {
    return res.status(422).json({ error: "La sesión contiene datos de escenario o decisiones inválidos." });
  }
  if (scenarioId !== null && !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(scenarioId)) return res.status(422).json({ error: "El identificador del escenario no es válido." });
  try {
    const { data, error } = await db(req).rpc("record_simulation_session", { p_session: { sessionId, scenarioId, scenarioType, scenarioName, outcome, decisions, startedAt } });
    if (error) throw error;
    res.status(201).json({ id: data });
  } catch (e) { fail(res, e); }
});

router.delete("/sessions", requireActive, async (req, res, next) => {
  try {
    const { error } = await db(req).from("simulation_sessions").delete().eq("user_id", req.authUser!.id);
    if (error) throw error;
    res.status(204).end();
  } catch (e) { next(e); }
});

router.get("/admin/profiles", requireAdministrator, async (req, res, next) => {
  try {
    const { data, error } = await db(req).from("profiles").select("id, email, role, status, display_name, created_at").order("created_at", { ascending: true });
    if (error) throw error;
    res.json(data ?? []);
  } catch (e) { next(e); }
});

router.patch("/admin/profiles/:id/status", requireAdministrator, async (req, res, next) => {
  const status = req.body?.status;
  if (!["pending", "active", "disabled"].includes(status)) return res.status(422).json({ error: "Estado de perfil inválido." });
  try {
    const { data, error } = await db(req).from("profiles").update({ status }).eq("id", req.params.id).eq("role", "facilitator").select("id, role, status").maybeSingle();
    if (error) throw error;
    if (!data) return res.status(404).json({ error: "No se encontró un perfil de facilitador." });
    res.json(data);
  } catch (e) { next(e); }
});

function toScenario(row: any) {
  return { id: row.id, nombre: row.name, descripcion: row.description ?? "", icon: row.icon, color: row.color, colorBg: row.color_bg, colorBorder: row.color_border, duracion: row.duration, estado: row.status === "published" ? "publicado" : "borrador", primeraEscenaId: row.first_scene_id, creadoEn: row.created_at, updatedAt: row.updated_at,
    escenas: (row.escenas ?? []).sort((a: any, b: any) => a.position - b.position).map((scene: any) => ({ id: scene.id, titulo: scene.title, situacion: scene.situation, pregunta: scene.question, paso: scene.position, esFin: scene.is_final, resultadoFin: scene.final_result, mensajeFin: scene.final_message,
      opciones: (scene.opciones ?? []).sort((a: any, b: any) => a.position - b.position).map((option: any) => ({ id: option.id, texto: option.text, siguienteEscenaId: option.next_scene_id, esCorrecta: option.is_correct, feedback: option.feedback })) })) };
}
function toHistoryEntry(row: any) {
  const result = Array.isArray(row.resultado) ? row.resultado[0] : row.resultado;
  return { id: row.id, tipo: row.scenario_type, nombre: row.scenario_name, resultado: result?.outcome, totalDecisiones: result?.total_decisions ?? row.decisiones?.length ?? 0, correctas: result?.correct_decisions ?? 0,
    fecha: row.finished_at ?? row.created_at, decisiones: (row.decisiones ?? []).sort((a: any, b: any) => a.position - b.position).map((d: any) => ({ numero: d.position, situacionTitulo: d.scene_title, opcionTexto: d.option_text, escenaId: d.scene_id, opcionId: d.option_id, esCorrecta: d.is_correct, feedback: d.feedback })) };
}

export function asyncRoute(handler: (req: Request, res: Response, next: NextFunction) => Promise<unknown>) {
  return (req: Request, res: Response, next: NextFunction) => { void handler(req, res, next).catch(next); };
}
export default router;
