import { parseAppointmentInput } from './appointment.ts';
import { buildAppointmentEmail } from './email-template.ts';
import { parseAllowedHostnames, verifyTurnstileToken } from './turnstile.ts';

export interface EmailSender {
  send(builder: {
    to: string;
    from: { email: string; name: string };
    subject: string;
    html: string;
    text: string;
  }): Promise<unknown>;
}

export interface MailerRuntimeEnv {
  EMAIL?: EmailSender;
  DOCTOR_EMAIL?: string;
  SENDER_EMAIL?: string;
  TURNSTILE_SECRET?: string;
  TURNSTILE_HOSTNAMES?: string;
}

export interface HandleAppointmentParams {
  request: Request;
  clientAddress?: string;
  runtime: MailerRuntimeEnv;
  fetchFn?: typeof fetch;
}

function jsonResponse(body: Record<string, unknown>, status: number): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

async function readPayload(request: Request): Promise<Record<string, unknown> | null> {
  const contentType = request.headers.get('content-type') ?? '';
  try {
    if (contentType.includes('application/json')) {
      const parsed = await request.json();
      return parsed && typeof parsed === 'object' && !Array.isArray(parsed)
        ? (parsed as Record<string, unknown>)
        : null;
    }
    if (
      contentType.includes('application/x-www-form-urlencoded') ||
      contentType.includes('multipart/form-data')
    ) {
      const formData = await request.formData();
      const record: Record<string, unknown> = {};
      for (const [key, value] of formData.entries()) {
        if (typeof value === 'string') {
          record[key] = value;
        }
      }
      return record;
    }
    return null;
  } catch {
    return null;
  }
}

/** Validate an incoming appointment request, verify Turnstile, and send the email. */
export async function handleAppointmentRequest({
  request,
  clientAddress,
  runtime,
  fetchFn = fetch,
}: HandleAppointmentParams): Promise<Response> {
  const payload = await readPayload(request);
  if (!payload) {
    return jsonResponse({ success: false, error: 'invalid_payload' }, 400);
  }

  const parsed = parseAppointmentInput(payload);
  if (parsed.status === 'honeypot') {
    // Pretend success so simple bots do not probe around the trap.
    return jsonResponse({ success: true }, 200);
  }
  if (parsed.status === 'invalid') {
    return jsonResponse({ success: false, error: 'validation_error', field: parsed.reason }, 400);
  }

  const turnstileVerified = await verifyTurnstileToken({
    token: parsed.turnstileToken,
    secret: runtime.TURNSTILE_SECRET ?? '',
    allowedHostnames: parseAllowedHostnames(runtime.TURNSTILE_HOSTNAMES),
    remoteIp: request.headers.get('CF-Connecting-IP') ?? clientAddress,
    fetchFn,
  });
  if (!turnstileVerified) {
    return jsonResponse({ success: false, error: 'forbidden' }, 403);
  }

  const doctorEmail = runtime.DOCTOR_EMAIL?.trim();
  const senderEmail = runtime.SENDER_EMAIL?.trim();
  if (!runtime.EMAIL || !doctorEmail || !senderEmail) {
    console.error('Email service misconfigured: missing EMAIL binding, DOCTOR_EMAIL, or SENDER_EMAIL.');
    return jsonResponse({ success: false, error: 'service_unavailable' }, 503);
  }

  const message = buildAppointmentEmail(parsed.data);

  try {
    await runtime.EMAIL.send({
      to: doctorEmail,
      from: { email: senderEmail, name: 'Vida Dental · Sitio Web' },
      subject: message.subject,
      html: message.html,
      text: message.text,
    });
    return jsonResponse({ success: true }, 200);
  } catch (error) {
    const err = error as { code?: string; message?: string };
    console.error(`Failed to send appointment email: ${err?.code ?? 'UNKNOWN'} - ${err?.message ?? error}`);
    return jsonResponse({ success: false, error: 'delivery_failed' }, 500);
  }
}
