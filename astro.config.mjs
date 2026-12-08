import { defineConfig } from 'astro/config';
import svelte from '@astrojs/svelte';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  integrations: [svelte(), sitemap()],
  site: 'https://rebiz-loves-milfs.github.io',
  prefetch: {
    prefetchAll: true,
    defaultStrategy: 'hover',
  },
});
