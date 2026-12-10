export const whatsappUrl = (message: string) =>
  `https://wa.me/50687085037?text=${encodeURIComponent(message)}`;

const base = import.meta.env?.BASE_URL ?? '/';
const normalizedBase = base.endsWith('/') ? base : `${base}/`;

export const FORM_ENDPOINT = `${normalizedBase}api/solicitud`;

export const TURNSTILE_SITEKEY =
  (import.meta.env?.PUBLIC_TURNSTILE_SITEKEY as string | undefined)?.trim() ?? '';
