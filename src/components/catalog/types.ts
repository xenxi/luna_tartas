export interface ResponsiveSourceProjection {
  readonly srcSet: string;
  readonly type: string;
  readonly media?: string;
}

export interface MediaProjection {
  readonly src: string;
  readonly srcSet?: string;
  readonly alt: string;
  readonly width: number;
  readonly height: number;
  readonly sizes?: string;
  readonly sources?: readonly ResponsiveSourceProjection[];
  readonly caption?: string;
}

export interface ProductCardProjection {
  readonly preview?: import('../../content/constellation').Preview;
  readonly id: string;
  readonly href: string;
  readonly name: string;
  readonly summary: string;
  readonly priceLabel: string;
  readonly eyebrow?: string;
  readonly formatLabel?: string;
  readonly media?: MediaProjection;
}

export interface TaxonomyCardProjection {
  readonly href: string;
  readonly name: string;
  readonly summary: string;
  readonly itemCountLabel?: string;
  readonly mediaSource?: {
    readonly src: string;
    readonly alt: string;
  };
  readonly media?: MediaProjection;
}
