import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseAppointmentInput, sanitizeSingleLine } from './appointment.ts';

test('sanitizeSingleLine collapses newlines and control characters', () => {
  assert.equal(sanitizeSingleLine('Ana\r\nBcc: evil@example.com\t'), 'Ana Bcc: evil@example.com');
});

test('flags non-empty honeypot submissions', () => {
  const parsed = parseAppointmentInput({
    nombre: 'Bot',
    telefono: '88888888',
    _honey: 'http://spam.example',
  });
  assert.deepEqual(parsed, { status: 'honeypot' });
});

test('rejects missing or invalid nombre and telefono', () => {
  assert.deepEqual(parseAppointmentInput({ nombre: '   ', telefono: '88888888' }), {
    status: 'invalid',
    reason: 'nombre',
  });
  assert.deepEqual(parseAppointmentInput({ nombre: 'Ana', telefono: '12' }), {
    status: 'invalid',
    reason: 'telefono',
  });
  assert.deepEqual(parseAppointmentInput({ nombre: 'Ana', telefono: 'abcd' }), {
    status: 'invalid',
    reason: 'telefono',
  });
});

test('normalizes valid input and preserves multiline message', () => {
  const parsed = parseAppointmentInput({
    nombre: '  Sofía\nMora ',
    telefono: ' +506 8708-5037 ',
    servicio: '',
    mensaje: 'Línea 1\r\nLínea 2',
    locale: 'en',
    'cf-turnstile-response': ' tok-123 ',
  });
  assert.deepEqual(parsed, {
    status: 'ok',
    data: {
      nombre: 'Sofía Mora',
      telefono: '+506 8708-5037',
      servicio: 'Valoración inicial',
      mensaje: 'Línea 1\nLínea 2',
      locale: 'en',
    },
    turnstileToken: 'tok-123',
  });
});
