import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { handleAppointmentRequest, type MailerRuntimeEnv } from '../../lib/solicitud-handler';

export const prerender = false;

export const POST: APIRoute = ({ request, clientAddress }) =>
  handleAppointmentRequest({
    request,
    clientAddress,
    runtime: env as unknown as MailerRuntimeEnv,
  });
