# Landing Page - Dra. Emmanuela Mata

Sitio web de la clínica dental de la Dra. Emmanuela Mata, en Cartago, Costa Rica.

- Producción: <https://draemmacr.com/> (español) y <https://draemmacr.com/en/> (inglés).
- Páginas estáticas con Astro 7, Tailwind 4 y una isla de React (el slider de antes y después).
- Solo `POST /api/solicitud` corre en servidor, como Cloudflare Worker (`landing-page-dr-emma`).

## Requisitos

- Node.js 22.18.0 o una versión posterior.
- pnpm.

En Windows, PowerShell puede instalar pnpm mediante Corepack (incluido con Node.js):

```powershell
corepack enable
```

## Iniciar el proyecto desde PowerShell

Abre PowerShell y ejecuta los siguientes comandos desde el directorio donde quieras guardar el proyecto:

```powershell
git clone https://github.com/javier25arroyo/Landing-Page-Dr-Emma.git
cd .\Landing-Page-Dr-Emma
pnpm install
pnpm dev
```

El servidor local estará disponible en `http://localhost:4321/`. Para detenerlo, presiona `Ctrl+C` en la terminal.

## Comandos disponibles

Todos los comandos se ejecutan desde la raíz del proyecto:

| Comando | Acción |
| :--- | :--- |
| `pnpm install` | Instala las dependencias |
| `pnpm dev` | Inicia el servidor de desarrollo en `http://localhost:4321/` |
| `pnpm build` | Genera la compilación de producción en `dist/` |
| `pnpm preview` | Previsualiza la compilación con el runtime de Cloudflare |
| `pnpm run deploy` | Compila y despliega a mano con Wrangler (ver Despliegue) |
| `pnpm test` | Ejecuta las pruebas (33 al momento de la entrega) |
| `pnpm assets` | Regenera las imágenes derivadas (`scripts/build-assets.mjs`) |
| `pnpm astro -- --help` | Muestra la ayuda de Astro CLI |

Usa `pnpm run deploy` y no `pnpm deploy`: este último es un comando propio de pnpm y no ejecuta el script del proyecto.

## Variables de entorno

El formulario envía las solicitudes a `POST /api/solicitud`, verifica **Cloudflare Turnstile** y entrega el correo a la doctora mediante **Cloudflare Email Service** (`env.EMAIL.send`).

| Variable | Dónde se define | Tipo |
| :--- | :--- | :--- |
| `PUBLIC_SITE_URL` | `.env` local y *build variable* en Cloudflare | Pública, se lee en el **build** |
| `PUBLIC_TURNSTILE_SITEKEY` | `.env` local y *build variable* en Cloudflare | Pública, se lee en el **build** |
| `DOCTOR_EMAIL` | `.dev.vars` local y *secret* del Worker | Secreta |
| `SENDER_EMAIL` | `.dev.vars` local y *secret* del Worker | Secreta |
| `TURNSTILE_SECRET` | `.dev.vars` local y *secret* del Worker | Secreta |
| `TURNSTILE_HOSTNAMES` | `.dev.vars` local y *secret* del Worker | Secreta |

Para trabajar en local, copia las plantillas (ambos archivos están ignorados en git):

```powershell
Copy-Item .env.example .env
Copy-Item .dev.vars.example .dev.vars
```

En `.dev.vars`, `TURNSTILE_HOSTNAMES` debe ser `localhost,127.0.0.1`. No incluyas direcciones de correo ni secretos en el código. Reinicia el servidor después de modificar `.env` o `.dev.vars`.

## Producción en Cloudflare

Todo vive en la cuenta de Cloudflare del cliente (la de Vidadentalcr), no en una cuenta personal. `wrangler.jsonc` fija el `account_id` para que un despliegue nunca caiga en otra cuenta.

| Pieza | Estado |
| :--- | :--- |
| Hosting | Cloudflare Workers, Worker `landing-page-dr-emma`, con dominios personalizados `draemmacr.com` y `www.draemmacr.com` |
| Dominio | Registrado en Namecheap. Los nameservers apuntan a Cloudflare, que lleva el DNS |
| Redirecciones | `http` a `https` y `www` a `draemmacr.com`. Se configuran en la zona de Cloudflare, no en este repositorio |
| Formulario | Turnstile (widget `draemmacr-web`) y Email Sending, con remitente `citas@draemmacr.com` |
| Correo de la clínica | El hosting de correo de Namecheap (cPanel) sigue activo: no borres sus registros MX, SPF, DKIM ni DMARC en la zona |

El formulario se probó de punta a punta en producción: la solicitud llegó al correo de la doctora.

### Límite del plan gratuito

En el plan Workers Free, Email Sending solo entrega a destinatarios verificados en la cuenta. El correo de la doctora está verificado. Para enviar a otra dirección hay que verificarla en Cloudflare antes (`pnpm exec wrangler email routing addresses create correo@ejemplo.com`) o pasar a un plan de pago.

### Despliegue

Hay dos formas, y las dos publican lo mismo:

1. **Automático.** Cloudflare Workers Builds está conectado a este repositorio. Cada commit que llega a `main` se compila y se despliega solo. Configuración en Cloudflare (Workers → `landing-page-dr-emma` → Settings → Builds):
   - Comando de build: `pnpm run build`.
   - Comando de despliegue: `npx wrangler deploy`.
   - Variables de build: `PUBLIC_SITE_URL`, `PUBLIC_TURNSTILE_SITEKEY` y `PNPM_VERSION=11.21.0`. Cloudflare usa pnpm 9 por defecto y falla con `pnpm-workspace.yaml`.
   - Builds de preview: desactivados.
2. **Manual, con GitHub Actions.** En GitHub: Actions → **Deploy** → **Run workflow**, con la rama `main`. Corre las pruebas, compila y despliega con `.github/workflows/deploy.yml`. Necesita el secret de repositorio `CLOUDFLARE_API_TOKEN`: un token de Cloudflare con la plantilla "Editar Cloudflare Workers", limitado a la cuenta del cliente. Si el token se pierde o caduca, crea otro con esa plantilla y reemplaza el secret.

`.github/` está en `.gitignore`. Para agregar un workflow nuevo, fuerza el add: `git add -f .github/workflows/<archivo>.yml`.

Los pull requests corren `.github/workflows/ci.yml` (pruebas y build).

### Secrets del Worker

Se guardan una sola vez y sobreviven a los despliegues. Para cambiar uno:

```powershell
pnpm exec wrangler secret put DOCTOR_EMAIL
pnpm exec wrangler secret put SENDER_EMAIL
pnpm exec wrangler secret put TURNSTILE_SECRET
pnpm exec wrangler secret put TURNSTILE_HOSTNAMES
```

En producción, `TURNSTILE_HOSTNAMES` debe incluir `draemmacr.com`. El widget de Turnstile debe tener registrados el mismo dominio y `localhost`.

## SEO y buscadores

- `src/components/StructuredData.astro` genera el JSON-LD (`Dentist`, `Person`, `WebSite` y `FAQPage`) con las variantes de nombre de la doctora y de la clínica.
- Canonical, `hreflang` y metadatos Open Graph los genera `src/layouts/Layout.astro`.
- `public/sitemap.xml`, `public/robots.txt` y `public/llms.txt` son **archivos estáticos**: si agregas una página, actualízalos a mano.
- `public/_headers` define los encabezados de seguridad.
- **Search Console:** propiedad de dominio `draemmacr.com`, verificada con un registro TXT `google-site-verification` en la zona de Cloudflare. No lo borres o se pierde la verificación. El sitemap está enviado y la indexación de `/` y `/en/` está solicitada.
- **Perfil de Empresa de Google** ("Clínica Dental - Dra. Emmanuela Mata"): verificado. El sitio web, el horario y las categorías se actualizaron el 21 de diciembre de 2026. Nombre, dirección y teléfono deben coincidir con los del sitio.

## Pendientes recomendados

- **Perfil de Google:** descripción más completa, lista de servicios, dirección exacta con el punto en el mapa, fotos nuevas (las últimas tienen más de dos años) y pedir reseñas a los pacientes. Hoy tiene una.
- **Redes sociales:** poner `https://draemmacr.com/` en la biografía de Instagram y de Facebook.
- **Fotografía:** quedan abiertos los puntos 11 y 12 de `PLAN-IMAGENES.md` (másters sin pérdida y re-fotografiar `carillas_dentales` y `coronas_dentales`).
- **Posicionamiento:** una página por servicio (ortodoncia, implantes, blanqueamiento) es la mejor palanca que queda para búsquedas locales genéricas.
- **Precios:** el sitio no los menciona y no deben aparecer. La **Valoración** se presenta siempre sin precio ni gratuidad (ver `CONTEXT.md`).

## Montarlo desde cero

Solo hace falta si se migra a otra cuenta o dominio:

1. Conecta el dominio a Cloudflare DNS cambiando los nameservers en el registrador.
2. Activa **Email Service → Email Sending** en ese dominio (`pnpm exec wrangler email sending enable tudominio.com`). Agrega los registros SPF y DKIM automáticamente.
3. Verifica el correo de destino de la doctora (`pnpm exec wrangler email routing addresses create doctora@ejemplo.com`).
4. Crea un widget de **Turnstile** para el dominio y para `localhost`, y guarda los cuatro secrets de arriba.
5. Cambia `account_id` y `routes` en `wrangler.jsonc`.
6. Conecta el repositorio en Workers Builds con las variables de build de la sección Despliegue.
