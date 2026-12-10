import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseAllowedHostnames, verifyTurnstileToken } from './turnstile.ts';

const hostnames = parseAllowedHostnames('clinica.com, www.clinica.com');

test('parseAllowedHostnames normalizes comma-separated hosts', () => {
  assert.deepEqual([...hostnames], ['clinica.com', 'www.clinica.com']);
});

test('fails closed on missing inputs or empty hostname list', async () => {
  assert.equal(
    await verifyTurnstileToken({
      token: '',
      secret: 'sec',
      allowedHostnames: hostnames,
    }),
    false,
  );
  assert.equal(
    await verifyTurnstileToken({
      token: 'tok',
      secret: 'sec',
      allowedHostnames: new Set(),
    }),
    false,
  );
});

test('accepts valid siteverify response matching action and hostname', async () => {
  const okFetch = (async (_url: string, init: RequestInit) => {
    const body = String(init.body);
    assert.ok(body.includes('secret=sec'));
    assert.ok(body.includes('response=tok'));
    assert.ok(body.includes('remoteip=1.2.3.4'));
    return new Response(
      JSON.stringify({ success: true, action: 'appointment', hostname: 'Clinica.com' }),
      { status: 200 },
    );
  }) as unknown as typeof fetch;

  assert.equal(
    await verifyTurnstileToken({
      token: 'tok',
      secret: 'sec',
      allowedHostnames: hostnames,
      remoteIp: '1.2.3.4',
      fetchFn: okFetch,
    }),
    true,
  );
});

test('rejects mismatched action, hostname, HTTP errors, or network failures', async () => {
  const wrongAction = (async () =>
    new Response(JSON.stringify({ success: true, action: 'other', hostname: 'clinica.com' }))) as unknown as typeof fetch;
  assert.equal(
    await verifyTurnstileToken({ token: 'tok', secret: 'sec', allowedHostnames: hostnames, fetchFn: wrongAction }),
    false,
  );

  const wrongHost = (async () =>
    new Response(JSON.stringify({ success: true, action: 'appointment', hostname: 'evil.com' }))) as unknown as typeof fetch;
  assert.equal(
    await verifyTurnstileToken({ token: 'tok', secret: 'sec', allowedHostnames: hostnames, fetchFn: wrongHost }),
    false,
  );

  const serverError = (async () => new Response('err', { status: 500 })) as unknown as typeof fetch;
  assert.equal(
    await verifyTurnstileToken({ token: 'tok', secret: 'sec', allowedHostnames: hostnames, fetchFn: serverError }),
    false,
  );

  const networkError = (async () => {
    throw new TypeError('network down');
  }) as unknown as typeof fetch;
  assert.equal(
    await verifyTurnstileToken({ token: 'tok', secret: 'sec', allowedHostnames: hostnames, fetchFn: networkError }),
    false,
  );
});
