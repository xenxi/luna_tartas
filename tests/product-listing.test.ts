import { cakePhotos } from '../src/components/home/cake-photos';
import { cakeSpotlight } from '../src/content/home/hero';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type {
  Catalog,
  PublishedProduct,
} from '../src/lib/catalog/domain/model';
import {
  indexPublishedProductsByListingHref,
  projectProductListing,
} from '../src/components/products/product-listing';

const product = (
  id: string,
  order: number,
  extra: Partial<PublishedProduct> = {},
): PublishedProduct => ({
  id,
  slug: id,
  status: 'published',
  name: id,
  summary: `${id} summary`,
  description: `${id} description`,
  categories: ['gifts'],
  price: { kind: 'on_request' },
  media: {
    cover: {
      src: `${id}.jpg`,
      alt: `${id} image`,
      rights: {
        owner: 'owner',
        licenseOrPermission: 'permission',
        evidence: 'evidence',
      },
    },
  },
  customization: { kind: 'none' },
  approval: {
    source: 'source',
    sourceDate: '2026-01-01',
    approvedBy: 'editor',
    approvedAt: '2026-01-01',
  },
  order,
  ...extra,
});

const emptyCatalog: Catalog = {
  categories: [],
  occasions: [],
  recipients: [],
  products: [],
};

describe('product index listing', () => {
  it('prioritizes the welcome cake and companion gifts before seasonal products', () => {
    const { items } = projectProductListing({
      ...emptyCatalog,
      products: [
        product('season', 1, { occasions: ['navidad'] }),
        product('other', 2),
        product(cakeSpotlight.companions[0], 3),
        product(cakeSpotlight.christmas, 5, { occasions: ['navidad'] }),
        product(cakeSpotlight.slug, 4),
      ],
    });
    expect(items.map((i) => i.id)).toEqual([
      cakeSpotlight.slug,
      cakeSpotlight.christmas,
      cakeSpotlight.companions[0],
      'other',
      'season',
    ]);
    expect(
      items.filter((item) => item.seasonal).map((item) => item.id),
    ).toEqual(['season']);
  });
  it('keeps old photo numbers when merging duplicates and leading with Dumbo', () => {
    const cake = product(cakeSpotlight.slug, 1);
    const photo = (file: string) => ({
      ...cake.media.cover,
      src: 'cakes/' + file,
    });
    const photos = cakePhotos({
      ...cake,
      media: {
        cover: photo('cover-343c74deb89a.jpg'),
        gallery: [
          photo('gallery-343c74deb89a.jpg'),
          photo('gallery-d4bb7f374f0e.jpg'),
          photo('new.jpg'),
        ],
      },
    });
    expect(photos.map((p) => p.numbers)).toEqual([[3], [1, 2], [4]]);
    expect(photos[0]?.label).toBe('Dumbo');
  });
  it('only previews names on supported products that offer personalization', () => {
    const customization = {
      kind: 'available' as const,
      options: ['Nombre'],
      description: 'Nombre',
    };
    const { items } = projectProductListing({
      ...emptyCatalog,
      products: [
        product('galleta-fina-con-nombre', 1, { customization }),
        product('caja-regalo-articulada', 2, { customization }),
        product('dinosaurio-articulado-3d', 3, { customization }),
        product('libreta-personalizada-a5', 4),
        product('otro-producto', 5, { customization }),
      ],
    });
    expect(items.map((item) => item.preview?.kind)).toEqual([
      'fine',
      'box',
      'paper',
      undefined,
      undefined,
    ]);
    expect(items[2]?.preview?.label).toBe('Nombre en la tarjeta');
  });

  it('marks printable downloads only when the listing explicitly offers them', () => {
    const descriptions = [
      'Para descarga digital en PDF lista para imprimir.',
      'Se envía en formato PDF, descargable listo para imprimir.',
      'Lámina impresa y enmarcada. Incluye una guía en PDF.',
      'Se envía una prueba digital antes de imprimir.',
    ];
    const { items } = projectProductListing({
      ...emptyCatalog,
      products: descriptions.map((description, i) =>
        product('card-' + i, i, { description }),
      ),
    });
    expect(items.map((item) => item.formatLabel)).toEqual([
      'PDF para imprimir',
      'PDF para imprimir',
      undefined,
      undefined,
    ]);
  });

  it('only offers published occasions with published products and exposes sortable amounts', () => {
    const occasions = ['visible', 'empty', 'draft-only', 'hidden'].map(
      (id, order) => ({
        kind: 'occasion' as const,
        id,
        slug: id,
        name: id,
        summary: id,
        status: id === 'hidden' ? ('draft' as const) : ('published' as const),
        order,
      }),
    );
    const listing = projectProductListing({
      ...emptyCatalog,
      occasions,
      products: [
        product('priced', 1, {
          occasions: ['visible', 'hidden'],
          price: { kind: 'from', amountMinor: 250, currency: 'EUR' },
        }),
        product('on-request', 2),
        {
          id: 'draft',
          slug: 'draft',
          status: 'draft',
          occasions: ['draft-only'],
        },
      ],
    });
    expect(listing.filters).toEqual([
      { id: 'visible', label: 'visible', href: '/ocasiones/visible/' },
    ]);
    expect(listing.items.map((item) => item.priceAmountMinor)).toEqual([
      250,
      null,
    ]);
    expect(listing.items[0].occasionIds).toEqual(['visible', 'hidden']);
  });

  it('projects all published products in domain order and builds product routes', () => {
    const listing = projectProductListing({
      ...emptyCatalog,
      products: [
        product('second', 2),
        { id: 'draft', slug: 'draft', status: 'draft' },
        product('first', 1, {
          price: { kind: 'fixed', amountMinor: 3000, currency: 'EUR' },
        }),
      ],
    });

    expect(
      listing.items.map(({ href, name, priceLabel }) => ({
        href,
        name,
        priceLabel,
      })),
    ).toEqual([
      { href: '/productos/first/', name: 'first', priceLabel: '30,00\u00a0€' },
      {
        href: '/productos/second/',
        name: 'second',
        priceLabel: 'Consultar precio',
      },
    ]);
  });

  it('resolves listing products by route when the domain order differs', () => {
    const first = product('first', 1);
    const second = product('second', 2);
    const listing = projectProductListing({
      ...emptyCatalog,
      products: [first, second],
    });
    const productsByHref = indexPublishedProductsByListingHref([second, first]);

    expect(
      listing.items.map(
        (item) => productsByHref.get(item.href)?.media.cover.src,
      ),
    ).toEqual(['first.jpg', 'second.jpg']);
  });

  it('keeps the empty catalog out of the public module without client code', () => {
    const page = readFileSync('src/pages/productos/index.astro', 'utf8');
    const component = readFileSync(
      'src/components/products/ProductListing.astro',
      'utf8',
    );
    const hero = readFileSync(
      'src/components/catalog/CatalogHero.astro',
      'utf8',
    );

    expect(projectProductListing(emptyCatalog).items).toEqual([]);
    expect(page).toContain('<CatalogHero');
    expect(hero.match(/<h1\b/g)).toHaveLength(1);
    expect(component).toContain('itemsWithMedia.length > 0');
    expect(component).toContain('productsByListingHref.get(item.href)');
    expect(component).not.toContain('domainProducts[i]');
    expect(component).toContain('<CardList');
    expect(component).toContain('<ProductCard');
    expect(component).not.toMatch(/Pronto podrás/i);
    expect(page).not.toContain('client:');
  });
});
