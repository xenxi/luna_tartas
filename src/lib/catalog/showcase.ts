import { showcase } from '../../content/showcase';
import type {
  Catalog,
  PublishedMediaItem,
  PublishedProduct,
} from './domain/model';

// Studio permits multiline editorial notes, even in alt text and captions.
// Omit commercial lines and preserve descriptive paragraphs and dimensions.
const commercialNotes = [
  /€|\beur(?:os?)?\b|\d+['’]\d{2}\b|precio|descuento/i,
  /pedido|encargo|unidades limitadas|hazte con|entrega (?:es )?gratuita|se pide|pedir al menos/i,
  /whatsapp|wa\.me|pregúntanos|consulta|confirmaremos|escríbeme|indícanos/i,
];

function descriptiveText(value: string): string {
  return value
    .split('\n')
    .filter((line) => !commercialNotes.some((pattern) => pattern.test(line)))
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function showcaseProduct(product: PublishedProduct): PublishedProduct {
  function photo(item: PublishedMediaItem): PublishedMediaItem {
    const { caption, ...image } = item;
    const text = caption && descriptiveText(caption);
    return {
      ...image,
      alt: descriptiveText(image.alt) || product.name,
      ...(text ? { caption: text } : {}),
    };
  }
  const { cover, gallery } = product.media;
  const { customization } = product;
  const summary = descriptiveText(product.summary) || product.name;
  return {
    ...product,
    summary,
    description: descriptiveText(product.description) || summary,
    price: { kind: 'on_request' },
    links: {},
    ...(product.seo && {
      seo: {
        ...(product.seo.title && {
          title: descriptiveText(product.seo.title) || product.name,
        }),
        ...(product.seo.description && {
          description: descriptiveText(product.seo.description) || summary,
        }),
      },
    }),
    media: {
      cover: {
        ...photo(cover),
        ...(cover.category ? { category: photo(cover.category) } : {}),
      },
      ...(gallery ? { gallery: gallery.map(photo) } : {}),
    },
    customization:
      customization.kind === 'available'
        ? {
            kind: 'available',
            description:
              descriptiveText(customization.description) ||
              showcase.personalization,
            options: customization.options.map(descriptiveText).filter(Boolean),
          }
        : customization,
  };
}

export function showcaseCatalog(catalog: Catalog): Catalog {
  return {
    ...catalog,
    products: catalog.products.map((product) =>
      product.status === 'published' ? showcaseProduct(product) : product,
    ),
  };
}
