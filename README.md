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

El servidor local estará disponible en `http://localhost:4321/Landing-Page-Dr-Emma/`.

Para detener el servidor, presiona `Ctrl+C` en la terminal.

## Comandos disponibles

Todos los comandos se ejecutan desde la raíz del proyecto:

| Comando | Acción |
| :--- | :--- |
| `pnpm install` | Instala las dependencias |
| `pnpm dev` | Inicia el servidor de desarrollo en `http://localhost:4321/Landing-Page-Dr-Emma/` |
| `pnpm build` | Genera la compilación de producción en `dist/` |
| `pnpm preview` | Previsualiza la compilación de producción |
| `pnpm test` | Ejecuta las pruebas |
| `pnpm astro -- --help` | Muestra la ayuda de Astro CLI |

## Configurar el formulario de solicitudes

El formulario usa FormSubmit y necesita el alias público generado por ese servicio. Antes de activar el sitio en producción, crea un archivo `.env` en la raíz del proyecto con:

```dotenv
PUBLIC_FORMSUBMIT_ENDPOINT=https://formsubmit.co/ajax/tu-alias-real
```

No incluyas la dirección de correo directamente en el código. Reinicia el servidor de desarrollo después de modificar `.env`.
