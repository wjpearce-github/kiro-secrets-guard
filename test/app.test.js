const test = require('node:test');
const assert = require('node:assert/strict');
const { createApp } = require('../src/app');

async function startApp() {
  const server = await new Promise((resolve) => {
    const s = createApp().listen(0, () => resolve(s));
  });
  const base = `http://127.0.0.1:${server.address().port}`;
  return { base, close: () => new Promise((r) => server.close(r)) };
}

test('health check responds', async () => {
  const { base, close } = await startApp();
  const res = await fetch(`${base}/api/health`);
  assert.equal(res.status, 200);
  await close();
});

test('lists cards and filters by topic', async () => {
  const { base, close } = await startApp();
  const all = await (await fetch(`${base}/api/cards`)).json();
  assert.ok(all.length >= 4);
  const secrets = await (await fetch(`${base}/api/cards?topic=secrets`)).json();
  assert.ok(secrets.every((c) => c.topic === 'Secrets'));
  await close();
});

test('returns a random card', async () => {
  const { base, close } = await startApp();
  const card = await (await fetch(`${base}/api/cards/random`)).json();
  assert.ok(card.question && card.answer);
  await close();
});

test('rejects a card with a missing field', async () => {
  const { base, close } = await startApp();
  const res = await fetch(`${base}/api/cards`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ topic: 'Web', question: 'What is XSS?' })
  });
  assert.equal(res.status, 400);
  await close();
});

test('sends security headers and hides the framework', async () => {
  const { base, close } = await startApp();
  const res = await fetch(`${base}/api/health`);
  assert.ok(res.headers.get('content-security-policy'));
  assert.ok(res.headers.get('strict-transport-security'));
  assert.equal(res.headers.get('x-content-type-options'), 'nosniff');
  assert.equal(res.headers.get('x-powered-by'), null);
  await close();
});
