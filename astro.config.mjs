import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://agrohydro.example',
  build: { inlineStylesheets: 'auto' },
  devToolbar: { enabled: false },
});
