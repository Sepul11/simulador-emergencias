import { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../config/supabase'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [loading, setLoading] = useState(false)
  const { signIn, user, profile, loading: authLoading } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    if (user && !authLoading) navigate(profile?.status === 'active' ? '/dashboard' : '/access-pending', { replace: true })
  }, [user, profile, authLoading, navigate])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setNotice('')
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) { setError('Escribe un correo electrónico válido.'); return }
    if (!password) { setError('Escribe tu contraseña.'); return }
    setLoading(true)
    try {
      await signIn(email, password)
    } catch (err) {
      const message = String(err.message || '').toLowerCase()
      setError(message.includes('invalid login') || message.includes('invalid_credentials')
        ? 'Correo o contraseña incorrectos. Verifica tus datos e intenta de nuevo.'
        : message.includes('too many') ? 'Se realizaron muchos intentos. Espera unos minutos e inténtalo de nuevo.'
          : 'No fue posible iniciar sesión. Revisa tu conexión e inténtalo de nuevo.')
    } finally {
      setLoading(false)
    }
  }

  const handleRecovery = async () => {
    setError(''); setNotice('')
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) { setError('Escribe un correo válido para enviarte el enlace de recuperación.'); return }
    setLoading(true)
    try {
      const { error: recoveryError } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo: `${window.location.origin}/restablecer-contrasena` })
      if (recoveryError) throw recoveryError
      setNotice('Si el correo está registrado, recibirás un enlace para restablecer la contraseña.')
    } catch { setError('No fue posible enviar el enlace. Verifica la configuración de correo e inténtalo de nuevo.') }
    finally { setLoading(false) }
  }

  return (
    <div className="login-bg">
      {/* Animated background orbs */}
      <div className="orb orb-1" />
      <div className="orb orb-2" />
      <div className="orb orb-3" />

      <div className="login-card">
        <div className="login-header">
          <div className="login-logo-wrap">
            <img className="login-official-logo" src="/images/logofca.png" alt="Logo de la Fundación Crece y Aprende en Valores" />
          </div>
          <h1 className="login-title">Simulador Educativo de Emergencias</h1>
          <p className="login-subtitle">Fundación Crece y Aprende en Valores · Cali, Colombia</p>
          <p className="login-desc">Herramienta para docentes y personal educativo adulto autorizado. Los niños son beneficiarios indirectos.</p>
        </div>

        <form className="login-form" onSubmit={handleSubmit} noValidate>
          <div className="field-group">
            <label className="field-label" htmlFor="email">Correo electrónico</label>
            <input
              id="email"
              type="email"
              className="field-input"
              placeholder="nombre@correo.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              required
              disabled={loading}
            />
          </div>

          <div className="field-group">
            <label className="field-label" htmlFor="password">Contraseña</label>
            <input
              id="password"
              type="password"
              className="field-input"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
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
          {notice && <div className="login-success" role="status">{notice}</div>}

          <button
            type="submit"
            id="btn-login"
            className={`btn-login ${loading ? 'loading' : ''}`}
            disabled={loading}
          >
            {loading ? (
              <>
                <span className="spinner" />
                <span>Verificando...</span>
              </>
            ) : (
              <>
                <span>🔐</span>
                <span>Ingresar</span>
              </>
            )}
          </button>
        </form>
        <button type="button" className="link" onClick={handleRecovery} disabled={loading}>¿Olvidaste tu contraseña?</button>

        <div className="register-link">
          <span>¿Nuevo usuario?</span>
          <Link to="/register" className="link">Crear cuenta →</Link>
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
