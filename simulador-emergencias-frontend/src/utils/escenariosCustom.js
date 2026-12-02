const KEY = 'escenarios_custom_v1'

export function getEscenariosCustom() {
  try { return JSON.parse(localStorage.getItem(KEY) || '[]') }
  catch { return [] }
}

export function getEscenarioCustom(id) {
  return getEscenariosCustom().find((e) => e.id === id) ?? null
}

export function guardarEscenarioCustom(escenario) {
  const todos = getEscenariosCustom()
  const idx = todos.findIndex((e) => e.id === escenario.id)
  const actualizado = idx >= 0
    ? todos.map((e, i) => (i === idx ? escenario : e))
    : [...todos, escenario]
  localStorage.setItem(KEY, JSON.stringify(actualizado))
  return actualizado
}

export function eliminarEscenarioCustom(id) {
  const actualizado = getEscenariosCustom().filter((e) => e.id !== id)
  localStorage.setItem(KEY, JSON.stringify(actualizado))
  return actualizado
}

export function nuevoEscenario() {
  return {
    id: crypto.randomUUID(),
    nombre: '',
    icon: '⚡',
    color: '#6366f1',
    colorBg: 'rgba(99,102,241,0.1)',
    colorBorder: 'rgba(99,102,241,0.25)',
    descripcion: '',
    duracion: '~15 min',
    estado: 'borrador',
    primeraEscenaId: null,
    escenas: [],
    creadoEn: new Date().toISOString(),
  }
}

export function nuevaEscena(paso = 1) {
  return {
    id: crypto.randomUUID(),
    titulo: '',
    situacion: '',
    pregunta: '',
    paso,
    esFin: false,
    resultadoFin: 'aceptable',
    mensajeFin: '',
    opciones: [],
  }
}

export function nuevaOpcion() {
  return {
    id: crypto.randomUUID(),
    texto: '',
    siguienteEscenaId: null,
    esCorrecta: true,
    feedback: '',
  }
}

// Convierte el escenario custom al formato que espera EscenaPage / SimulacionContext
export function transformarParaSimulador(escenario) {
  const sim = {
    id: escenario.id,
    nombre: escenario.nombre,
    icon: escenario.icon,
    color: escenario.color,
    colorBg: escenario.colorBg,
    colorBorder: escenario.colorBorder,
    desc: escenario.descripcion,
    duracion: escenario.duracion,
    totalEscenas: escenario.escenas.length,
    primeraEscena: escenario.primeraEscenaId,
    esCustom: true,
  }

  const escenesMap = {}
  escenario.escenas.forEach((e) => {
    escenesMap[e.id] = {
      id: e.id,
      tipo: escenario.id,
      paso: e.paso,
      titulo: e.titulo,
      situacion: e.situacion,
      pregunta: e.pregunta,
      fin: e.esFin,
      resultado: e.resultadoFin,
      mensaje: e.mensajeFin,
      opciones: e.opciones.map((o) => ({
        id: o.id,
        texto: o.texto,
        siguiente: o.siguienteEscenaId,
        esCorrecta: o.esCorrecta,
        feedback: o.feedback,
      })),
    }
  })

  return { sim, escenesMap }
}

export function validarEscenario(escenario) {
  const errores = []
  const estricto = escenario.estado === 'publicado'
  if (!escenario.nombre?.trim()) errores.push('Escribe un nombre para el escenario.')
  if (estricto && !escenario.escenas?.length) errores.push('Agrega al menos una escena.')
  if (estricto && (!escenario.primeraEscenaId || !escenario.escenas.some((e) => e.id === escenario.primeraEscenaId))) errores.push('Selecciona una primera escena válida.')
  const ids = new Set(escenario.escenas.map((e) => e.id))
  for (const escena of escenario.escenas) {
    if (estricto && escena.opciones.length > 3) errores.push(`La escena «${escena.titulo}» no puede tener más de tres opciones.`)
    if (estricto && (!escena.titulo?.trim() || !escena.situacion?.trim())) errores.push(`Completa el título y la situación de «${escena.titulo || 'escena sin título'}».`)
    if (escena.esFin) {
      if (escena.opciones.length) errores.push(`La escena final «${escena.titulo}» no puede tener opciones.`)
    } else {
      if (estricto && !escena.pregunta?.trim()) errores.push(`Escribe la pregunta de «${escena.titulo}».`)
      if (estricto && !escena.opciones.length) errores.push(`Agrega al menos una opción a «${escena.titulo}».`)
      for (const opcion of escena.opciones) {
        if (estricto && !opcion.texto?.trim()) errores.push(`Completa el texto de todas las opciones en «${escena.titulo}».`)
        if (opcion.siguienteEscenaId && !ids.has(opcion.siguienteEscenaId)) errores.push(`Asigna a cada opción de «${escena.titulo}» una escena de destino existente.`)
        if (estricto && !opcion.siguienteEscenaId) errores.push(`Asigna a cada opción de «${escena.titulo}» una escena de destino existente.`)
      }
    }
  }
  if (escenario.estado === 'publicado' && ids.size && escenario.primeraEscenaId) {
    const escenas = new Map(escenario.escenas.map((e) => [e.id, e]))
    const visiting = new Set()
    const visited = new Set()
    const cycle = (id) => {
      if (visiting.has(id)) return true
      if (visited.has(id)) return false
      visiting.add(id)
      const escena = escenas.get(id)
      const found = !!escena && !escena.esFin && escena.opciones.some((o) => o.siguienteEscenaId && cycle(o.siguienteEscenaId))
      visiting.delete(id); visited.add(id)
      return found
    }
    const reachable = new Set()
    const walk = (id) => { if (reachable.has(id)) return; reachable.add(id); for (const o of escenas.get(id)?.opciones ?? []) if (o.siguienteEscenaId && escenas.has(o.siguienteEscenaId)) walk(o.siguienteEscenaId) }
    walk(escenario.primeraEscenaId)
    if (cycle(escenario.primeraEscenaId)) errores.push('El recorrido tiene ciclos; cada ejecución debe poder terminar.')
    if (reachable.size !== escenario.escenas.length) errores.push('Todas las escenas deben poder alcanzarse desde la primera escena.')
    const toFinal = (id, seen = new Set()) => {
      if (seen.has(id)) return false
      const scene = escenas.get(id)
      if (!scene) return false
      if (scene.esFin) return true
      const nextSeen = new Set(seen); nextSeen.add(id)
      return scene.opciones.some((o) => o.siguienteEscenaId && toFinal(o.siguienteEscenaId, nextSeen))
    }
    if (!toFinal(escenario.primeraEscenaId)) errores.push('La primera escena no tiene una ruta hasta una escena final.')
  }
  return errores
}
