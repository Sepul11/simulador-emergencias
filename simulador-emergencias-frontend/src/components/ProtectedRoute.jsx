import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function ProtectedRoute({ children, role }) {
  const { user, profile, loading } = useAuth()

  if (loading) return <main className="escena-error" role="status"><p>Verificando sesión y permisos…</p></main>
  if (!user) {
    return <Navigate to="/login" replace />
  }
  if (!profile || profile.status !== 'active') return <Navigate to="/access-pending" replace />
  if (role && profile.role !== role) return <Navigate to="/dashboard" replace />

  return children
}
