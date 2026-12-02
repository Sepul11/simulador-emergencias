import { supabase } from '../config/supabase'

const API_URL = (import.meta.env.VITE_API_URL?.trim() || (import.meta.env.DEV ? 'http://localhost:3000/api' : '')).replace(/\/$/, '')

export class ApiError extends Error {
  constructor(message, status, details) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.details = details
  }
}

function getApiUrl() {
  if (!API_URL) throw new ApiError('La API no está configurada. Define VITE_API_URL para este entorno.', 0)
  if (import.meta.env.PROD && !API_URL.startsWith('/')) {
    let parsed
    try { parsed = new URL(API_URL) } catch { throw new ApiError('VITE_API_URL debe ser una URL HTTPS válida en producción.', 0) }
    if (parsed.protocol !== 'https:') throw new ApiError('La API de producción debe usar HTTPS.', 0)
  }
  return API_URL
}

export async function apiRequest(path, options = {}) {
  const { data: { session } } = await supabase.auth.getSession()
  const headers = new Headers(options.headers || {})
  if (session?.access_token) headers.set('Authorization', `Bearer ${session.access_token}`)
  if (options.body && !headers.has('Content-Type')) headers.set('Content-Type', 'application/json')
  let response
  try { response = await fetch(`${getApiUrl()}${path}`, { ...options, headers }) }
  catch { throw new ApiError('No fue posible conectar con el servidor. Revisa tu conexión e inténtalo de nuevo.', 0) }
  if (response.status === 204) return null
  const payload = await response.json().catch(() => ({}))
  if (!response.ok) {
    if (response.status === 401) await supabase.auth.signOut()
    throw new ApiError(payload.error || 'La solicitud no pudo completarse.', response.status, payload.details)
  }
  return payload
}

export const api = {
  me: () => apiRequest('/me'),
  scenarios: (mine = false) => apiRequest(`/scenarios${mine ? '?mine=true' : ''}`),
  saveScenario: (scenario, isNew = false) => apiRequest(!isNew && scenario.id ? `/scenarios/${scenario.id}` : '/scenarios', { method: !isNew && scenario.id ? 'PUT' : 'POST', body: JSON.stringify(scenario) }),
  deleteScenario: (id) => apiRequest(`/scenarios/${id}`, { method: 'DELETE' }),
  sessions: () => apiRequest('/sessions'),
  saveSession: (session) => apiRequest('/sessions', { method: 'POST', body: JSON.stringify(session) }),
  deleteSessions: () => apiRequest('/sessions', { method: 'DELETE' }),
  adminProfiles: () => apiRequest('/admin/profiles'),
  setProfileStatus: (id, status) => apiRequest(`/admin/profiles/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),
}

export async function verificarBackend() {
  const response = await fetch(`${getApiUrl()}/health`)
  if (!response.ok) throw new ApiError('Error al conectar con el backend', response.status)
  return response.json()
}
