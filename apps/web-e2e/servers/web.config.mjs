import { fileURLToPath } from 'node:url';

// Serves the built web app, with the API at /api as on Vercel.
export default {
  root: fileURLToPath(new URL('../../web', import.meta.url)),
  preview: {
    port: Number(process.env.E2E_WEB_PORT),
    strictPort: true,
    proxy: { '/api': `http://localhost:${process.env.E2E_API_PORT}` },
  },
};
