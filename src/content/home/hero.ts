import { routes } from '../../lib/catalog/domain/routes';
import { whatsappConfig } from '../../config/contact';

export const cakeSpotlight = {
  slug: 'tarta-de-panales-personalizada',
  christmas: 'tarta-de-panales-navidena',
  // Keep the original #foto-N links when Studio changes the cover or order.
  photoIds: {
    'tartas/tarta-rosa-detalle.png': [2],
    'tartas/tarta-stitch-completa.png': [3],
    'tarta-de-panales-personalizada/gallery-0ab50cc729b0.jpg': [4],
    'tarta-de-panales-personalizada/gallery-343c74deb89a.jpg': [1, 5],
    'tarta-de-panales-personalizada/gallery-d4bb7f374f0e.jpg': [6],
    'tarta-de-panales-personalizada/gallery-c48c463b357c.jpg': [7],
    'tarta-de-panales-personalizada/gallery-9fd27b911ba6.jpg': [8],
    'tarta-de-panales-personalizada/cover-d863000a03f3.jpg': [9],
    'tarta-de-panales-personalizada/gallery-02c144794634.jpg': [10],
    'tarta-de-panales-personalizada/gallery-5d1e0bdb62b6.jpg': [11],
  },
  designs: [
    { file: 'gallery-d4bb7f374f0e.jpg', label: 'Dumbo' },
    { file: 'gallery-0ab50cc729b0.jpg', label: 'Mickey' },
    {
      file: 'cover-343c74deb89a.jpg',
      label: 'Dulce',
      duplicate: 'gallery-343c74deb89a.jpg',
    },
    { file: 'gallery-9fd27b911ba6.jpg', label: 'Winnie the Pooh' },
    { file: 'tarta-stitch-completa.png', label: 'Lilo y Stitch' },
    { file: 'cover-d863000a03f3.jpg', label: 'Minnie' },
    { file: 'gallery-02c144794634.jpg', label: 'Campanilla' },
    { file: 'gallery-5d1e0bdb62b6.jpg', label: 'Pokémon' },
    { file: 'gallery-c48c463b357c.jpg', label: 'Minnie', detail: true },
    { file: 'tarta-rosa-detalle.png', label: 'Minnie', detail: true },
  ],
  title: 'Tu tarta de pañales',
  cardTitle: 'Tarta de pañales',
  dedication: 'Que nunca te falten estrellas para pedir deseos.',
  companions: [
    'lamina-y-marco',
    'tarjeta-felicitacion-personalizada-a6',
    'libreta-personalizada-a5',
    'percha-luna-personalizada',
  ],
} as const;

export const heroContent = Object.freeze({
  eyebrow: 'Tartas de pañales · Linares',
  heading: Object.freeze(['La bienvenida de Luna', 'para ti']),
  claim: 'Entrega en Linares y envíos',
  signature: 'La magia está en los detalles',
  copy: Object.freeze([
    'Elige una temática y crea una bienvenida tan especial como tu bebé.',
  ]),
  primaryAction: Object.freeze({
    label: 'Elegir mi tarta',
    href: '#tartas',
  }),
  secondaryAction: Object.freeze({
    label: 'Cuéntanos tu idea',
    href: whatsappConfig.href,
  }),
  shortcuts: Object.freeze([
    { label: 'Para bebés', href: routes.taxonomy('recipient', 'bebe') },
    { label: 'Para ocasiones', href: routes.taxonomyIndex('occasion') },
    {
      label: 'Para quien más quieras',
      href: routes.taxonomyIndex('recipient'),
    },
  ]),
  benefits: Object.freeze([
    Object.freeze({
      icon: 'heart',
      label: 'Hechos a mano',
    }),
    Object.freeze({
      icon: 'hands',
      label: 'Materiales de calidad',
    }),
    Object.freeze({
      icon: 'delivery',
      label: 'Envío y entrega con cuidado',
    }),
    Object.freeze({
      icon: 'quality',
      label: 'Regalos únicos y personalizados',
    }),
  ]),
  image: Object.freeze({
    alt: 'Tarta de pañales artesanal con flores en tonos pastel y un conejito de peluche.',
    author: 'Luna',
    rights: 'Publication rights confirmed by the original author and owner.',
  }),
  approval: Object.freeze({
    approvedBy: 'Responsable del proyecto',
    approvedAt: '2026-08-16',
  }),
});
