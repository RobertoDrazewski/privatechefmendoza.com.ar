# Private Chef Robert Drążewski Abad

Sitio de reservas para el servicio de chef privado: landing con menús, cotizador paso a paso, pago anticipado con Mercado Pago, reseñas de clientes reales y panel de administración. Instalable como app (PWA).

## Requisitos
- Node.js 22.13 o superior

## Puesta en marcha
```bash
npm install
cp .env.example .env     # completar ADMIN_TOKEN, CONTACT_WHATSAPP, CONTACT_EMAIL y, cuando corresponda, MP_ACCESS_TOKEN
npm run dev
```
- Sitio: http://localhost:5173
- API: http://localhost:3001
- Panel de administración: http://localhost:5173/admin (clave = `ADMIN_TOKEN`)

Sin `MP_ACCESS_TOKEN`, el pago se simula para poder probar todo el recorrido.

## Formulario de contacto
Las consultas llegan por correo a `CONTACT_TO` (por defecto drazewski@gmail.com) desde la cuenta `SMTP_USER`, con una clave de aplicación de Gmail en `SMTP_PASS` (sin costo). Al responder el correo se contesta directamente al cliente. Sin `SMTP_PASS`, en desarrollo el mensaje se muestra en la consola. Hay un límite de 6 consultas por hora por conexión y un campo oculto contra programas automáticos.

## Producción local
```bash
npm run build
npm start        # sirve todo en http://localhost:3001
```

## Puesta en línea
El proyecto trae un `Dockerfile` listo para Coolify (sitio y API en una sola imagen; la base vive en el volumen `/data`). La guía completa, con el dominio, las variables y la copia de seguridad diaria, está en `deploy/DEPLOY.md`.

## Mercado Pago
Con token real, el webhook necesita una URL pública (ngrok o cloudflared apuntando al puerto 3001). Cargarla en `WEBHOOK_URL` y `SITE_URL`.

## Estructura
- `client/`  React + Vite (PWA)
- `server/`  Express + SQLite (`server/data/chef.db`)
- `shared/`  menús, ingredientes, fichas de platos, calorías, costos, tiempos y lista de compras, usados por ambos

## Modelo de servicio
- El chef compra los productos y los lleva en conservadora con refrigerantes. Trae solo sus cuchillos y su uniforme; usa la cocina y los utensilios de la casa.
- El cliente confirma al reservar que cuenta con los utensilios. Si no, el sitio le indica contactar al chef (`CONTACT_WHATSAPP`, `CONTACT_EMAIL`) antes de cotizar.
- Menús: hasta 5 personas. Parrilla: de 5 a 20 personas, con cortes a elección.
- El cobro es por persona y por plato, no por tiempo. El tiempo se usa para calcular la hora de llegada.
- Vinos de Mendoza opcionales: cada plato lleva un maridaje sugerido y el cliente puede sumar botellas (hasta 12 por vino y 24 por reserva). El precio se muestra recién en el último paso.
- Total = honorario + productos (menú y dieta; en la parrilla van incluidos) + vinos + movilidad.

## Fotos de los platos
Las imágenes van en `client/public/dishes/` y se nombran con el identificador del plato (por ejemplo `pri-main-carne.jpg`), más `parrillada.jpg`, `dieta-medica.jpg` y `heladera.jpg`. Si falta alguna se muestra un marcador. En la app instalada se guardan a medida que se miran.

## Panel de administración
- **Contabilidad y reservas:** cobrado, gastos, resultado, CSV, bloqueo de fechas. Cada reserva muestra detalle, hora de llegada, duración, costo estimado de productos y la lista de compras en PDF.
- **Clientes y reseñas:** clientes y moderación de reseñas.
- **Menús:** composición de cada plato e ingredientes.
- **Recetas:** descripción en tres idiomas, tiempos (preparación, cocción, reposo), paso a paso, calorías y costo por plato.
- **Insumos:** proveedores (incluido el de vinos), precio por kg, litro o unidad, ajuste de calorías y carta de vinos con etiqueta, costo y precio de venta por botella. Cada reserva muestra los vinos a pedir y el PDF de compras los incluye.
- **Tarifas:** honorarios, margen sobre productos, movilidad por zona y un simulador de rentabilidad con rango de costo y ganancia.

Los cambios se guardan en la base y se aplican al instante; "Restablecer" vuelve a los valores iniciales. Precios, costos y tiempos iniciales son valores de ejemplo para reemplazar.
