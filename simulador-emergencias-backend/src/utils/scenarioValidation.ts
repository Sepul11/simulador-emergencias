export type ScenarioOption = { id: string; texto: string; siguienteEscenaId: string | null; esCorrecta: boolean; feedback?: string };
export type ScenarioScene = { id: string; titulo: string; situacion: string; pregunta?: string | null; paso?: number; esFin: boolean; resultadoFin?: string; mensajeFin?: string; opciones: ScenarioOption[] };
export type ScenarioInput = { id?: string; nombre: string; descripcion?: string; icon?: string; color?: string; colorBg?: string; colorBorder?: string; duracion?: string; estado: "borrador" | "publicado"; primeraEscenaId: string; escenas: ScenarioScene[] };

export function validateScenario(value: unknown): { valid: true; value: ScenarioInput } | { valid: false; errors: string[] } {
  const errors: string[] = [];
  if (!value || typeof value !== "object") return { valid: false, errors: ["El escenario debe ser un objeto."] };
  const s = value as Partial<ScenarioInput>;
  const strict = s.estado === "publicado";
  if (typeof s.nombre !== "string" || !s.nombre.trim() || s.nombre.trim().length > 120) errors.push("El nombre es obligatorio y debe tener máximo 120 caracteres.");
  if (typeof s.descripcion === "string" && s.descripcion.length > 2000) errors.push("La descripción no puede superar 2000 caracteres.");
  const hex = /^#[0-9a-f]{6}$/i;
  const rgba = /^rgba?\(\s*(?:\d{1,3}\s*,\s*){3}(?:0|1|0?\.\d+)\s*\)$/i;
  if (s.color && !hex.test(s.color)) errors.push("El color debe ser un código hexadecimal válido.");
  if ((s.colorBg && !hex.test(s.colorBg) && !rgba.test(s.colorBg)) || (s.colorBorder && !hex.test(s.colorBorder) && !rgba.test(s.colorBorder))) errors.push("Los colores de fondo y borde deben ser hexadecimales o RGBA válidos.");
  if (!Array.isArray(s.escenas) || s.escenas.length > 100 || (strict && s.escenas.length === 0)) errors.push("El escenario publicado debe tener entre 1 y 100 escenas.");
  if (s.primeraEscenaId && !s.escenas?.some((e) => e?.id === s.primeraEscenaId)) errors.push("Selecciona una primera escena existente.");
  if (strict && (!s.primeraEscenaId || !s.escenas?.some((e) => e?.id === s.primeraEscenaId))) errors.push("Selecciona una primera escena existente.");
  if (s.estado !== "borrador" && s.estado !== "publicado") errors.push("El estado debe ser borrador o publicado.");
  const rawScenes = s.escenas ?? [];
  const scenes = rawScenes.filter((scene): scene is ScenarioScene => !!scene && typeof scene === "object");
  if (scenes.length !== rawScenes.length) errors.push("Todas las escenas deben tener un formato válido.");
  const ids = new Set<string>();
  const allOptionIds = new Set<string>();
  for (const [i, scene] of scenes.entries()) {
    if (!scene.id || ids.has(scene.id)) errors.push(`La escena ${i + 1} tiene un identificador vacío o duplicado.`);
    ids.add(scene.id);
    if (strict && (typeof scene.titulo !== "string" || !scene.titulo.trim() || typeof scene.situacion !== "string" || !scene.situacion.trim())) errors.push(`La escena ${i + 1} requiere título y descripción.`);
    if (typeof scene.titulo === "string" && scene.titulo.length > 180) errors.push(`El título de la escena ${i + 1} es demasiado largo.`);
    if (typeof scene.situacion === "string" && scene.situacion.length > 5000) errors.push(`La situación de la escena ${i + 1} es demasiado larga.`);
    if (typeof scene.pregunta === "string" && scene.pregunta.length > 500) errors.push(`La pregunta de la escena ${i + 1} es demasiado larga.`);
    if (!Array.isArray(scene.opciones)) errors.push(`Las opciones de la escena ${i + 1} no tienen un formato válido.`);
    if (Array.isArray(scene.opciones) && scene.opciones.length > 3) errors.push(`La escena «${scene.titulo || i + 1}» no puede tener más de tres opciones.`);
    if (scene.esFin) {
      if (scene.opciones?.length) errors.push(`La escena final «${scene.titulo || i + 1}» no puede tener opciones.`);
      if (!["excelente", "aceptable", "critico"].includes(scene.resultadoFin ?? "aceptable")) errors.push(`La escena final «${scene.titulo || i + 1}» tiene un resultado inválido.`);
    } else if (strict && (typeof scene.pregunta !== "string" || !scene.pregunta.trim() || !Array.isArray(scene.opciones) || !scene.opciones.length)) errors.push(`La escena «${scene.titulo || i + 1}» requiere una pregunta y al menos una opción.`);
    const optionIds = new Set<string>();
    for (const option of Array.isArray(scene.opciones) ? scene.opciones : []) {
      if (!option || typeof option !== "object") { errors.push(`Hay una opción con formato inválido en «${scene.titulo || i + 1}».`); continue; }
      if (!option.id || optionIds.has(option.id) || allOptionIds.has(option.id)) errors.push(`Hay opciones con identificadores repetidos en «${scene.titulo || i + 1}».`);
      optionIds.add(option.id);
      allOptionIds.add(option.id);
      if (strict && (typeof option.texto !== "string" || !option.texto.trim())) errors.push(`Hay una opción sin texto en «${scene.titulo || i + 1}».`);
      if (typeof option.texto === "string" && option.texto.length > 500) errors.push(`Una opción de «${scene.titulo || i + 1}» supera 500 caracteres.`);
      if (typeof option.feedback === "string" && option.feedback.length > 2000) errors.push(`El feedback de «${scene.titulo || i + 1}» supera 2000 caracteres.`);
      if (!scene.esFin && option.siguienteEscenaId && !scenes.some((target) => target.id === option.siguienteEscenaId)) errors.push(`Una opción de «${scene.titulo || i + 1}» apunta a una escena inexistente.`);
      if (strict && !scene.esFin && !option.siguienteEscenaId) errors.push(`Una opción de «${scene.titulo || i + 1}» no apunta a una escena existente.`);
    }
  }
  if (s.estado === "publicado" && scenes.length && s.primeraEscenaId) {
    const byId = new Map(scenes.map((scene) => [scene.id, scene]));
    const visiting = new Set<string>();
    const visited = new Set<string>();
    const reachesFinal = new Map<string, boolean>();
    const hasCycle = (id: string): boolean => {
      if (visiting.has(id)) return true;
      if (visited.has(id)) return false;
      visiting.add(id);
      const scene = byId.get(id);
      const cycle = !!scene && !scene.esFin && (Array.isArray(scene.opciones) ? scene.opciones : []).some((o) => o?.siguienteEscenaId && hasCycle(o.siguienteEscenaId));
      visiting.delete(id); visited.add(id);
      return cycle;
    };
    const reaches = (id: string): boolean => {
      if (reachesFinal.has(id)) return reachesFinal.get(id)!;
      const scene = byId.get(id);
      if (!scene) return false;
      if (scene.esFin) { reachesFinal.set(id, true); return true; }
      reachesFinal.set(id, false);
      const result = (Array.isArray(scene.opciones) ? scene.opciones : []).some((o) => !!o?.siguienteEscenaId && reaches(o.siguienteEscenaId));
      reachesFinal.set(id, result);
      return result;
    };
    if (hasCycle(s.primeraEscenaId)) errors.push("El recorrido publicado contiene ciclos que pueden impedir su finalización.");
    if (!reaches(s.primeraEscenaId)) errors.push("La primera escena no tiene un recorrido hasta una escena final.");
    const reachable = new Set<string>();
    const walk = (id: string) => { if (reachable.has(id)) return; reachable.add(id); for (const o of Array.isArray(byId.get(id)?.opciones) ? byId.get(id)!.opciones : []) if (o?.siguienteEscenaId) walk(o.siguienteEscenaId); };
    walk(s.primeraEscenaId);
    if (reachable.size !== scenes.length) errors.push("Todas las escenas deben ser alcanzables desde la primera escena antes de publicar.");
  }
  if (errors.length) return { valid: false, errors };
  return { valid: true, value: s as ScenarioInput };
}
