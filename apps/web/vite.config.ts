import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // The API is reached through the web app's own address, as on Vercel
  // (apps/web/vercel.json), so the login cookie is first-party (spec 009).
  server: {
    proxy: {
      '/api': 'http://localhost:5050',
    },
  },
});
