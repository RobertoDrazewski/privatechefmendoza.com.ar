import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

const shared = fileURLToPath(new URL('../shared', import.meta.url));

export default defineConfig({
  resolve: { alias: { '@shared': shared } },
  server: { port: 5173, proxy: { '/api': 'http://localhost:3001' }, fs: { allow: ['..'] } },
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['chef.jpg', 'logo.svg', 'icons/apple-touch-icon.png', 'icons/favicon-32.png'],
      workbox: {
        navigateFallbackDenylist: [/^\/api/],
        globPatterns: ['**/*.{js,css,html,woff2,jpg,png}'],
        // Las fotos de los platos no se descargan al instalar: se guardan a medida que se miran.
        globIgnores: ['dishes/**'],
        runtimeCaching: [{
          urlPattern: ({ url }) => url.pathname.startsWith('/dishes/'),
          handler: 'CacheFirst',
          options: { cacheName: 'dishes', expiration: { maxEntries: 80, maxAgeSeconds: 60 * 60 * 24 * 30 } },
        }],
      },
      manifest: {
        name: 'Private Chef Robert Drążewski Abad',
        short_name: 'Private Chef',
        description: 'Chef privado a domicilio en Mendoza',
        lang: 'es',
        start_url: '/',
        display: 'standalone',
        background_color: '#0a0a0b',
        theme_color: '#0a0a0b',
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
    }),
  ],
});
