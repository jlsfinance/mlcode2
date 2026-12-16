import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PORT = 3789;
const BASE = `http://127.0.0.1:${PORT}`;

const server = spawn(process.execPath, [path.join(ROOT, 'server.js')], {
  env: { ...process.env, PORT: String(PORT) },
  stdio: 'ignore',
});

async function get(p) {
  const res = await fetch(BASE + p);
  return { status: res.status, body: res.headers.get('content-type')?.includes('json') ? await res.json() : await res.text() };
}

test.after(() => server.kill());

test('server boots and serves the storefront', async () => {
  for (let i = 0; i < 40; i++) {
    try { if ((await fetch(BASE + '/')).ok) break; } catch {}
    await new Promise(r => setTimeout(r, 250));
  }
  const home = await get('/');
  assert.equal(home.status, 200);
  assert.match(home.body, /Digital Wedding Invitations/);
});

test('old branding is stripped from served pages and config', async () => {
  for (const p of ['/', '/templates/amethyst.html', '/templates/royal-gateway.html', '/templates/assets/config.js']) {
    const { body } = await get(p);
    assert.doesNotMatch(body, /everafter|makebiodata/i, `${p} still carries old branding`);
  }
});

test('guest /api/auth/me returns 200 with a null user', async () => {
  const { status, body } = await get('/wedding-invitations/api/auth/me');
  assert.equal(status, 200);
  assert.deepEqual(body, { user: null });
});

test('exit button uses the high-contrast background', async () => {
  const { body } = await get('/templates/royal-gateway.html');
  assert.match(body, /background:rgba\(28,22,34,\.92\)/);
});

test('scratch hint uses the high-contrast pill in every served copy', async () => {
  for (const p of ['/templates/precision.css', '/templates/royal-finishes.css',
    '/templates/uploads/builder-templates/Royal%20Punjabi/precision.css',
    '/templates/uploads/builder-templates/Royal%20Gateway/royal-finishes.css']) {
    const { status, body } = await get(p);
    assert.equal(status, 200, `${p} missing`);
    assert.match(body, /#000000d9/, `${p} still uses 40%-alpha black`);
    assert.doesNotMatch(body, /background:#0006(?![0-9a-f])/);
  }
});

test('critical journeys resolve: home, template pages, exit markup, couple names', async () => {
  for (const [p, expect] of [
    ['/templates/royal-gateway.html', /Rahul[\s\S]*Exit invitation/s],
    ['/templates/amethyst.html', /Jenny|Enter Amethyst invitation/s],
    ['/templates/save-the-date.html', /Exit invitation/],
    ['/templates/royal-punjabi.html', /Scratch to reveal our date/],
  ]) {
    const { status, body } = await get(p);
    assert.equal(status, 200, `${p} missing`);
    assert.match(body, expect, `${p} missing expected journey content`);
  }
});
