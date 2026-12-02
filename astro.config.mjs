import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://business-contantin.vercel.app',
  build: { inlineStylesheets: 'auto' },
  devToolbar: { enabled: false },
});
