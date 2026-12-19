import { validateWhatsAppConfig, whatsappConfig } from '../config/contact.ts';

export const showcase = {
  contact: {
    label: 'Consultar por WhatsApp',
    href: validateWhatsAppConfig({
      number: whatsappConfig.number,
      message: '¡Hola, Luna! Quería haceros una consulta.',
    }).href,
  },
  notice: 'Estamos preparando la web con mucho cariño.',
  introduction:
    'Explora el álbum de Luna y descubre nuestras creaciones hechas a mano.',
  personalization: 'Pieza personalizada.',
  action: 'Ver las creaciones',
} as const;
