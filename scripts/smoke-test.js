import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';

const port = 3107;
const base = `http://127.0.0.1:${port}`;
const server = spawn(process.execPath, ['server/index.js'], {
  env: {
    ...process.env,
    PORT: String(port),
    NODE_ENV: 'test',
    DATABASE_URL: process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:5432/slidecore',
    JWT_SECRET: process.env.JWT_SECRET || 'ci-only-secret-that-is-long-enough-123456',
    APP_ORIGIN: 'http://localhost:5173'
  },
  stdio: ['ignore', 'pipe', 'pipe']
});
let serverOutput = '';
server.stdout.on('data', chunk => { serverOutput += chunk.toString(); });
server.stderr.on('data', chunk => { serverOutput += chunk.toString(); });

async function request(path, options = {}) {
  const response = await fetch(base + path, options);
  if (response.status === 204) return { response, data: null };
  const data = await response.json();
  return { response, data };
}

try {
  let healthy = false;
  for (let attempt = 0; attempt < 30; attempt++) {
    try {
      const { response, data } = await request('/api/health');
      if (response.ok && data.database === 'connected') { healthy = true; break; }
    } catch {}
    await new Promise(resolve => setTimeout(resolve, 500));
  }
  assert.equal(healthy, true, 'API and PostgreSQL should become healthy');

  const email = `slidecore-ci-${Date.now()}@example.test`;
  const password = 'SlideCore-CI-Password-2026!';
  const registration = await request('/api/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: 'CI Test', email, password })
  });
  assert.equal(registration.response.status, 201);
  assert.ok(registration.data.token);

  const login = await request('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  });
  assert.equal(login.response.status, 200);
  const token = login.data.token;
  const headers = { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' };

  const created = await request('/api/projects', {
    method: 'POST', headers,
    body: JSON.stringify({
      title: 'Projeto de teste',
      course: 'Direito Penal',
      topic: 'Teoria do Crime',
      accent: '42D9F5',
      slides: [{ label: 'Capa', title: 'Teste', body: 'Conteúdo', type: 'cover' }]
    })
  });
  assert.equal(created.response.status, 201);
  const projectId = created.data.project.id;

  const listed = await request('/api/projects', { headers });
  assert.equal(listed.response.status, 200);
  assert.equal(listed.data.projects.length, 1);

  const updated = await request('/api/projects/' + projectId, {
    method: 'PUT', headers,
    body: JSON.stringify({
      title: 'Projeto atualizado',
      course: 'Direito Penal',
      topic: 'Teoria do Crime',
      accent: '6D8CFF',
      slides: [{ label: 'Capa', title: 'Atualizado', body: 'Texto novo', type: 'cover' }]
    })
  });
  assert.equal(updated.response.status, 200);
  assert.equal(updated.data.project.title, 'Projeto atualizado');

  const removed = await request('/api/projects/' + projectId, { method: 'DELETE', headers });
  assert.equal(removed.response.status, 204);

  const deletedAccount = await request('/api/auth/me', { method: 'DELETE', headers });
  assert.equal(deletedAccount.response.status, 204);

  console.log('API integration smoke test passed: health, register, login, project CRUD and account deletion.');
} catch (error) {
  console.error(serverOutput);
  throw error;
} finally {
  server.kill('SIGTERM');
}
