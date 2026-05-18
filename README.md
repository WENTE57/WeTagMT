# WetagMT

Sitio web y panel administrativo para una PYME con Astro, Tailwind CSS v4 y SQLite.

## Configuración

1. Instala dependencias:
   ```bash
   npm install
   ```

2. Ejecuta en modo desarrollo:
   ```bash
   npm run dev
   ```

3. Construye para producción:
   ```bash
   npm run build
   ```

## Docker

El proyecto incluye `Dockerfile` listo para desplegar en PaaS con contenedores.

Asegúrate de montar volúmenes:
- `/app/sqlite.db`
- `/app/public/uploads`
