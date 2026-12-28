import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://stofoundry.zorbane.com',
  trailingSlash: 'always',
  integrations: [sitemap()],
});
