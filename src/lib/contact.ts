export const whatsappUrl = (message: string) =>
  `https://wa.me/50687085037?text=${encodeURIComponent(message)}`;

const configuredEndpoint =
  (import.meta.env?.PUBLIC_FORMSUBMIT_ENDPOINT as string | undefined)?.trim() ?? '';

export const FORM_ENDPOINT =
  /^https:\/\/formsubmit\.co\/ajax\/[A-Za-z0-9_-]+$/.test(configuredEndpoint)
    ? configuredEndpoint
    : '';
