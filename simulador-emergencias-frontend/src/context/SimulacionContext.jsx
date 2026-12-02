import { createContext, useContext, useEffect, useRef, useState } from 'react'
import { escenas as escenariosHardcoded } from '../data/simulaciones'
import { api } from '../services/Api'
import { useAuth } from './AuthContext'

const SimulacionContext = createContext(null)

export function SimulacionProvider({ children }) {
  const { user } = useAuth()
  const [sesion, setSesion] = useState(null)
  // Mapa de escenas custom cargadas al iniciar una simulación custom
  const [customScenesMap, setCustomScenesMap] = useState({})
  const persistidas = useRef(new Set())

  useEffect(() => {
    if (!user?.id) return
    try {
      const saved = sessionStorage.getItem(`sim_progress_${user.id}`)
      if (saved) {
        const data = JSON.parse(saved)
        if (data.sesion && !data.sesion.id) data.sesion.id = crypto.randomUUID()
        setSesion(data.sesion ?? null)
        setCustomScenesMap(data.customScenesMap ?? {})
      }
    } catch { sessionStorage.removeItem(`sim_progress_${user.id}`) }
  }, [user?.id])

  useEffect(() => {
    if (!user?.id || !sesion) return
    try { sessionStorage.setItem(`sim_progress_${user.id}`, JSON.stringify({ sesion, customScenesMap })) } catch { /* storage may be unavailable */ }
  }, [user?.id, sesion, customScenesMap])

  const iniciarSimulacion = (tipo, primeraEscena, escenesMap = null, simulacion = null) => {
    if (escenesMap) setCustomScenesMap(escenesMap)
    else setCustomScenesMap({})
    setSesion({ id: crypto.randomUUID(), tipo, simulacion, startedAt: new Date().toISOString(), decisiones: [], historial: [primeraEscena], resultadoFinal: null })
  }

  const registrarDecision = (escenaId, opcionId, opcionTexto, nextEscenaId) => {
    setSesion((prev) => ({
      ...prev,
      decisiones: [...prev.decisiones, { escenaId, opcionId, opcionTexto }],
      historial: [...(prev.historial ?? []), nextEscenaId],
    }))
  }

  const setResultadoFinal = (resultado) => {
    setSesion((prev) => ({ ...prev, resultadoFinal: resultado }))
  }

  // Guarda la sesión en el historial (llamado desde ResultadoPage con las decisiones enriquecidas)
  const persistirSesion = (decisionesDetalladas) => {
    if (!sesion) return
    if (persistidas.current.has(sesion.id)) return Promise.resolve()
    persistidas.current.add(sesion.id)
    return api.saveSession({
      sessionId: sesion.id,
      scenarioId: sesion.simulacion?.esCustom ? sesion.tipo : null,
      scenarioType: sesion.tipo,
      scenarioName: sesion.simulacion?.nombre ?? sesion.tipo,
      outcome: sesion.resultadoFinal ?? 'aceptable',
      startedAt: sesion.startedAt,
      decisions: decisionesDetalladas,
    }).catch((error) => { persistidas.current.delete(sesion.id); throw error })
  }

  const goBack = () => {
    if (!sesion?.historial || sesion.historial.length <= 1) return null
    const newHistorial = sesion.historial.slice(0, -1)
    const newDecisiones = sesion.decisiones.slice(0, -1)
    const prevEscenaId = newHistorial[newHistorial.length - 1]
    setSesion((prev) => ({ ...prev, historial: newHistorial, decisiones: newDecisiones }))
    return prevEscenaId
  }

  // Busca una escena primero en el mapa custom, luego en el hardcodeado
  const getEscena = (escenaId) => customScenesMap[escenaId] ?? escenariosHardcoded[escenaId] ?? null

  const reiniciar = () => {
    setSesion(null)
    setCustomScenesMap({})
    if (user?.id) sessionStorage.removeItem(`sim_progress_${user.id}`)
  }

  return (
    <SimulacionContext.Provider
      value={{ sesion, iniciarSimulacion, registrarDecision, setResultadoFinal, persistirSesion, goBack, reiniciar, getEscena, customScenesMap }}
    >
      {children}
    </SimulacionContext.Provider>
  )
}

export function useSimulacion() {
  return useContext(SimulacionContext)
}
