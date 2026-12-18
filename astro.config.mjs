import { defineConfig } from 'astro/config';
import { siteConfig } from './src/config/site';
import { generateCatalogMedia } from './scripts/generate-catalog-media';

export default defineConfig({
  site: siteConfig.siteUrl,
  output: 'static',
  integrations: [
    {
      name: 'luna-catalog-media',
      hooks: {
        'astro:config:setup': ({ config }) => generateCatalogMedia(config.root),
      },
    },
  ],
  // Preserve Astro 6 spacing between inline elements when building with Astro 7.
  compressHTML: true,
  build: {
    format: 'directory',
  },
  trailingSlash: 'always',
});
