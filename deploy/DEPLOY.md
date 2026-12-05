# Puesta en línea con Coolify: privatechefmendoza.com.ar

## 1. Dominio y DNS
1. En nic.ar, en **Delegaciones**, tienen que estar los dos servidores de nombres que te dio Cloudflare. Hasta que se propaguen (pueden ser unas horas) Cloudflare muestra el sitio como pendiente; se puede revisar con **Check nameservers** en Cloudflare.
2. En Cloudflare → DNS, creá:
   - Registro `A`, nombre `@`, IP del VPS, **sin proxy** (nube gris).
   - Registro `CNAME`, nombre `www`, destino `privatechefmendoza.com.ar`, sin proxy.

## 2. Repositorio
Subí el proyecto a GitHub tal cual está. El `.gitignore` ya deja afuera `.env`, `node_modules` y la base de datos. La imagen se arma con el `Dockerfile` de la raíz.

## 3. Aplicación en Coolify
1. **New Resource → Public/Private Repository** (con el repositorio y la rama `main`).
2. **Build Pack: Dockerfile**. Puerto expuesto: `3001`.
3. En **Domains**: `https://privatechefmendoza.com.ar,https://www.privatechefmendoza.com.ar`. Coolify emite el certificado solo.
4. En **Persistent Storage**, agregá un volumen montado en `/data`. Ahí vive la base completa (reservas, tarifas, recetas, vinos): sin este volumen se pierde en cada despliegue.
5. En **Environment Variables**:

```
SITE_URL=https://privatechefmendoza.com.ar
WEBHOOK_URL=https://privatechefmendoza.com.ar
ADMIN_TOKEN=<clave larga y única, mínimo 32 caracteres>
MP_ACCESS_TOKEN=<token de producción de Mercado Pago>
SMTP_USER=drazewski@gmail.com
SMTP_PASS=<clave de aplicación de 16 letras>
CONTACT_WHATSAPP=<tu número, solo dígitos con código de país>
CONTACT_EMAIL=<correo público de contacto>
```
`NODE_ENV`, `PORT` y `DB_PATH` ya vienen definidos en la imagen. El panel de salud usa `/api/health`.

6. **Deploy**. Al terminar, abrí el dominio: debería verse el sitio con candado. La instalación como app (ícono en el escritorio) funciona recién con HTTPS.

## 4. Copia de seguridad diaria
En la aplicación → **Scheduled Tasks**, agregá una tarea:
- Comando: `node server/scripts/backup.js`
- Frecuencia: `15 3 * * *` (todos los días a las 03:15)

Guarda una copia por día durante 30 días en `/data/backups`, dentro del mismo volumen. Descargá una copia a tu Mac de vez en cuando, porque si se pierde el servidor se pierde también el volumen.

## 5. Mercado Pago
Con `WEBHOOK_URL` y el token de producción, cada pago ya viaja con su dirección de notificación (`/api/payments/webhook`); no hace falta configurarla a mano en Mercado Pago.

## 6. Correo con tu dominio (gratis)
En Cloudflare → Email → Email Routing, creá `contacto@privatechefmendoza.com.ar` y reenviá a drazewski@gmail.com. Después poné esa dirección en `CONTACT_EMAIL`.

## 7. Google
Con el sitio en línea, agregalo en https://search.google.com/search-console y enviá `https://privatechefmendoza.com.ar/sitemap.xml`.

## Probar la imagen en tu Mac (opcional)
```bash
cp .env.example .env     # completá ADMIN_TOKEN
docker compose up --build   # http://localhost:3001
```

## Actualizar el sitio
Hacé `git push` a `main`; Coolify reconstruye la imagen. La base no se toca porque está en el volumen.
