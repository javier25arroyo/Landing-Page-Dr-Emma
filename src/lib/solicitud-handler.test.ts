import { test } from 'node:test';
import assert from 'node:assert/strict';
import { handleAppointmentRequest, type MailerRuntimeEnv } from './solicitud-handler.ts';

const okTurnstileFetch = (async () =>
  new Response(
    JSON.stringify({ success: true, action: 'appointment', hostname: 'clinica.com' }),
    { status: 200 },
  )) as unknown as typeof fetch;

const baseRuntime = (overrides: Partial<MailerRuntimeEnv> = {}): MailerRuntimeEnv => ({
  DOCTOR_EMAIL: 'dra@clinica.com',
  SENDER_EMAIL: 'citas@clinica.com',
  TURNSTILE_SECRET: 'secret-123',
  TURNSTILE_HOSTNAMES: 'clinica.com',
  EMAIL: {
    async send() {
      return { messageId: 'msg-1' };
    },
  },
  ...overrides,
});

function jsonRequest(body: unknown): Request {
  return new Request('https://clinica.com/api/solicitud', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'CF-Connecting-IP': '203.0.113.9' },
    body: JSON.stringify(body),
  });
}

test('honeypot returns 200 without invoking email sender', async () => {
  let sent = false;
  const response = await handleAppointmentRequest({
    request: jsonRequest({ nombre: 'Bot', telefono: '88888888', _honey: 'spam' }),
    runtime: baseRuntime({
      EMAIL: {
        async send() {
          sent = true;
        },
      },
    }),
    fetchFn: okTurnstileFetch,
  });

  assert.equal(response.status, 200);
  assert.equal(sent, false);
});

test('returns 400 when required fields are invalid', async () => {
  const response = await handleAppointmentRequest({
    request: jsonRequest({ nombre: '', telefono: '88888888' }),
    runtime: baseRuntime(),
    fetchFn: okTurnstileFetch,
  });
  assert.equal(response.status, 400);
});

test('returns 403 when Turnstile verification fails', async () => {
  const failFetch = (async () =>
    new Response(JSON.stringify({ success: false }), { status: 200 })) as unknown as typeof fetch;

  const response = await handleAppointmentRequest({
    request: jsonRequest({
      nombre: 'Ana',
      telefono: '8708-5037',
      'cf-turnstile-response': 'bad-token',
    }),
    runtime: baseRuntime(),
    fetchFn: failFetch,
  });

  assert.equal(response.status, 403);
});

test('sends formatted email to DOCTOR_EMAIL and returns 200 on valid request', async () => {
  let delivered: Record<string, unknown> | undefined;
  const response = await handleAppointmentRequest({
    request: jsonRequest({
      nombre: 'María López',
      telefono: '8708-5037',
      servicio: 'Ortodoncia',
      mensaje: 'Consulta en la tarde',
      locale: 'es',
      'cf-turnstile-response': 'valid-token',
    }),
    runtime: baseRuntime({
      EMAIL: {
        async send(builder) {
          delivered = builder;
        },
      },
    }),
    fetchFn: okTurnstileFetch,
  });

  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { success: true });
  assert.equal(delivered?.to, 'dra@clinica.com');
  assert.deepEqual(delivered?.from, { email: 'citas@clinica.com', name: 'Vida Dental · Sitio Web' });
  assert.ok(String(delivered?.text).includes('María López'));
  assert.ok(String(delivered?.html).includes('Ortodoncia'));
});

test('returns 500 when EMAIL binding throws', async () => {
  const response = await handleAppointmentRequest({
    request: jsonRequest({
      nombre: 'María López',
      telefono: '8708-5037',
      'cf-turnstile-response': 'valid-token',
    }),
    runtime: baseRuntime({
      EMAIL: {
        async send() {
          throw Object.assign(new Error('domain not verified'), { code: 'E_SENDER_NOT_VERIFIED' });
        },
      },
    }),
    fetchFn: okTurnstileFetch,
  });

  assert.equal(response.status, 500);
  assert.deepEqual(await response.json(), { success: false, error: 'delivery_failed' });
});
