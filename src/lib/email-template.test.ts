import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildAppointmentEmail, escapeHtml } from './email-template.ts';

test('escapeHtml neutralizes HTML special characters', () => {
  assert.equal(
    escapeHtml('<script>"alert(\'xss\') &"</script>'),
    '&lt;script&gt;&quot;alert(&#39;xss&#39;) &amp;&quot;&lt;/script&gt;',
  );
});

test('buildAppointmentEmail includes escaped HTML, plain text, and subject', () => {
  const email = buildAppointmentEmail(
    {
      nombre: 'Ana <script>',
      telefono: '8708-5037',
      servicio: 'Ortodoncia',
      mensaje: 'Primera línea\nSegunda <b >línea</b>',
      locale: 'es',
    },
    new Date('2026-12-10T02:00:00Z'),
  );

  assert.equal(email.subject, 'Nueva solicitud de cita: Ana <script> · Vida Dental');
  assert.ok(email.text.includes('Nombre: Ana <script>'));
  assert.ok(email.text.includes('Teléfono: 8708-5037'));
  assert.ok(email.text.includes('Servicio: Ortodoncia'));
  assert.ok(!email.html.includes('<script>'));
  assert.ok(email.html.includes('Ana &lt;script&gt;'));
  assert.ok(email.html.includes('Primera línea<br />Segunda &lt;b &gt;línea&lt;/b&gt;'));
});
