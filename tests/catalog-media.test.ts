import { mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { expect, test } from 'vitest';
import { parse, stringify } from 'yaml';
import { generateCatalogMedia } from '../scripts/generate-catalog-media';

test('excludes private covers and gallery images as products change status', async () => {
  const directory = await mkdtemp(join(tmpdir(), 'luna-media-'));
  const root = pathToFileURL(directory + '/');
  try {
    const products = new URL('src/content/products/', root);
    await mkdir(products, { recursive: true });

    const base = parse(
      await readFile(
        'src/content/products/tarta-de-panales-personalizada.yml',
        'utf8',
      ),
    );
    const cover = { ...base.media.cover, src: 'example/cover.webp' };
    const category = { ...cover, src: 'example/category.webp' };
    const gallery = { ...cover, src: 'example/gallery.webp' };
    const shared = { ...cover, src: 'example/shared.webp' };
    const published = { ...base, media: { cover: shared } };
    await writeFile(new URL('published.yml', products), stringify(published));
    const productFile = new URL('example.yml', products);
    const example = {
      ...base,
      id: 'example',
      slug: 'example',
      media: { cover: { ...cover, category }, gallery: [gallery, shared] },
    };

    for (const status of ['draft', 'published', 'archived']) {
      await writeFile(productFile, stringify({ ...example, status }));
      await generateCatalogMedia(root);
      const generated = await readFile(
        new URL('.cache/catalog-media.ts', root),
        'utf8',
      );
      for (const src of [cover.src, category.src, gallery.src]) {
        expect(generated.includes('!/src/assets/catalog/' + src)).toBe(
          status !== 'published',
        );
      }
      expect(generated).not.toContain('!/src/assets/catalog/' + shared.src);
    }
  } finally {
    await rm(directory, { force: true, recursive: true });
  }
});
