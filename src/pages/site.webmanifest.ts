import type { APIRoute } from 'astro';
import { es } from '../i18n/es';

// Endpoint en vez de un archivo estático en public/: así `start_url`, `scope`
// y las rutas de los iconos salen del `base` configurado en astro.config.mjs
// y no se rompen si ese base cambia.
export const GET: APIRoute = () => {
  const base = import.meta.env.BASE_URL;

  return new Response(
    JSON.stringify(
      {
        name: 'Dra. Emmanuela Mata',
        short_name: 'Dra. Mata',
        description: es.layout.description,
        lang: 'es',
        dir: 'ltr',
        start_url: base,
        scope: base,
        display: 'standalone',
        theme_color: '#9da574',
        background_color: '#fffaf6',
        icons: [
          { src: `${base}icon-192.png`, sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: `${base}icon-512.png`, sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: `${base}icon-maskable-512.png`, sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      null,
      2,
    ),
    { headers: { 'content-type': 'application/manifest+json' } },
  );
};
