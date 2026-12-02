import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import app from '../dist/app.js';

const uuid = '123e4567-e89b-42d3-a456-426614174000';
const profiles = {
  'user-active': { id: 'user-active', email: 'active@example.test', role: 'facilitator', status: 'active', display_name: null },
  'user-pending': { id: 'user-pending', email: 'pending@example.test', role: 'facilitator', status: 'pending', display_name: null },
  'user-admin': { id: 'user-admin', email: 'admin@example.test', role: 'administrator', status: 'active', display_name: 'Admin' },
};
let authStub;
let apiServer;
let apiBase;
let stubBase;

before(async () => {
  authStub = createServer(async (req, res) => {
    const url = new URL(req.url, 'http://localhost');
    res.setHeader('content-type', 'application/json');
    if (url.pathname === '/auth/v1/user') {
      const id = req.headers.authorization?.replace(/^Bearer\s+/i, '');
      if (!profiles[id]) { res.writeHead(401); return res.end(JSON.stringify({ message: 'Invalid JWT' })); }
      return res.end(JSON.stringify({ id, email: profiles[id].email }));
    }
    if (url.pathname === '/rest/v1/profiles') {
      const id = url.searchParams.get('id')?.replace(/^eq\./, '');
      const rows = id ? [profiles[id]].filter(Boolean) : Object.values(profiles);
      return res.end(JSON.stringify(rows));
    }
    if (url.pathname === '/rest/v1/scenarios' || url.pathname === '/rest/v1/simulation_sessions') return res.end('[]');
    if (url.pathname === '/rest/v1/rpc/save_scenario' || url.pathname === '/rest/v1/rpc/record_simulation_session') return res.end(JSON.stringify(uuid));
    return res.end(JSON.stringify({}));
  });
  await new Promise((resolve) => authStub.listen(0, '127.0.0.1', resolve));
  stubBase = `http://127.0.0.1:${authStub.address().port}`;
  process.env.SUPABASE_URL = stubBase;
  process.env.SUPABASE_PUBLISHABLE_KEY = 'test-publishable-key';
  await new Promise((resolve) => { apiServer = app.listen(0, '127.0.0.1', resolve); });
  apiBase = `http://127.0.0.1:${apiServer.address().port}/api`;
});

after(async () => {
  await Promise.all([new Promise((resolve) => apiServer.close(resolve)), new Promise((resolve) => authStub.close(resolve))]);
});

const request = (path, token, options = {}) => fetch(`${apiBase}${path}`, {
  ...options,
  headers: { ...(options.body ? { 'content-type': 'application/json' } : {}), ...(token ? { authorization: `Bearer ${token}` } : {}), ...(options.headers || {}) },
});

test('health check reports API and Supabase reachability without credentials', async () => {
  const response = await request('/health');
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { status: 'ok', api: 'ok', supabaseReachable: true });
});

test('rejects absent and invalid Supabase access tokens', async () => {
  assert.equal((await request('/scenarios')).status, 401);
  assert.equal((await request('/scenarios', 'invalid-token')).status, 401);
});

test('rejects pending accounts and exposes their own session profile', async () => {
  const me = await request('/me', 'user-pending');
  assert.equal(me.status, 200);
  assert.equal((await me.json()).profile.status, 'pending');
  assert.equal((await request('/scenarios', 'user-pending')).status, 403);
});

test('restricts administrator endpoints to active administrators', async () => {
  assert.equal((await request('/admin/profiles', 'user-active')).status, 403);
  const response = await request('/admin/profiles', 'user-admin');
  assert.equal(response.status, 200);
  assert.equal((await response.json()).length, Object.keys(profiles).length);
});

test('administrator status API never accepts a role assignment', async () => {
  const denied = await request('/admin/profiles/user-active/status', 'user-admin', { method: 'PATCH', body: JSON.stringify({ status: 'administrator', role: 'administrator' }) });
  assert.equal(denied.status, 422);
  const response = await request('/admin/profiles/user-active/status', 'user-admin', { method: 'PATCH', body: JSON.stringify({ status: 'disabled', role: 'administrator' }) });
  assert.equal(response.status, 200);
  assert.equal((await response.json()).role, 'facilitator');
});

test('accepts valid scenarios and rejects missing destinations before persistence', async () => {
  const scenario = {
    id: uuid, nombre: 'Escenario de prueba', descripcion: 'Prueba', estado: 'publicado', primeraEscenaId: uuid,
    escenas: [
      { id: uuid, titulo: 'Inicio', situacion: 'Situación de prueba', pregunta: '¿Qué hacer?', paso: 1, esFin: false, opciones: [{ id: '223e4567-e89b-42d3-a456-426614174000', texto: 'Continuar', siguienteEscenaId: '323e4567-e89b-42d3-a456-426614174000', esCorrecta: true, feedback: '' }] },
      { id: '323e4567-e89b-42d3-a456-426614174000', titulo: 'Final', situacion: 'Final seguro', paso: 2, esFin: true, resultadoFin: 'excelente', opciones: [] },
    ],
  };
  const ok = await request('/scenarios', 'user-active', { method: 'POST', body: JSON.stringify(scenario) });
  assert.equal(ok.status, 201);
  assert.equal((await ok.json()).id, uuid);
  const invalid = structuredClone(scenario);
  invalid.escenas[0].opciones[0].siguienteEscenaId = null;
  const bad = await request('/scenarios', 'user-active', { method: 'POST', body: JSON.stringify(invalid) });
  assert.equal(bad.status, 422);
  assert.ok((await bad.json()).details.some((message) => message.includes('no apunta')));

  const cycle = structuredClone(scenario);
  cycle.escenas[0].opciones[0].siguienteEscenaId = uuid;
  const cycleResponse = await request('/scenarios', 'user-active', { method: 'POST', body: JSON.stringify(cycle) });
  assert.equal(cycleResponse.status, 422);
  assert.ok((await cycleResponse.json()).details.some((message) => message.includes('ciclos')));

  const orphan = structuredClone(scenario);
  orphan.escenas.push({ id: '423e4567-e89b-42d3-a456-426614174000', titulo: 'Escena huérfana', situacion: 'No conectada', esFin: true, opciones: [] });
  const orphanResponse = await request('/scenarios', 'user-active', { method: 'POST', body: JSON.stringify(orphan) });
  assert.equal(orphanResponse.status, 422);
  assert.ok((await orphanResponse.json()).details.some((message) => message.includes('alcanzables')));

  const deadEnd = structuredClone(scenario);
  deadEnd.escenas[0].opciones = [];
  const deadEndResponse = await request('/scenarios', 'user-active', { method: 'POST', body: JSON.stringify(deadEnd) });
  assert.equal(deadEndResponse.status, 422);
  assert.ok((await deadEndResponse.json()).details.some((message) => message.includes('pregunta y al menos una opción')));

  const draft = await request('/scenarios', 'user-active', { method: 'POST', body: JSON.stringify({ nombre: 'Borrador incompleto', estado: 'borrador', escenas: [], primeraEscenaId: null }) });
  assert.equal(draft.status, 201);
});

test('records completed session results for the authenticated user', async () => {
  const response = await request('/sessions', 'user-active', { method: 'POST', body: JSON.stringify({
    sessionId: uuid, scenarioType: 'sismo', scenarioName: 'Simulacro de Sismo', outcome: 'excelente',
    decisions: [{ numero: 1, situacionTitulo: 'Inicio', opcionTexto: 'Protegerse', esCorrecta: true }],
  }) });
  assert.equal(response.status, 201);
  assert.equal((await response.json()).id, uuid);
});
