// @ts-check
import { defineConfig, fontProviders } from 'astro/config';

import cloudflare from '@astrojs/cloudflare';
import tailwindcss from '@tailwindcss/vite';
import react from '@astrojs/react';

// https://astro.build/config
export default defineConfig({
  site: process.env.PUBLIC_SITE_URL || 'https://javier25arroyo.github.io',
  base: process.env.ASTRO_BASE || '/',
  session: false,
  adapter: cloudflare({
    imageService: 'compile',
  }),
  i18n: {
    locales: ['es', 'en'],
    defaultLocale: 'es',
    routing: {
      prefixDefaultLocale: false,
    },
  },
  build: {
    inlineStylesheets: 'always',
  },
  integrations: [react()],
  vite: {
    plugins: [tailwindcss()],
  },
  fonts: [
    {
      provider: fontProviders.google(),
      name: 'Fraunces',
      cssVariable: '--astro-font-display',
      weights: [300, 400],
      styles: ['normal'],
      fallbacks: ['serif'],
      options: { experimental: { variableAxis: { opsz: [['9', '144']] } } },
    },
    {
      provider: fontProviders.google(),
      name: 'Instrument Sans',
      cssVariable: '--astro-font-body',
      weights: [400, 500],
      styles: ['normal'],
      fallbacks: ['sans-serif'],
    },
    {
      provider: fontProviders.google(),
      name: 'Pinyon Script',
      cssVariable: '--astro-font-script',
      weights: [400],
      styles: ['normal'],
      fallbacks: ['cursive'],
    },
  ],
});