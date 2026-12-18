import type { TaxonomyKind } from '../lib/catalog/domain/model';

export const catalogPageContent = Object.freeze({
  products: Object.freeze({
    eyebrow: 'Colección de Luna',
    title: 'Regalos',
    claim: 'para ti',
    intro: 'Tartas de pañales, papelería y detalles personalizados.',
    imageAlt:
      'Colección de regalos personalizados, tartas de pañales y papelería decorada en tonos rosas.',
  }),
  taxonomy: Object.freeze({
    category: Object.freeze({
      eyebrow: 'EXPLORA ESTA CATEGORÍA',
      claim: 'Hecho a mano, pensado para ti',
    }),
    occasion: Object.freeze({
      eyebrow: 'PARA CADA MOMENTO ESPECIAL',
      claim: 'Celebra lo que de verdad importa',
    }),
    recipient: Object.freeze({
      eyebrow: 'PARA ALGUIEN MUY ESPECIAL',
      claim: 'Un detalle con nombre propio',
    }),
  } satisfies Readonly<
    Record<TaxonomyKind, { readonly eyebrow: string; readonly claim: string }>
  >),
});
