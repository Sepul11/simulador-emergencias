import { useCallback, useEffect, useState } from 'react'
import Navbar from '../components/Navbar'
import ConfirmDialog from '../components/ConfirmDialog'
import { api } from '../services/Api'

export default function AdminUsersPage() {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [busyId, setBusyId] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [pendingAction, setPendingAction] = useState(null)
  const load = useCallback(() => { setLoading(true); setError(''); api.adminProfiles().then(setUsers).catch((e) => setError(e.message)).finally(() => setLoading(false)) }, [])
  useEffect(() => { load() }, [load])
  const setStatus = async () => {
    if (!pendingAction) return
    const { user, status } = pendingAction
    setBusyId(user.id); setError('')
    try {
      const updated = await api.setProfileStatus(user.id, status)
      setUsers((rows) => rows.map((row) => row.id === user.id ? { ...row, ...updated } : row))
      setNotice(`Estado actualizado: ${status === 'active' ? 'acceso autorizado' : status === 'disabled' ? 'cuenta deshabilitada' : 'cuenta pendiente'}.`)
      setPendingAction(null)
    }
    catch (e) { setError(e.message); setPendingAction(null) }
    finally { setBusyId('') }
  }
  const askStatus = (user, status) => { setNotice(''); setPendingAction({ user, status }) }
  const pendingStatus = pendingAction?.status
  const pendingName = pendingAction?.user?.display_name || pendingAction?.user?.email || 'esta cuenta'
  return <div className="app-layout"><Navbar /><main className="editor-list-page admin-users-page">
    <h1 className="editor-list-titulo">Gestión de usuarios</h1>
    <p className="editor-list-subtitulo">Activa o deshabilita cuentas. Los roles se asignan únicamente mediante una operación administrativa en Supabase.</p>
    {error && <div className="login-error" role="alert">{error}<button onClick={load}>Reintentar</button></div>}
    {notice && <div className="operation-notice success" role="status">{notice}</div>}
    {loading ? <p role="status">Cargando cuentas…</p> : users.length === 0 ? <div className="editor-empty"><span>👥</span><h2>No hay usuarios registrados</h2><p>Las cuentas nuevas aparecerán aquí cuando se registren.</p></div> : <div className="editor-cards">{users.map((user) => <article className="editor-card" key={user.id}>
      <div className="editor-card-body"><h2 className="editor-card-nombre">{user.display_name || user.email}</h2><p>{user.role === 'facilitator' ? 'Personal educativo' : user.role === 'administrator' ? 'Administrador' : user.role} · {user.status === 'active' ? 'Activo' : user.status === 'pending' ? 'Pendiente' : user.status === 'disabled' ? 'Deshabilitado' : user.status}</p><p>{user.email}</p><p>Creada: {new Date(user.created_at).toLocaleDateString('es-CO')}</p></div>
      {user.role === 'facilitator' && <div className="editor-card-acciones">
        {user.status !== 'active' && <button className="btn-editor-accion btn-publicar" disabled={busyId === user.id} onClick={() => askStatus(user, 'active')}>Autorizar</button>}
        {user.status !== 'disabled' && <button className="btn-editor-accion btn-despublicar" disabled={busyId === user.id} onClick={() => askStatus(user, 'disabled')}>Deshabilitar</button>}
        {user.status === 'disabled' && <button className="btn-editor-accion btn-publicar" disabled={busyId === user.id} onClick={() => askStatus(user, 'pending')}>Volver a pendiente</button>}
      </div>}
    </article>)}</div>}
  </main>
  <ConfirmDialog
    open={!!pendingAction}
    title={pendingStatus === 'disabled' ? 'Deshabilitar cuenta' : pendingStatus === 'active' ? 'Autorizar acceso' : 'Devolver cuenta a pendiente'}
    message={pendingStatus === 'disabled'
      ? `La cuenta de ${pendingName} perderá acceso a los módulos privados. ¿Confirmas este cambio?`
      : pendingStatus === 'active'
        ? `La cuenta de ${pendingName} podrá acceder a las funciones privadas de la aplicación. ¿Confirmas la autorización?`
        : `La cuenta de ${pendingName} quedará pendiente de autorización y no podrá acceder a los módulos privados. ¿Continuar?`}
    confirmLabel={pendingStatus === 'disabled' ? 'Deshabilitar' : pendingStatus === 'active' ? 'Autorizar acceso' : 'Cambiar estado'}
    destructive={pendingStatus === 'disabled'}
    busy={!!busyId}
    onCancel={() => setPendingAction(null)}
    onConfirm={setStatus}
  />
  </div>
}
