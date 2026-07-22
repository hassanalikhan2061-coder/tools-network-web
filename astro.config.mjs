import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// Tools Network — Astro frontend
// Data source: local seed JSON by default; set PUBLIC_API_URL to point at the
// Payload CMS REST API (e.g. https://your-app.up.railway.app/api) to use live data.
export default defineConfig({
  site: 'https://toolsnetwork.co',
  integrations: [sitemap()],
  server: { port: 4321 },
});
