import {
  getPublishedProducts,
  getPublishedTaxonomies,
} from '../../lib/catalog/domain/queries';
import { previewFor } from '../../content/constellation';
import { cakeSpotlight } from '../../content/home/hero';
import { productsIndexContent } from '../../content/products-index';
import type { Catalog, PublishedProduct } from '../../lib/catalog/domain/model';
import { routes } from '../../lib/catalog/domain/routes';
import { formatPriceLabel } from '../catalog/price';
import type { ProductCardProjection } from '../catalog/types';

// Only label an explicit printable download. A passing reference to another
// product, a PDF proof or a printable frame is not a delivery format.
function printableLabel(description: string) {
  const download =
    /\b(?:descarga digital en|se envía en formato)\s+pdf\b[,\s]+(?:descargable\s+)?list[oa] para imprimir\b/iu;
  return download.test(description)
    ? productsIndexContent.printableLabel
    : undefined;
}

export interface ProductListingItemProjection extends ProductCardProjection {
  readonly seasonal: boolean;
  readonly categoryIds: readonly string[];
  readonly occasionIds: readonly string[];
  readonly priceAmountMinor: number | null;
}

export interface ProductListingProjection {
  readonly title: string;
  readonly intro: string;
  readonly items: readonly ProductListingItemProjection[];
  readonly filters: readonly {
    readonly id: string;
    readonly label: string;
    readonly href: string;
  }[];
}

export function indexPublishedProductsByListingHref(
  products: readonly PublishedProduct[],
): ReadonlyMap<string, PublishedProduct> {
  // The validated slug is the stable identity encoded in every listing route.
  return new Map(
    products.map((product) => [routes.product(product.slug), product]),
  );
}

export function projectProductListing(
  catalog: Catalog,
): ProductListingProjection {
  const published = getPublishedProducts(catalog);
  const priorities: string[] = published.some(
    (p) => p.slug === cakeSpotlight.slug,
  )
    ? [cakeSpotlight.slug, cakeSpotlight.christmas, ...cakeSpotlight.companions]
    : [];
  const rank = (product: PublishedProduct) => {
    const index = priorities.indexOf(product.slug);
    if (index >= 0) return index;
    return (
      priorities.length +
      Number(product.occasions?.includes('navidad') ?? false)
    );
  };
  const products = [...published].sort((a, b) => rank(a) - rank(b));
  const occasions = ['nacimiento', 'baby-shower', 'navidad'];
  const position = (id: string) =>
    occasions.includes(id) ? occasions.indexOf(id) : occasions.length;
  return {
    title: productsIndexContent.title,
    intro: productsIndexContent.intro,
    filters: getPublishedTaxonomies(catalog, 'occasion')
      .filter((occasion) =>
        products.some((product) => product.occasions?.includes(occasion.id)),
      )
      .sort((a, b) => position(a.id) - position(b.id))
      .map((occasion) => ({
        id: occasion.id,
        label: occasion.name,
        href: routes.taxonomy('occasion', occasion.slug),
      })),
    items: products.map((product) => ({
      id: product.slug,
      preview: previewFor(product),
      href: routes.product(product.slug),
      name: product.name,
      summary: product.summary,
      formatLabel: printableLabel(product.description),
      priceLabel: formatPriceLabel(product.price),
      seasonal:
        !priorities.includes(product.slug) &&
        !!product.occasions?.includes('navidad'),
      categoryIds: product.categories,
      occasionIds: product.occasions ?? [],
      priceAmountMinor:
        product.price.kind === 'on_request' ? null : product.price.amountMinor,
    })),
  };
}
