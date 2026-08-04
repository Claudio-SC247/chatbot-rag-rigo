import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(() => {
  return {
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      proxy: {
        // El frontend usa /api; Vite lo reenvía al backend FastAPI local en desarrollo.
        '/api': {
          target: 'http://127.0.0.1:8000',
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/api/, ''),
        },
      },
      // HMR puede desactivarse mediante DISABLE_HMR en entornos de edición automatizada.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Desactiva el observador cuando HMR está deshabilitado para ahorrar CPU.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
