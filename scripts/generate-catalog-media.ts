import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { parse } from 'yaml';
import { productSchema } from '../src/content/schemas/product';

const assetRoot = '/src/assets/catalog/';

export async function generateCatalogMedia(root: URL): Promise<void> {
  const directory = new URL('src/content/products/', root);
  const files = await readdir(directory, {
    recursive: true,
    withFileTypes: true,
  });
  const published = new Set<string>();
  const privateMedia = new Set<string>();

  for (const file of files) {
    if (
      !file.isFile() ||
      file.name.startsWith('_') ||
      !/\.ya?ml$/.test(file.name)
    ) {
      continue;
    }
    const source = join(file.parentPath, file.name);
    const product = productSchema.parse(parse(await readFile(source, 'utf8')));
    const assets = product.status === 'published' ? published : privateMedia;
    const cover = product.media?.cover;
    for (const image of [
      cover,
      cover?.category,
      ...(product.media?.gallery ?? []),
    ]) {
      if (image) assets.add(image.src);
    }
  }

  // Eager imports are emitted even when no page uses them. Exclude images
  // belonging exclusively to draft or archived products.
  const patterns = [
    assetRoot + '**/*.{png,jpg,jpeg,webp,avif,svg}',
    ...[...privateMedia]
      .filter((src) => !published.has(src))
      .sort()
      .map((src) => '!' + assetRoot + src),
  ];
  const module = `import type { ImageMetadata } from 'astro';
export const rawGlob = import.meta.glob<{ default: ImageMetadata }>(
  ${JSON.stringify(patterns)},
  { eager: true },
);
`;
  const cache = new URL('.cache/', root);
  await mkdir(cache, { recursive: true });
  await writeFile(new URL('catalog-media.ts', cache), module);
}
