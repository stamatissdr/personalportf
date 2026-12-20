// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// GitHub Pages project site: https://stamatissdr.github.io/personalportf/
export default defineConfig({
  site: 'https://stamatissdr.github.io',
  base: '/personalportf',
  output: 'static',
  integrations: [sitemap()],
});
