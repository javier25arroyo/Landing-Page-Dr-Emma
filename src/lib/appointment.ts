export interface AppointmentData {
  nombre: string;
  telefono: string;
  servicio: string;
  mensaje: string;
  locale: 'es' | 'en';
}

export type ParsedAppointment =
  | { status: 'honeypot' }
  | { status: 'invalid'; reason: string }
  | { status: 'ok'; data: AppointmentData; turnstileToken: string };

const MAX_NAME_LENGTH = 120;
const MIN_PHONE_LENGTH = 4;
const MAX_PHONE_LENGTH = 40;
const MAX_SERVICE_LENGTH = 120;
const MAX_MESSAGE_LENGTH = 2000;

/** Remove ASCII control characters and line breaks from single-line fields. */
export function sanitizeSingleLine(value: string): string {
  return value.replace(/[\u0000-\u001F\u007F]+/g, ' ').replace(/\s+/g, ' ').trim();
}

function asString(value: unknown): string {
  return typeof value === 'string' ? value : '';
}

/** Validate and normalize an appointment request payload. */
export function parseAppointmentInput(raw: Record<string, unknown>): ParsedAppointment {
  const honey = asString(raw._honey).trim();
  if (honey.length > 0) {
    return { status: 'honeypot' };
  }

  const nombre = sanitizeSingleLine(asString(raw.nombre));
  if (nombre.length === 0 || nombre.length > MAX_NAME_LENGTH) {
    return { status: 'invalid', reason: 'nombre' };
  }

  const telefono = sanitizeSingleLine(asString(raw.telefono));
  const digitCount = telefono.replace(/\D/g, '').length;
  if (
    telefono.length < MIN_PHONE_LENGTH ||
    telefono.length > MAX_PHONE_LENGTH ||
    digitCount < MIN_PHONE_LENGTH
  ) {
    return { status: 'invalid', reason: 'telefono' };
  }

  const servicioRaw = sanitizeSingleLine(asString(raw.servicio));
  const servicio = (servicioRaw || 'Valoración inicial').slice(0, MAX_SERVICE_LENGTH);

  const mensaje = asString(raw.mensaje)
    .replace(/\r\n/g, '\n')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim()
    .slice(0, MAX_MESSAGE_LENGTH);

  const locale = asString(raw.locale) === 'en' ? 'en' : 'es';
  const turnstileToken = asString(raw['cf-turnstile-response']).trim();

  return {
    status: 'ok',
    data: { nombre, telefono, servicio, mensaje, locale },
    turnstileToken,
  };
}
