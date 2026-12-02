import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function AccessPendingPage() {
  const { user, profile, profileError, signOut } = useAuth()
  const navigate = useNavigate()
  const pending = profile?.status === 'pending'
  const disabled = profile?.status === 'disabled'
  const leave = async () => { try { await signOut() } finally { navigate('/login') } }
  return <div className="login-bg"><div className="login-card">
    <div className="login-logo-wrap"><img className="login-official-logo" src="/images/logofca.png" alt="Logo de la Fundación Crece y Aprende en Valores" /></div>
    <h1 className="login-title">Fundación Crece y Aprende en Valores</h1>
    <p className="login-subtitle">{pending ? 'Tu cuenta está pendiente de autorización.' : disabled ? 'Tu cuenta está deshabilitada.' : 'No pudimos verificar tus permisos.'}</p>
    <p className="login-desc">{profileError || (user?.email ? `Cuenta: ${user.email}` : '')}</p>
    <p>El acceso está destinado a docentes y personal educativo adulto autorizado. Contacta a la persona administradora para revisar tu solicitud.</p>
    <button className="btn-login" onClick={leave}>Cerrar sesión</button>
  </div></div>
}
