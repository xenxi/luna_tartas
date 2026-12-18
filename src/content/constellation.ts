import type { PhotoKind } from './name-photos';
import type { PublishedProduct } from '../lib/catalog/domain/model';

// Also serve the original local link with the published product's canonical URL.
export const productAliases: Readonly<Record<string, string>> = {
  'galleta-de-jengibre-personalizada': 'galleta-con-gorro',
};

// Vertical focus for portrait photos, starting with the cover.
export const photoFocus: Readonly<Record<string, readonly string[]>> = {
  'galleta-de-jengibre-personalizada': ['96%', '82%', '91%', '55%'],
  'galleta-fina-con-nombre': ['62%', '50%', '50%', '50%'],
};

export const faces = [
  'Guiño',
  'Feliz',
  'Traviesa',
  'Original',
  'Relax',
  'Sueño',
  'Confusa',
] as const;
export const palettes = [
  {
    name: 'Nata y fresa',
    wrap: '#fffaf4',
    side: '#edcabe',
    bow: '#ff91aa',
    shade: '#c44566',
    light: '#ffe2d6',
    face: '#723e29',
  },
  {
    name: 'Cielo y vainilla',
    wrap: '#b0d9fa',
    side: '#6092be',
    bow: '#fff0b0',
    shade: '#daa04f',
    light: '#fffde8',
    face: '#314a67',
  },
  {
    name: 'Salvia y rosa',
    wrap: '#abd4bf',
    side: '#508b80',
    bow: '#ffa7b5',
    shade: '#d96b82',
    light: '#ffe3e4',
    face: '#254c44',
  },
  {
    name: 'Lila y nata',
    wrap: '#d3c4f4',
    side: '#9682c2',
    bow: '#fff3ea',
    shade: '#edb29e',
    light: '#ffffff',
    face: '#51396f',
  },
  {
    name: 'Cereza y abeto',
    wrap: '#e4505b',
    side: '#9c2837',
    bow: '#63d6a5',
    shade: '#198865',
    light: '#b6f9ce',
    face: '#79182b',
  },
  {
    name: 'Miel y cacao',
    wrap: '#ffcc89',
    side: '#cf834b',
    bow: '#8f5143',
    shade: '#5b2a25',
    light: '#e3ad8b',
    face: '#67372b',
  },
] as const;
export const figures = ['Estrella', 'Carrito', 'Bebé'] as const;
export const finishes = ['Con lazo', 'Sin lazo'] as const;

// Artwork is presentation metadata. Only published products with active customization qualify.
export const collection = {
  'galleta-fina-con-nombre': {
    kind: 'fine',
    tag: 'Personalizar',
    label: 'Nombre entre las manos',
    eyebrow: 'Un recuerdo para colgar',
  },
  'caja-regalo-articulada': {
    kind: 'box',
    tag: 'Carita y color',
    label: 'Nombre en la dedicatoria',
    eyebrow: 'Para llenar de sorpresas',
  },
  'galleta-de-jengibre-personalizada': {
    kind: 'hat',
    tag: 'Nombre en el gorro',
    label: 'Nombre en el gorro',
    eyebrow: 'Para el árbol',
  },
  'mi-primera-navidad': {
    kind: 'star',
    tag: 'Elige la figura',
    label: 'Nombre del adorno',
    eyebrow: 'Adornos en tonos pastel',
  },
} as const;
export type Ornament = (typeof collection)[keyof typeof collection];
const stationery = {
  'kit-de-colorear-personalizado': ['D', 'Nombre en el kit', 'kit'],
  'tarta-de-panales-navidena': ['B', 'Nombre del bebé', 'xmas'],
  'libreta-personalizada-a5': ['L', 'Nombre en la portada', 'book'],
  'libreta-carrusel': ['L', 'Nombre en la etiqueta', 'carousel'],
  'lamina-personalizada-a5': ['A', 'Nombre en la lámina'],
  'lamina-y-marco': ['A', 'Nombre en la lámina', 'frame'],
  'etiquetas-personalizadas-regalos': ['E', 'Nombre en las etiquetas', 'tag'],
  'lamina-natalicia-a5': ['N', 'Nombre en la lámina'],
  'pack-personalizado': ['P', 'Nombre en las tres piezas', 'pack'],
  'invitacion-marcapaginas-personalizada': [
    'M',
    'Nombre en el marcapáginas',
    'invite',
  ],
  'tarjeta-felicitacion-personalizada-a6': [
    'T',
    'Nombre en la tarjeta',
    'card',
  ],
  'dinosaurio-articulado-3d': ['D', 'Nombre en la tarjeta', 'dino'],
  'tarta-de-panales-personalizada': ['B', 'Dedicatoria en el lazo'],
} as const;
export type PaperKind = (typeof stationery)[keyof typeof stationery][0];
export const hangerSlug = 'percha-luna-personalizada';
const hanger = {
  kind: 'hanger',
  label: 'Nombre en la percha',
  tag: 'Vista con nombre',
  eyebrow: 'Su primera percha',
} as const;

export type Preview =
  | Ornament
  | (typeof hanger & { designs: readonly string[] })
  | {
      kind: 'paper';
      code: PaperKind;
      label: string;
      photo: PhotoKind | undefined;
    };
export function previewFor(product: PublishedProduct): Preview | undefined {
  if (product.customization.kind !== 'available') return;
  if (product.slug === hangerSlug)
    return { ...hanger, designs: product.customization.options };
  if (Object.hasOwn(collection, product.slug))
    return collection[product.slug as keyof typeof collection];
  if (Object.hasOwn(stationery, product.slug)) {
    const [code, label, photo] =
      stationery[product.slug as keyof typeof stationery];
    return { kind: 'paper', code, label, photo };
  }
}
