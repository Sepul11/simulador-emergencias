import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { createClient } from '@supabase/supabase-js';

let server;
let url;
let lastRecovery;
let lastRecoveryHeaders;
let lastRecoveryUrl;
const email = 'facilitador@example.test';
const user = { id: '123e4567-e89b-42d3-a456-426614174000', aud: 'authenticated', role: 'authenticated', email, app_metadata: { provider: 'email', providers: ['email'] }, user_metadata: {}, created_at: new Date().toISOString() };
const session = { access_token: 'valid-access-token', token_type: 'bearer', expires_in: 3600, refresh_token: 'refresh-token', user };
const memoryStorage = () => {
  const values = new Map();
  return { getItem: (key) => values.get(key) ?? null, setItem: (key, value) => values.set(key, value), removeItem: (key) => values.delete(key) };
};

before(async () => {
  server = createServer(async (req, res) => {
    const requestUrl = new URL(req.url, 'http://localhost');
    const path = requestUrl.pathname;
    let raw = '';
    for await (const chunk of req) raw += chunk;
    const body = raw ? JSON.parse(raw) : {};
    res.setHeader('content-type', 'application/json');
    if (path === '/auth/v1/token') {
      if (body.password !== 'Correct-Horse-42') { res.writeHead(400); return res.end(JSON.stringify({ code: 'invalid_credentials', message: 'Invalid login credentials' })); }
      return res.end(JSON.stringify(session));
    }
    if (path === '/auth/v1/recover') { lastRecovery = body; lastRecoveryHeaders = req.headers; lastRecoveryUrl = requestUrl; return res.end('{}'); }
    if (path === '/auth/v1/logout') { res.writeHead(204); return res.end(); }
    res.writeHead(404); res.end('{}');
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  url = `http://127.0.0.1:${server.address().port}`;
});

after(async () => new Promise((resolve) => server.close(resolve)));

function client(storage = memoryStorage()) {
  return createClient(url, 'test-publishable-key', { auth: { storage, persistSession: true, autoRefreshToken: false, detectSessionInUrl: false } });
}

test('Supabase Auth accepts a valid email/password and persists the session', async () => {
  const storage = memoryStorage();
  const auth = client(storage);
  const { data, error } = await auth.auth.signInWithPassword({ email, password: 'Correct-Horse-42' });
  assert.equal(error, null);
  assert.equal(data.user.email, email);
  assert.equal(data.session.access_token, 'valid-access-token');
  const reloaded = await client(storage).auth.getSession();
  assert.equal(reloaded.data.session.user.id, user.id);
});

test('Supabase Auth rejects an invalid password without creating a session', async () => {
  const auth = client();
  const { data, error } = await auth.auth.signInWithPassword({ email, password: 'wrong-password' });
  assert.equal(data.session, null);
  assert.ok(error);
  assert.match(error.message, /invalid login/i);
});

test('password recovery uses the configured redirect and logout clears persisted session', async () => {
  const storage = memoryStorage();
  const auth = client(storage);
  await auth.auth.signInWithPassword({ email, password: 'Correct-Horse-42' });
  const { error } = await auth.auth.resetPasswordForEmail(email, { redirectTo: 'http://localhost:5173/restablecer-contrasena' });
  assert.equal(error, null);
  assert.equal(lastRecovery.email, email);
  const recoveryRedirect = 'http://localhost:5173/restablecer-contrasena';
  assert.ok(Object.entries(lastRecoveryHeaders).some(([key, value]) => /redirect/i.test(key) && value === recoveryRedirect)
    || [...lastRecoveryUrl.searchParams.values()].includes(recoveryRedirect)
    || Object.values(lastRecovery).includes(recoveryRedirect));
  const { error: signOutError } = await auth.auth.signOut();
  assert.equal(signOutError, null);
  assert.equal((await auth.auth.getSession()).data.session, null);
});
