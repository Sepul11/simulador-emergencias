import { useNavigate, useLocation } from 'react-router-dom'
import { useState } from 'react'
import { useAuth } from '../context/AuthContext'

const navItems = [
  { label: 'Inicio', path: '/dashboard', icon: '⊞' },
  { label: 'Preparación', path: '/info-seguridad', icon: '🛡️' },
  { label: 'Simulaciones', path: '/simulaciones', icon: '🎯' },
  { label: 'Estadísticas', path: '/estadisticas', icon: '📊' },
  { label: 'Editor', path: '/editor', icon: '🏗️' },
  { label: 'Guía', path: '/guia', icon: '📖' },
]

export default function Navbar() {
  const { user, profile, signOut } = useAuth()
  const [error, setError] = useState('')
  const navigate = useNavigate()
  const location = useLocation()

  const handleSignOut = async () => {
    setError('')
    try { await signOut(); if (user?.id) sessionStorage.removeItem(`sim_progress_${user.id}`); navigate('/login') }
    catch { setError('No se pudo cerrar la sesión. Inténtalo de nuevo.') }
  }

  return (
    <header className="navbar">
      <div className="navbar-brand">
        <span className="navbar-logo-frame">
          <img className="navbar-logo" src="/images/logofca.png" alt="" />
        </span>
        <div className="navbar-title">
          <span className="navbar-name">Simulador Educativo</span>
          <span className="navbar-org">Fundación Crece y Aprende en Valores</span>
        </div>
      </div>

      <nav className="navbar-nav">
        {[...navItems, ...(profile?.role === 'administrator' ? [{ label: 'Usuarios', path: '/admin/usuarios', icon: '👥' }] : [])].map((item) => (
          <button
            key={item.path}
            className={`nav-link ${location.pathname === item.path || location.pathname.startsWith(`${item.path}/`) ? 'active' : ''}`}
            onClick={() => navigate(item.path)}
          >
            <span>{item.icon}</span>
            <span>{item.label}</span>
          </button>
        ))}
      </nav>

      <div className="navbar-user">
        {error && <span role="alert" className="login-error">{error}</span>}
        <span className="user-email">{user?.email}</span>
        <button className="btn-signout" onClick={handleSignOut} title="Cerrar sesión">
          <span>⎋</span>
          <span>Salir</span>
        </button>
      </div>
    </header>
  )
}
