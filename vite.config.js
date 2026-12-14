import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig(({ command }) => {
    const base = command === 'build' ? '/breezy-web/' : '/';
    return {
        base,
        plugins: [
            react(),
            VitePWA({
                registerType: 'autoUpdate',
                includeAssets: ['favicon.png', 'pwa-192x192.png', 'pwa-512x512.png'],
                devOptions: {
                    enabled: true,
                },
                manifest: {
                    name: 'Breezy Web',
                    short_name: 'Breezy',
                    description: 'A modern weather web application powered by Open-Meteo.',
                    theme_color: '#121212',
                    background_color: '#121212',
                    display: 'standalone',
                    start_url: base,
                    scope: base,
                    icons: [
                        {
                            src: 'pwa-192x192.png',
                            sizes: '192x192',
                            type: 'image/png',
                            purpose: 'any',
                        },
                        {
                            src: 'pwa-512x512.png',
                            sizes: '512x512',
                            type: 'image/png',
                            purpose: 'any',
                        },
                        {
                            src: 'pwa-512x512.png',
                            sizes: '512x512',
                            type: 'image/png',
                            purpose: 'maskable',
                        },
                    ],
                },
                workbox: {
                    globPatterns: ['**/*.{js,css,html,ico,png,svg}'],
                    runtimeCaching: [
                        {
                            urlPattern: /^https:\/\/(api|air-quality-api)\.open-meteo\.com\/.*/i,
                            handler: 'NetworkFirst',
                            options: {
                                cacheName: 'open-meteo-cache',
                                expiration: {
                                    maxEntries: 30,
                                    maxAgeSeconds: 60 * 30,
                                },
                            },
                        },
                    ],
                },
            }),
        ],
        test: {
            environment: 'node',
            globals: true,
        },
    };
});
