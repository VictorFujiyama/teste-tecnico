import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

const apiPort = process.env.PORT || '3333';

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // Repassa /api para o backend (mesma origem, sem CORS)
    proxy: {
      '/api': `http://127.0.0.1:${apiPort}`,
    },
  },
});
