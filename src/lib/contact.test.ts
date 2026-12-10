import { test } from 'node:test';
import assert from 'node:assert/strict';
import { FORM_ENDPOINT, TURNSTILE_SITEKEY } from './contact.ts';

test('the form endpoint points to the local appointment API route', () => {
  assert.ok(FORM_ENDPOINT.endsWith('/api/solicitud'));
});

test('the endpoint does not expose an email address', () => {
  assert.ok(!FORM_ENDPOINT.includes('@'));
  assert.ok(!TURNSTILE_SITEKEY.includes('@'));
});
