import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { supabase } from '../config/supabase'

export default function RegisterPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Escribe un correo electrónico válido.')
      return
    }

    if (password !== confirm) {
      setError('Las contraseñas no coinciden.')
      return
    }
    if (password.length < 8) {
      setError('La contraseña debe tener al menos 8 caracteres.')
      return
    }

    setLoading(true)
    try {
      const { error: signUpError } = await supabase.auth.signUp({ email: email.trim(), password })
      if (signUpError) throw signUpError
      setSuccess('Solicitud de cuenta creada. El acceso requiere aprobación de un administrador. Si el proyecto solicita confirmar el correo, revisa tu bandeja de entrada.')
      setTimeout(() => navigate('/login'), 3000)
    } catch {
      setError('No fue posible crear la solicitud de cuenta. Verifica tus datos e inténtalo de nuevo.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-bg">
      <div className="orb orb-1" />
      <div className="orb orb-2" />
      <div className="orb orb-3" />

      <div className="login-card">
        <div className="login-header">
          <div className="login-logo-wrap">
            <img className="login-official-logo" src="/images/logofca.png" alt="Logo de la Fundación Crece y Aprende en Valores" />
          </div>
          <h1 className="login-title">Registro de usuarios</h1>
          <p className="login-subtitle">Fundación Crece y Aprende en Valores · Cali, Colombia</p>
          <p className="login-desc">Registro de usuarios docentes y personal educativo adulto. El acceso requiere autorización administrativa.</p>
        </div>

        <form className="login-form" onSubmit={handleSubmit} noValidate>
          <div className="field-group">
            <label className="field-label" htmlFor="reg-email">Correo electrónico</label>
            <input
              id="reg-email"
              type="email"
              className="field-input"
              placeholder="nombre@correo.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              disabled={loading}
            />
          </div>

          <div className="field-group">
            <label className="field-label" htmlFor="reg-password">Contraseña</label>
            <input
              id="reg-password"
              type="password"
              className="field-input"
              placeholder="Mínimo 8 caracteres"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              disabled={loading}
            />
          </div>

          <div className="field-group">
            <label className="field-label" htmlFor="reg-confirm">Confirmar contraseña</label>
            <input
              id="reg-confirm"
              type="password"
              className="field-input"
              placeholder="Repite la contraseña"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              required
              disabled={loading}
            />
          </div>

          {error && (
            <div className="login-error" role="alert">
              <span>⚠</span>
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="login-success" role="status">
              <span>✅</span>
              <span>{success}</span>
            </div>
          )}

          <button
            type="submit"
            id="btn-register"
            className={`btn-login ${loading ? 'loading' : ''}`}
            disabled={loading}
          >
            {loading ? (
              <><span className="spinner" /><span>Creando usuario...</span></>
            ) : (
              <><span>➕</span><span>Crear usuario</span></>
            )}
          </button>
        </form>

        <div className="register-link">
          <span>¿Ya tienes cuenta?</span>
          <Link to="/login" className="link">Iniciar sesión →</Link>
        </div>

        <footer className="login-footer">
          <span>Fundación Crece y Aprende en Valores</span>
          <span className="dot">·</span>
          <span>Uso exclusivo de personal adulto autorizado</span>
        </footer>
      </div>
    </div>
  )
}
