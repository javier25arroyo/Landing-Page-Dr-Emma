import { test } from 'node:test';
import assert from 'node:assert/strict';
import { FORM_ENDPOINT } from './contact.ts';

test('the form endpoint is either unconfigured or a valid FormSubmit alias', () => {
  assert.ok(
    FORM_ENDPOINT === '' ||
    /^https:\/\/formsubmit\.co\/ajax\/[A-Za-z0-9_-]+$/.test(FORM_ENDPOINT),
  );
  assert.ok(!FORM_ENDPOINT.includes('alias-pendiente'));
});

test('the endpoint does not expose an email address', () => {
  assert.ok(!FORM_ENDPOINT.includes('@'));
});
