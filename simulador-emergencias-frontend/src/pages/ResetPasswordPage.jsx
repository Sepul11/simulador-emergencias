import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '../config/supabase'

export default function ResetPasswordPage() {
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()
  const submit = async (event) => {
    event.preventDefault(); setError(''); setMessage('')
    if (password.length < 8) return setError('La contraseña debe tener al menos 8 caracteres.')
    if (password !== confirm) return setError('Las contraseñas no coinciden.')
    setLoading(true)
    try {
      const { error: updateError } = await supabase.auth.updateUser({ password })
      if (updateError) throw updateError
      setMessage('Contraseña actualizada. Ya puedes iniciar sesión.')
      try { await supabase.auth.signOut() } catch { /* la actualización ya se completó */ }
      setTimeout(() => navigate('/login'), 1800)
    } catch { setError('No se pudo actualizar la contraseña. El enlace puede haber expirado o ya se utilizó; solicita uno nuevo desde el inicio de sesión.') }
    finally { setLoading(false) }
  }
  return <div className="login-bg"><div className="login-card">
    <div className="login-logo-wrap"><img className="login-official-logo" src="/images/logofca.png" alt="Logo de la Fundación Crece y Aprende en Valores" /></div>
    <h1 className="login-title">Restablecer contraseña</h1>
    <p className="login-subtitle">Fundación Crece y Aprende en Valores</p>
    <p className="login-desc">Elige una contraseña nueva para tu cuenta.</p>
    <form className="login-form" onSubmit={submit}>
      <label className="field-label" htmlFor="new-password">Nueva contraseña</label>
      <input id="new-password" className="field-input" type="password" autoComplete="new-password" minLength={8} required value={password} onChange={(e) => setPassword(e.target.value)} disabled={loading} />
      <label className="field-label" htmlFor="confirm-password">Confirmar contraseña</label>
      <input id="confirm-password" className="field-input" type="password" autoComplete="new-password" minLength={8} required value={confirm} onChange={(e) => setConfirm(e.target.value)} disabled={loading} />
      {error && <p className="login-error" role="alert">{error}</p>}{message && <p className="login-success" role="status">{message}</p>}
      <button className="btn-login" type="submit" disabled={loading}>{loading ? 'Actualizando…' : 'Actualizar contraseña'}</button>
    </form>
    <Link to="/login" className="link">Volver al inicio de sesión</Link>
  </div></div>
}
