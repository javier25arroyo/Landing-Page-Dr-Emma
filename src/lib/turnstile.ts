const SITEVERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';
const MAX_TOKEN_LENGTH = 2048;

export interface TurnstileVerifyParams {
  token: string;
  secret: string;
  allowedHostnames: Set<string>;
  remoteIp?: string;
  expectedAction?: string;
  fetchFn?: typeof fetch;
  timeoutMs?: number;
}

/** Parse a comma-separated list of allowed Turnstile hostnames. */
export function parseAllowedHostnames(raw: string | undefined): Set<string> {
  return new Set(
    (raw ?? '')
      .split(',')
      .map((host) => host.trim().toLowerCase())
      .filter(Boolean),
  );
}

/** Verify a Cloudflare Turnstile response token on the server, failing closed. */
export async function verifyTurnstileToken({
  token,
  secret,
  allowedHostnames,
  remoteIp,
  expectedAction = 'appointment',
  fetchFn = fetch,
  timeoutMs = 10_000,
}: TurnstileVerifyParams): Promise<boolean> {
  if (
    typeof token !== 'string' ||
    token.length === 0 ||
    token.length > MAX_TOKEN_LENGTH ||
    typeof secret !== 'string' ||
    secret.length === 0 ||
    allowedHostnames.size === 0
  ) {
    return false;
  }

  const form = new URLSearchParams({
    secret,
    response: token,
  });
  if (remoteIp) {
    form.set('remoteip', remoteIp);
  }

  try {
    const response = await fetchFn(SITEVERIFY_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: form,
      signal: AbortSignal.timeout(timeoutMs),
    });
    if (!response.ok) {
      await response.body?.cancel().catch(() => {});
      return false;
    }

    const result = (await response.json()) as {
      success?: unknown;
      action?: unknown;
      hostname?: unknown;
    };

    if (result?.success !== true) return false;
    if (result.action !== expectedAction) return false;
    if (typeof result.hostname !== 'string') return false;

    return allowedHostnames.has(result.hostname.toLowerCase());
  } catch {
    return false;
  }
}
