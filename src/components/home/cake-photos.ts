import { cakeSpotlight } from '../../content/home/hero';
import type { PublishedProduct } from '../../lib/catalog/domain/model';

// Preserve the public #foto-N identifiers independently of the visible order.
export function cakePhotos(product: PublishedProduct) {
  const media = [product.media.cover, ...(product.media.gallery ?? [])];
  const known: Readonly<Record<string, readonly number[]>> =
    cakeSpotlight.photoIds;
  let next = media.some((item) => known[item.src])
    ? Math.max(...Object.values(known).flat()) + 1
    : 1;
  const numbered = media.map((item) => {
    const numbers = known[item.src] ?? [next++];
    return { item, numbers, number: numbers[0]! };
  });
  const used = new Set<number>();
  const ordered = cakeSpotlight.designs.flatMap((design) => {
    const matches = numbered.filter(
      ({ item }) =>
        item.src.endsWith('/' + design.file) ||
        ('duplicate' in design && item.src.endsWith('/' + design.duplicate)),
    );
    const first = matches[0];
    if (!first) return [];
    const numbers = matches.flatMap(({ numbers }) => numbers);
    matches.forEach(({ number }) => used.add(number));
    return [
      { ...first, numbers, label: design.label, detail: 'detail' in design },
    ];
  });
  return [
    ...ordered,
    ...numbered
      .filter((p) => !used.has(p.number))
      .map((p) => ({
        ...p,
        label: p.item.alt,
        detail: false,
      })),
  ];
}
