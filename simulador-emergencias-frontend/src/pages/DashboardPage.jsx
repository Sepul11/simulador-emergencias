import { useNavigate } from 'react-router-dom'
import Navbar from '../components/Navbar'
import { useAuth } from '../context/AuthContext'

const modules = [
  {
    id: 'info-seguridad',
    icon: '🛡️',
    title: 'Información de Seguridad',
    desc: 'Consulta material general de preparación. Las rutas y procedimientos deben confirmarse con el plan oficial de la fundación.',
    path: '/info-seguridad',
    color: '#e63946',
    tag: 'Material de preparación',
  },
  {
    id: 'simulacion',
    icon: '🎯',
    title: 'Simulaciones',
    desc: 'Realiza simulacros de emergencia con tu grupo: sismo e incendio con escenas interactivas.',
    path: '/simulaciones',
    color: '#f4a261',
    tag: 'Sismo · Incendio',
  },
  {
    id: 'reportes',
    icon: '📊',
    title: 'Reportes',
    desc: 'Consulta el historial y resultados de los simulacros realizados.',
    path: '/estadisticas',
    color: '#4895ef',
    tag: 'Resultados e historial',
  },
  {
    id: 'editor',
    icon: '🧩',
    title: 'Editor de escenarios',
    desc: 'Diseña y administra escenarios educativos personalizados para las actividades del personal educativo.',
    path: '/editor',
    color: '#572477',
    tag: 'Creación y edición',
  },
  {
    id: 'guia',
    icon: '📘',
    title: 'Guía para personal educativo',
    desc: 'Consulta la orientación de uso, el modo proyector y las funciones disponibles en la aplicación.',
    path: '/guia',
    color: '#079dbb',
    tag: 'Orientación de uso',
  },
]

export default function DashboardPage() {
  const { user } = useAuth()
  const navigate = useNavigate()

  const firstName = user?.email?.split('@')[0] ?? 'Personal educativo'

  return (
    <div className="app-layout">
      <Navbar />
      <main className="dashboard">
        <div className="dashboard-hero">
          <div className="hero-text">
            <p className="hero-greeting">Te damos la bienvenida,</p>
            <h1 className="hero-name">{firstName}</h1>
            <p className="hero-role">Personal adulto · Fundación Crece y Aprende en Valores</p>
          </div>
          <div className="hero-badge">
            <span>🚨</span>
            <span>Espacio para el personal educativo</span>
          </div>
        </div>

        <section className="dashboard-section">
          <h2 className="section-title">¿Qué deseas preparar hoy?</h2>
          <div className="modules-grid">
            {modules.map((mod) => (
              <button
                type="button"
                key={mod.id}
                id={`module-${mod.id}`}
                className={`module-card ${mod.disabled ? 'disabled' : ''}`}
                disabled={!!mod.disabled}
                onClick={() => !mod.disabled && navigate(mod.path)}
                style={{ '--card-accent': mod.color }}
              >
                <div className="module-tag" style={{ color: mod.color }}>
                  {mod.tag}
                </div>
                <div className="module-icon">{mod.icon}</div>
                <h3 className="module-title">{mod.title}</h3>
                <p className="module-desc">{mod.desc}</p>
                {!mod.disabled && (
                  <span className="module-cta">
                    Abrir <span>→</span>
                  </span>
                )}
              </button>
            ))}
          </div>
        </section>
      </main>
    </div>
  )
}
