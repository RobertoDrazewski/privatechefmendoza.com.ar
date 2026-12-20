import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import seoPrerender from './seo-prerender.js';

const shared = fileURLToPath(new URL('../shared', import.meta.url));

export default defineConfig({
  resolve: { alias: { '@shared': shared } },
  server: { port: 5173, proxy: { '/api': 'http://localhost:3001' }, fs: { allow: ['..'] } },
  plugins: [
    react(),
    seoPrerender(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['chef.jpg', 'icons/apple-touch-icon.png', 'icons/favicon-32.png'],
      workbox: {
        importScripts: ['push-sw.js'],
        navigateFallbackDenylist: [/^\/api/, /^\/ipad/, /^\/sitemap\.xml$/, /^\/robots\.txt$/],
        globPatterns: ['**/*.{js,css,html,woff2,jpg,png}'],
        // Las fotos de los platos no se descargan al instalar: se guardan a medida que se miran.
        globIgnores: ['dishes/**', 'ipad/**'],
        runtimeCaching: [{
          urlPattern: ({ url }) => url.pathname.startsWith('/dishes/'),
          handler: 'StaleWhileRevalidate',
          options: { cacheName: 'dishes', expiration: { maxEntries: 80, maxAgeSeconds: 60 * 60 * 24 * 30 } },
        }],
      },
      manifest: {
        id: '/',
        name: 'Private Chef Robert Drążewski Abad',
        short_name: 'Private Chef',
        description: 'Chef privado a domicilio en Mendoza: menús de estación, parrilla y vinos.',
        lang: 'es',
        dir: 'ltr',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        orientation: 'portrait',
        categories: ['food', 'lifestyle'],
        background_color: '#0a0908',
        theme_color: '#0a0908',
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: 'icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
        shortcuts: [{ name: 'Reservar', short_name: 'Reservar', url: '/reservar', icons: [{ src: 'icons/icon-192.png', sizes: '192x192' }] }],
      },
    }),
  ],
});
