import { cakeSpotlight } from '../../content/home/hero';
import { cakePlans } from '../products/price-options';
import { cakePhotos } from './cake-photos';
import type { Catalog } from '../../lib/catalog/domain/model';
import { findPublishedProductBySlug } from '../../lib/catalog/domain/queries';
import { routes } from '../../lib/catalog/domain/routes';
import { withBasePath } from '../../lib/site/urls';
import { catalogImageMap } from '../catalog/catalog-images';

export function cakeSelection(catalog: Catalog) {
  const product = findPublishedProductBySlug(catalog, cakeSpotlight.slug);
  if (!product) return;
  const href = withBasePath(
    routes.product(product.slug),
    import.meta.env.BASE_URL,
  );
  const photos = cakePhotos(product);
  const designs = photos.filter((photo) => !photo.detail);
  const { startingPlan } = cakePlans(
    product.customization.kind === 'available'
      ? product.customization.options
      : [],
    designs.map(({ label }) => label),
  );
  const themes = designs.flatMap(({ item, label, number }) => {
    const image = catalogImageMap[item.src];
    const plan = startingPlan(label);
    return image
      ? [
          {
            label,
            image,
            price: plan?.price,
            minor: plan?.minor,
            alt: item.alt,
            href: href + '#foto-' + number,
          },
        ]
      : [];
  });
  return {
    href,
    details: photos
      .filter((photo) => photo.detail)
      .map(({ item, label }) => ({
        label,
        image: catalogImageMap[item.src]!,
        alt: item.alt,
      })),
    photos: themes.slice(0, 4),
    themes,
    name: product.name,
    slug: product.slug,
  };
}
