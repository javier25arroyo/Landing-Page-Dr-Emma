import { test } from 'node:test';
import assert from 'node:assert/strict';
import { FORM_ENDPOINT } from './contact.ts';

test('the form endpoint is the real FormSubmit alias, not the provisional one', () => {
  assert.ok(FORM_ENDPOINT.startsWith('https://formsubmit.co/ajax/'));
  assert.ok(!FORM_ENDPOINT.includes('alias-pendiente'));
});

test('the endpoint does not expose an email address', () => {
  assert.ok(!FORM_ENDPOINT.includes('@'));
});
