import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import Navbar from '../components/Navbar'
import ConfirmDialog from '../components/ConfirmDialog'
import {
  getEscenariosCustom,
} from '../utils/escenariosCustom'
import { api } from '../services/Api'
import { getHistorial } from '../utils/historial'
import { simulaciones } from '../data/simulaciones'

export default function EditorPage() {
  const navigate = useNavigate()
  const [escenarios, setEscenarios] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')
  const [importando, setImportando] = useState(false)
  const [importacion, setImportacion] = useState('')
  const [confirmDialog, setConfirmDialog] = useState(null)
  const [eliminando, setEliminando] = useState(false)
  const [cambiandoEstadoId, setCambiandoEstadoId] = useState('')
  const [aviso, setAviso] = useState('')
  const locales = getEscenariosCustom()
  const historialLocal = getHistorial()

  const cargar = () => {
    setCargando(true); setError('')
    return api.scenarios(true).then((rows) => { setEscenarios(rows); return true }).catch((e) => { setError(e.message); return false }).finally(() => setCargando(false))
  }
  useEffect(() => { cargar() }, [])

  const handleEliminar = (id, nombre) => setConfirmDialog({ type: 'delete', id, nombre })

  const confirmarEliminacion = async () => {
    if (!confirmDialog || confirmDialog.type !== 'delete') return
    setEliminando(true); setError(''); setAviso('')
    try {
      await api.deleteScenario(confirmDialog.id)
      setEscenarios((list) => list.filter((item) => item.id !== confirmDialog.id))
      setAviso(`El escenario «${confirmDialog.nombre || 'Sin nombre'}» se eliminó.`)
      setConfirmDialog(null)
    } catch (e) { setError(e.message || 'No fue posible eliminar el escenario.') }
    finally { setEliminando(false) }
  }

  const handleToggleEstado = async (escenario) => {
    const nuevo = {
      ...escenario,
      estado: escenario.estado === 'publicado' ? 'borrador' : 'publicado',
    }
    setCambiandoEstadoId(escenario.id); setError(''); setAviso('')
    try {
      await api.saveScenario(nuevo)
      const listaActualizada = await cargar()
      if (listaActualizada) setAviso(escenario.estado === 'publicado' ? 'El escenario quedó como borrador.' : 'El escenario se publicó correctamente.')
    } catch (e) { setError(e.details?.join(' ') || e.message) }
    finally { setCambiandoEstadoId('') }
  }

  const importarLocales = async () => {
    setImportando(true); setError(''); setImportacion('')
    let importedScenarios = 0; let importedSessions = 0; const failures = []
    for (const scenario of locales) {
      try { await api.saveScenario({ ...scenario, estado: 'borrador' }, true); importedScenarios++ }
      catch (e) { failures.push(`Escenario «${scenario.nombre || 'sin nombre'}»: ${e.message}`) }
    }
    for (const entry of historialLocal) {
      try {
        const builtIn = simulaciones.find((sim) => sim.id === entry.tipo)
        const customName = locales.find((scenario) => scenario.id === entry.tipo)?.nombre
        await api.saveSession({ sessionId: /^[0-9a-f-]{36}$/i.test(entry.id || '') ? entry.id : crypto.randomUUID(), scenarioId: customName ? entry.tipo : null, scenarioType: entry.tipo, scenarioName: customName || builtIn?.nombre || entry.tipo, outcome: ['excelente', 'aceptable', 'critico'].includes(entry.resultado) ? entry.resultado : 'aceptable', startedAt: entry.fecha, decisions: entry.decisiones ?? [] })
        importedSessions++
      } catch (e) { failures.push(`Resultado ${entry.id || ''}: ${e.message}`) }
    }
    setImportacion(`Importados: ${importedScenarios} escenarios como borrador y ${importedSessions} resultados.${failures.length ? ` ${failures.length} elementos no se importaron; los datos locales siguen intactos.` : ''}`)
    if (failures.length) setError(failures.slice(0, 3).join(' '))
    setConfirmDialog(null)
    cargar(); setImportando(false)
  }

  return (
    <div className="app-layout">
      <Navbar />
      <main className="editor-list-page">
        {error && <div className="login-error" role="alert">{error}</div>}
        {aviso && <div className="operation-notice success" role="status">{aviso}</div>}
        {cargando && <div className="editor-info" role="status">Cargando escenarios…</div>}

        <div className="editor-list-header">
          <div>
            <h1 className="editor-list-titulo">Editor de escenarios</h1>
            <p className="editor-list-subtitulo">
              Crea y administra tus propios simulacros sin necesidad de programar.
            </p>
          </div>
          <button className="btn-nuevo-escenario" onClick={() => navigate('/editor/nuevo')}>
            + Nuevo escenario
          </button>
        </div>

        {/* Info de integración */}
        <div className="editor-info">
          <span>💡</span>
          <p>
            Los escenarios <strong>publicados</strong> aparecen automáticamente en la página de Simulaciones junto con
            los escenarios de Sismo e Incendio.
          </p>
        </div>
        {(locales.length > 0 || historialLocal.length > 0) && <div className="editor-info">
          <p>Este navegador conserva {locales.length} escenarios y {historialLocal.length} resultados locales antiguos. Solo se copiarán si confirmas que pertenecen a esta cuenta. Los escenarios importados quedarán como borrador y los originales no se borrarán.</p>
          <button className="btn-editor-accion btn-editar" disabled={importando || cargando} onClick={() => setConfirmDialog({ type: 'import' })}>{importando ? 'Importando…' : 'Importar datos locales a mi cuenta'}</button>
          {importacion && <p role="status">{importacion}</p>}
        </div>}

        {!cargando && escenarios.length === 0 ? (
          <div className="editor-empty">
            <span>🏗️</span>
            <h2>No hay escenarios personalizados</h2>
            <p>Crea un escenario educativo de emergencia para las actividades que facilitarás en la fundación.</p>
            <button className="btn-nuevo-escenario" onClick={() => navigate('/editor/nuevo')}>
              + Crear primer escenario
            </button>
          </div>
        ) : (
          <div className="editor-cards">
            {escenarios.map((esc) => (
              <div key={esc.id} className="editor-card">
                <div className="editor-card-left">
                  <div className="editor-card-icon" style={{ background: esc.colorBg, borderColor: esc.colorBorder }}>
                    {esc.icon}
                  </div>
                </div>
                <div className="editor-card-body">
                  <div className="editor-card-row">
                    <h3 className="editor-card-nombre">{esc.nombre || 'Sin nombre'}</h3>
                    <span className={`editor-estado-badge ${esc.estado}`}>
                      {esc.estado === 'publicado' ? '✓ Publicado' : '✎ Borrador'}
                    </span>
                  </div>
                  <p className="editor-card-desc">{esc.descripcion || 'Sin descripción'}</p>
                  <div className="editor-card-meta">
                    <span>📋 {esc.escenas?.length ?? 0} escenas</span>
                    <span>·</span>
                    <span>⏱ {esc.duracion}</span>
                    {esc.primeraEscenaId && <span>· ✓ Primera escena configurada</span>}
                  </div>
                </div>
                <div className="editor-card-acciones">
                  <button
                    className="btn-editor-accion btn-editar"
                    onClick={() => navigate(`/editor/${esc.id}`)}
                  >
                    ✎ Editar
                  </button>
                  <button
                    className={`btn-editor-accion ${esc.estado === 'publicado' ? 'btn-despublicar' : 'btn-publicar'}`}
                    disabled={cambiandoEstadoId === esc.id}
                    onClick={() => handleToggleEstado(esc)}
                  >
                    {cambiandoEstadoId === esc.id ? 'Guardando…' : esc.estado === 'publicado' ? '↓ Ocultar' : '↑ Publicar'}
                  </button>
                  <button
                    className="btn-editor-accion btn-eliminar"
                    onClick={() => handleEliminar(esc.id, esc.nombre)}
                  >
                    ✕
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
      <ConfirmDialog
        open={!!confirmDialog}
        title={confirmDialog?.type === 'delete' ? 'Eliminar escenario' : 'Importar datos locales'}
        message={confirmDialog?.type === 'delete'
          ? `Se eliminará el escenario «${confirmDialog.nombre || 'Sin nombre'}» y sus escenas. Esta acción no se puede deshacer.`
          : `Se copiarán ${locales.length} escenarios como borradores y ${historialLocal.length} resultados a la cuenta actual. Podrían pertenecer a otra persona que usó este navegador. Confirma solo si tienes autorización; los datos locales originales se conservarán.`}
        confirmLabel={confirmDialog?.type === 'delete' ? 'Eliminar escenario' : 'Importar datos'}
        destructive={confirmDialog?.type === 'delete'}
        busy={eliminando || importando}
        onCancel={() => setConfirmDialog(null)}
        onConfirm={confirmDialog?.type === 'delete' ? confirmarEliminacion : importarLocales}
      />
    </div>
  )
}
