# Publicación en substanze.ai

El portfolio está publicado en https://substanze.ai mediante Cloudflare Pages, proyecto `substanze`, rama de producción `main`. El código permanece en el repositorio privado. No cambiar DNS ni registros de correo para actualizarlo.

## Preparar una actualización

Requiere Node.js 24 y la herramienta oficial Wrangler de Cloudflare.

```sh
npm ci
npm run build:pages
wrangler login --scopes account:read user:read pages:write
wrangler pages deploy .pages-build/out --project-name=substanze --branch=portfolio-preview
```

La salida publicable es `.pages-build/out`. No subir el código fuente, archivos de entorno ni el ZIP del repositorio como contenido web. La compilación para Pages excluye el puente privado de IA y conserva el estado desconectado de las demos mediante un Worker mínimo.

## Comprobar y activar

```sh
VERIFY_URL=https://portfolio-preview.substanze.pages.dev npm run verify:http
wrangler pages deploy .pages-build/out --project-name=substanze --branch=main
VERIFY_URL=https://substanze.ai npm run verify:http
```

En PowerShell, definir la variable con `$env:VERIFY_URL='https://substanze.ai'` antes de ejecutar `npm run verify:http`.

Comprobar imágenes, menú móvil, correo substanze@substanze.ai, teléfono +34 619 60 54 71 y la imagen social /opengraph-image. Los encabezados conservan los enlaces de contacto sin transformaciones del HTML y almacenan los recursos versionados en caché.

## Recuperar una versión anterior

Cloudflare conserva los despliegues en Workers & Pages → substanze → Deployments. Desde ahí se puede restaurar una versión de producción anterior. La última versión de la web antigua es `73532b02-a722-4e23-bfdf-c76dc027bf00`.

El proyecto utiliza Direct Upload: los cambios en GitHub no se publican automáticamente. Repetir compilación, comprobación y despliegue para cada actualización.

## Ejecución local con servidor

`npm run build` conserva la salida standalone de Next.js. El Dockerfile sigue disponible para instalaciones con Node.js. Esta variante es independiente de la exportación de Pages.

## Compilaciones en Windows

El script build:pages también conserva los nombres planos de los segmentos RSC que solicita el navegador. Es una adaptación de la exportación estática en Windows documentada en https://github.com/vercel/next.js/issues/85374. No modifica Next.js ni sus dependencias.

