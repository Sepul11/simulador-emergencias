import { useState } from 'react'
import Navbar from '../components/Navbar'
import { categorias } from '../data/infoSeguridad'

export default function InfoSeguridadPage() {
  const [categoriaActiva, setCategoriaActiva] = useState(categorias[0].id)
  const categoria = categorias.find((item) => item.id === categoriaActiva) ?? categorias[0]

  return (
    <div className="app-layout">
      <Navbar />
      <main className="info-page info-educativa-page">
        <header className="plan-header">
          <div className="plan-heading-copy">
            <p className="plan-kicker">Preparación institucional · Cali, Colombia</p>
            <h1 className="info-title">Preparación para emergencias</h1>
            <p className="info-subtitle">Orientación para docentes y personal educativo adulto de la fundación.</p>
            <p className="plan-source">Fuente: <strong>Plan de Emergencias de la Fundación Crece y Aprende en Valores</strong> · Versión 2.0 · El PDF adjunto indica septiembre de 2025 en su portada</p>
          </div>
          <div className="plan-building" aria-label="Infraestructura institucional de dos pisos">
            <span aria-hidden="true">🏫</span>
            <span>Infraestructura de dos pisos</span>
          </div>
        </header>

        <aside className="plan-disclaimer" aria-label="Alcance de esta herramienta">
          <span className="plan-disclaimer-icon" aria-hidden="true">ℹ️</span>
          <p><strong>Herramienta educativa complementaria.</strong> Este simulador no reemplaza el plan oficial ni las instrucciones de los organismos de emergencia. Los datos marcados como pendientes requieren validación institucional.</p>
        </aside>

        <div className="plan-layout">
          <nav className="plan-nav" aria-label="Secciones del plan de emergencias">
            {categorias.map((item) => (
              <button
                key={item.id}
                id={`cat-${item.id}`}
                type="button"
                className={`plan-nav-item ${categoriaActiva === item.id ? 'active' : ''}`}
                onClick={() => setCategoriaActiva(item.id)}
                aria-current={categoriaActiva === item.id ? 'page' : undefined}
                aria-pressed={categoriaActiva === item.id}
              >
                <span className="plan-nav-icon" aria-hidden="true">{item.icon}</span>
                <span>{item.nombre}</span>
                {item.pendiente && <span className="plan-nav-pending" aria-label="Requiere validación">!</span>}
              </button>
            ))}
          </nav>

          <section className={`plan-section ${categoria.pendiente ? 'is-pending' : ''}`} key={categoria.id} aria-labelledby="plan-section-title">
            <div className="plan-section-heading">
              <span className="plan-section-icon" aria-hidden="true">{categoria.icon}</span>
              <div className="plan-section-heading-copy">
                <div className="plan-section-title-row">
                  <h2 id="plan-section-title">{categoria.nombre}</h2>
                  {categoria.pendiente && <span className="plan-status">Pendiente de validación</span>}
                </div>
                <p>{categoria.resumen}</p>
              </div>
            </div>

            {categoria.nota && <p className="plan-note"><span aria-hidden="true">🔎</span>{categoria.nota}</p>}

            <div className="plan-card-grid">
              {categoria.secciones.map((seccion) => (
                <article className={`plan-card ${seccion.telefono ? 'plan-contact-card' : ''}`} key={seccion.titulo}>
                  <div className="plan-card-icon" aria-hidden="true">{seccion.icon}</div>
                  <div className="plan-card-body">
                    <h3>{seccion.titulo}</h3>
                    {seccion.texto && <p>{seccion.texto}</p>}
                    {seccion.telefono && (
                      <a className="plan-phone" href={`tel:${seccion.telefono}`} aria-label={`Llamar a ${seccion.titulo}, ${seccion.telefono}`}>
                        {seccion.telefono}<span aria-hidden="true">↗</span>
                      </a>
                    )}
                    {categoria.pendiente && <span className="plan-pending-label">Por confirmar con la fundación</span>}
                  </div>
                </article>
              ))}
            </div>

            <footer className="plan-section-footer">
              <span>Fundación Crece y Aprende en Valores · Cali, Colombia</span>
              <span>Referencia institucional: Plan de Emergencias v2.0 · fecha indicada en la portada del PDF adjunto: septiembre de 2025</span>
            </footer>
          </section>
        </div>
      </main>
    </div>
  )
}
