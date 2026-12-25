import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  // Relative base ensures 100% compatibility on GitHub Pages (https://<user>.github.io/<repo>/) and custom domains
  base: './',
  plugins: [react()],
  server: {
    port: 5199,
    host: true,
    proxy: {
      '/api': {
        target: 'http://localhost:3099',
        changeOrigin: true,
      },
    },
  },
});
