import { test } from 'node:test';
import assert from 'node:assert/strict';
import { submitRequest } from './submit.ts';

const ENDPOINT = 'https://formsubmit.co/ajax/abc123';

const fakeFetch = (body: string, status = 200): typeof fetch =>
  (async () => new Response(body, { status })) as unknown as typeof fetch;

test('posts the data as JSON to the endpoint, keeping accents, emoji, quotes and line breaks', async () => {
  let seen: { url: string; init: RequestInit } | undefined;
  const spy = (async (url: string, init: RequestInit) => {
    seen = { url, init };
    return new Response('{"success":"true"}');
  }) as unknown as typeof fetch;
  const data = { nombre: 'Ñandú 😀', mensaje: 'línea 1\n"línea 2"' };

  const sent = await submitRequest(ENDPOINT, data, spy);

  assert.equal(sent, true);
  assert.equal(seen?.url, ENDPOINT);
  assert.equal(seen?.init.method, 'POST');
  assert.deepEqual(JSON.parse(String(seen?.init.body)), data);
  const headers = seen?.init.headers as Record<string, string>;
  assert.equal(headers['Content-Type'], 'application/json');
  assert.equal(headers.Accept, 'application/json');
});

test('an HTTP error reply is not a sent request', async () => {
  assert.equal(await submitRequest(ENDPOINT, { nombre: 'Ana' }, fakeFetch('{"success":"false"}', 500)), false);
});

test('a network failure is a failed request, never a thrown error', async () => {
  const offline = (async () => {
    throw new TypeError('Failed to fetch');
  }) as unknown as typeof fetch;
  assert.equal(await submitRequest(ENDPOINT, { nombre: 'Ana' }, offline), false);
});

test('an OK reply whose JSON body declares failure is a failed request', async () => {
  assert.equal(await submitRequest(ENDPOINT, { nombre: 'Ana' }, fakeFetch('{"success":"false"}')), false);
  assert.equal(await submitRequest(ENDPOINT, { nombre: 'Ana' }, fakeFetch('{"success":false}')), false);
});

test('an OK reply with an empty or non-JSON body still counts as sent', async () => {
  assert.equal(await submitRequest(ENDPOINT, { nombre: 'Ana' }, fakeFetch('')), true);
  assert.equal(await submitRequest(ENDPOINT, { nombre: 'Ana' }, fakeFetch('<html>Gracias</html>')), true);
});

test('a reply that never comes is a failed request once the timeout passes', async () => {
  const hangs = ((_url: string, init: RequestInit) =>
    new Promise((_resolve, reject) => {
      init.signal?.addEventListener('abort', () => reject(init.signal?.reason));
    })) as unknown as typeof fetch;
  const guard = new Promise((resolve) => setTimeout(() => resolve('hung'), 500));

  const result = await Promise.race([submitRequest(ENDPOINT, { nombre: 'Ana' }, hangs, 20), guard]);

  assert.equal(result, false);
});
