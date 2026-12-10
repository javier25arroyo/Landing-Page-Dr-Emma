import type { AppointmentData } from './appointment';

const HTML_ESCAPE_MAP: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

/** Escape untrusted text before inserting into HTML email markup. */
export function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (char) => HTML_ESCAPE_MAP[char]);
}

function formatCostaRicaTime(date: Date): string {
  return new Intl.DateTimeFormat('es-CR', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'America/Costa_Rica',
  }).format(date);
}

export interface EmailContent {
  subject: string;
  html: string;
  text: string;
}

/** Build subject, HTML, and plain-text email content for an appointment request. */
export function buildAppointmentEmail(
  data: AppointmentData,
  receivedAt: Date = new Date(),
): EmailContent {
  const timestamp = formatCostaRicaTime(receivedAt);
  const messageText = data.mensaje || '(Sin mensaje adicional)';
  const localeLabel = data.locale === 'en' ? 'Inglés (EN)' : 'Español (ES)';
  const subject = `Nueva solicitud de cita: ${data.nombre} · Vida Dental`;

  const text = [
    'Nueva solicitud de cita desde el sitio web',
    '==========================================',
    `Nombre: ${data.nombre}`,
    `Teléfono: ${data.telefono}`,
    `Servicio: ${data.servicio}`,
    `Mensaje: ${messageText}`,
    `Idioma del sitio: ${localeLabel}`,
    `Fecha (Costa Rica): ${timestamp}`,
  ].join('\n');

  const safeName = escapeHtml(data.nombre);
  const safePhone = escapeHtml(data.telefono);
  const safeService = escapeHtml(data.servicio);
  const safeMessage = escapeHtml(messageText).replace(/\n/g, '<br />');
  const safeLocale = escapeHtml(localeLabel);
  const safeTimestamp = escapeHtml(timestamp);

  const html = `<!doctype html>
<html lang="es">
  <body style="margin:0;padding:24px;background-color:#f6f2eb;font-family:system-ui,-apple-system,sans-serif;color:#1c211d;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;margin:0 auto;background-color:#fffaf6;border-radius:16px;border:1px solid rgba(28,33,29,0.1);overflow:hidden;">
      <tr>
        <td style="background-color:#9da574;padding:20px 24px;">
          <p style="margin:0;font-size:12px;letter-spacing:0.08em;text-transform:uppercase;color:#1c211d;">Vida Dental · Sitio Web</p>
          <h1 style="margin:6px 0 0;font-size:22px;font-weight:500;color:#1c211d;">Nueva solicitud de cita</h1>
        </td>
      </tr>
      <tr>
        <td style="padding:24px;">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-collapse:collapse;">
            <tr>
              <td style="padding:10px 0;border-bottom:1px solid rgba(28,33,29,0.08);width:130px;font-size:13px;color:#5a605b;vertical-align:top;">Nombre</td>
              <td style="padding:10px 0;border-bottom:1px solid rgba(28,33,29,0.08);font-size:15px;font-weight:500;">${safeName}</td>
            </tr>
            <tr>
              <td style="padding:10px 0;border-bottom:1px solid rgba(28,33,29,0.08);font-size:13px;color:#5a605b;vertical-align:top;">Teléfono</td>
              <td style="padding:10px 0;border-bottom:1px solid rgba(28,33,29,0.08);font-size:15px;font-weight:500;">${safePhone}</td>
            </tr>
            <tr>
              <td style="padding:10px 0;border-bottom:1px solid rgba(28,33,29,0.08);font-size:13px;color:#5a605b;vertical-align:top;">Servicio</td>
              <td style="padding:10px 0;border-bottom:1px solid rgba(28,33,29,0.08);font-size:15px;">${safeService}</td>
            </tr>
            <tr>
              <td style="padding:10px 0;border-bottom:1px solid rgba(28,33,29,0.08);font-size:13px;color:#5a605b;vertical-align:top;">Mensaje</td>
              <td style="padding:10px 0;border-bottom:1px solid rgba(28,33,29,0.08);font-size:15px;line-height:1.5;">${safeMessage}</td>
            </tr>
            <tr>
              <td style="padding:10px 0;border-bottom:1px solid rgba(28,33,29,0.08);font-size:13px;color:#5a605b;vertical-align:top;">Idioma</td>
              <td style="padding:10px 0;border-bottom:1px solid rgba(28,33,29,0.08);font-size:14px;color:#5a605b;">${safeLocale}</td>
            </tr>
            <tr>
              <td style="padding:10px 0;font-size:13px;color:#5a605b;vertical-align:top;">Recibida</td>
              <td style="padding:10px 0;font-size:14px;color:#5a605b;">${safeTimestamp}</td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;

  return { subject, html, text };
}
