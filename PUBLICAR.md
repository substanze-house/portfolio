# Publicar el portfolio en substanze.ai

El portfolio es una aplicación Next.js con salida standalone. El dominio canónico, los metadatos sociales y el sitemap usan https://substanze.ai. Contacto: substanze@substanze.ai y +34 619 60 54 71.

Antes de sustituir la web actual, confirmar qué alojamiento y repositorio gestionan substanze.ai y que admiten una aplicación Next.js/Node.js. Esta entrega conserva la web actual del dominio hasta que se despliegue expresamente.

## Opción con alojamiento para Next.js

Importar esta carpeta en el proveedor elegido. Instalar con `npm ci`, compilar con `npm run build` y configurar `NEXT_PUBLIC_SITE_URL=https://substanze.ai` antes de compilar y `ASSISTANT_ALLOWED_ORIGIN=https://substanze.ai` en ejecución. Asociar substanze.ai en el panel del proveedor y aplicar sus registros DNS. El proveedor debe gestionar HTTPS. No subir archivos .env.local, modelos ni datos locales.

## Opción con servidor y Docker

El Dockerfile compila las dependencias para Linux; no utiliza una compilación de Windows.

```sh
docker build -t substanze-portfolio .
docker run -d --name substanze-portfolio --restart unless-stopped -p 127.0.0.1:3100:3100 substanze-portfolio
```

Configurar el proxy HTTPS del servidor para substanze.ai hacia http://127.0.0.1:3100. Conservar Host y X-Forwarded-Proto. Apuntar el DNS del dominio a ese servidor y activar el certificado HTTPS antes de anunciar la web. El contenedor se ejecuta sin privilegios de administrador.

## Comprobaciones después de asociar el dominio

- La portada, las capturas ampliadas y el menú funcionan en móvil.
- El correo abre substanze@substanze.ai y el teléfono abre +34619605471.
- /robots.txt, /sitemap.xml y /opengraph-image responden sin errores.
- La versión de www redirige a https://substanze.ai si se configura www.
- El asistente de las páginas antiguas aparece desconectado: no se incluye ni publica el backend local ni claves de modelos. La demo de Studio conserva su comportamiento de demostración.

Esta entrega prepara la publicación; no modifica DNS ni despliega el dominio. La imagen Docker debe compilarse y probarse en el servidor Linux de destino.
