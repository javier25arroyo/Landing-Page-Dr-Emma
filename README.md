# Landing Page - Dra. Emmanuela Mata

Sitio web desarrollado con Astro para la clínica dental de la Dra. Emmanuela Mata.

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

Si el proyecto ya fue clonado, entra a su carpeta y ejecuta únicamente:

```powershell
cd "D:\GitHub\Trabajo.Freelance\Landing-Page-Dr-Emma"
pnpm install
pnpm dev
```

El servidor local estará disponible en `http://localhost:4321/`.

Para detener el servidor, presiona `Ctrl+C` en la terminal.

## Comandos disponibles

Todos los comandos se ejecutan desde la raíz del proyecto:

| Comando | Acción |
| :--- | :--- |
| `pnpm install` | Instala las dependencias |
| `pnpm dev` | Inicia el servidor de desarrollo en `http://localhost:4321/` |
| `pnpm build` | Genera la compilación de producción en `dist/` |
| `pnpm preview` | Previsualiza la compilación con el runtime de Cloudflare |
| `pnpm deploy` | Compila y despliega en Cloudflare Workers |
| `pnpm test` | Ejecuta las pruebas |
| `pnpm astro -- --help` | Muestra la ayuda de Astro CLI |

## Configurar el formulario y despliegue en Cloudflare

El formulario envía las solicitudes a `POST /api/solicitud`, verifica **Cloudflare Turnstile** y entrega el correo a la doctora mediante **Cloudflare Email Service** (`env.EMAIL.send`).

### 1. Variables locales

Copia las plantillas de ejemplo en la raíz del proyecto (ambos archivos están ignorados en git):

```powershell
Copy-Item .env.example .env
Copy-Item .dev.vars.example .dev.vars
```

- En `.env`: configura `PUBLIC_SITE_URL` (tu dominio) y `PUBLIC_TURNSTILE_SITEKEY`.
- En `.dev.vars`: configura `DOCTOR_EMAIL`, `SENDER_EMAIL`, `TURNSTILE_SECRET` y `TURNSTILE_HOSTNAMES=localhost,127.0.0.1`.

No incluyas direcciones de correo ni secretos directamente en el código. Reinicia el servidor después de modificar `.env` o `.dev.vars`.

### 2. Puesta en marcha en Cloudflare (producción)

> El sitio ya no se publica en GitHub Pages: todo el despliegue es en Cloudflare Workers. `PUBLIC_SITE_URL` y `PUBLIC_TURNSTILE_SITEKEY` se leen en el **build**, así que deben estar definidas en el entorno donde corre `pnpm deploy` (o como *build variables* si conectas el repo en Workers Builds).

1. Conecta el dominio de Namecheap a Cloudflare DNS cambiando los nameservers.
2. Activa **Email Service → Email Sending** en ese dominio (`pnpm exec wrangler email sending enable tudominio.com`) para agregar los registros SPF y DKIM automáticamente.
3. Registra y verifica el correo de destino de la doctora en Cloudflare (`pnpm exec wrangler email routing addresses create doctora@ejemplo.com`).
4. Crea un widget de **Turnstile** en Cloudflare para tu dominio (y `localhost` para pruebas locales) y guarda las variables secretas en producción:

```powershell
pnpm exec wrangler secret put DOCTOR_EMAIL
pnpm exec wrangler secret put SENDER_EMAIL
pnpm exec wrangler secret put TURNSTILE_SECRET
pnpm exec wrangler secret put TURNSTILE_HOSTNAMES
```
