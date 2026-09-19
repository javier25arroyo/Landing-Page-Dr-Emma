import { test } from 'node:test';
import assert from 'node:assert/strict';
import { es } from './es.ts';
import { en } from './en.ts';

// Order requested by the client: general, cosmetic, orthodontics, implants, wisdom teeth surgery.
const ES_TITLES = [
  'Odontología general',
  'Odontología estética',
  'Ortodoncia',
  'Implantes dentales',
  'Cirugía terceras molares',
];
const EN_TITLES = [
  'General Dentistry',
  'Cosmetic Dentistry',
  'Orthodontics',
  'Dental Implants',
  'Wisdom Teeth Surgery',
];

test('Spanish services follow the requested order', () => {
  assert.deepEqual(es.services.list.map((s) => s.title), ES_TITLES);
});

test('English services follow the same order as Spanish', () => {
  assert.deepEqual(en.services.list.map((s) => s.title), EN_TITLES);
});

test('services are numbered 01..05 in both languages', () => {
  const numbers = ['01', '02', '03', '04', '05'];
  assert.deepEqual(es.services.list.map((s) => s.n), numbers);
  assert.deepEqual(en.services.list.map((s) => s.n), numbers);
});

test('the form offers the same services, after the "not sure" option', () => {
  const esValues = es.ctaForm.services.slice(1).map((s) => s.value);
  const enValues = en.ctaForm.services.slice(1).map((s) => s.value);
  assert.deepEqual(esValues, enValues);
  assert.deepEqual(esValues, [
    'Odontología general',
    'Odontología estética',
    'Ortodoncia',
    'Implantes dentales',
    'Cirugía terceras molares',
  ]);
});
