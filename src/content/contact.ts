import { publicContactConfig } from '../config/contact';
import { routes } from '../lib/catalog/domain/routes';
import { shippingContent } from './shipping';

function getConfirmedLocation(): string {
  const localDelivery = shippingContent.options.items.find(
    (item) => 'location' in item,
  );

  if (!localDelivery) {
    throw new Error('Contact page requires a confirmed delivery location');
  }

  return localDelivery.location;
}

export const contactContent = Object.freeze({
  metadata: Object.freeze({
    title: 'Contacto | LUNA',
    description:
      'Contacta con LUNA en Linares para consultar regalos personalizados o contarnos tu idea. Escríbenos directamente por WhatsApp.',
  }),
  hero: Object.freeze({
    eyebrow: 'Contacto',
    title: 'Correo',
    signature: 'de Luna',
    compactIntro: 'Prepara tu mensaje para Luna.',
    topics: [
      {
        label: 'Regalo',
        icon: 'gift' as const,
        message:
          '¡Hola, Luna!\nMe gustaría preparar un regalo personalizado. ¿Me ayudas a elegir?',
      },
      {
        label: 'Encargo',
        order: true,
        icon: 'pen' as const,
        message:
          '¡Hola, Luna!\nQuería consultar los detalles de un encargo. ¿Podemos hablar?',
      },
      {
        label: 'Envíos',
        icon: 'truck' as const,
        message:
          '¡Hola, Luna!\n¿Me puedes informar sobre los plazos y el coste de envío?',
      },
    ],
    intro:
      'Elige un tema y escribe tu consulta en la postal. Puedes revisarla antes de continuar.',
  }),
  whatsapp: Object.freeze({
    eyebrow: 'La forma más directa',
    title: 'Escríbenos por WhatsApp',
    copy: 'Pregúntanos por un producto, cuéntanos qué tienes en mente o consúltanos cualquier detalle de tu pedido. Estamos aquí para ayudarte a encontrar la mejor opción.',
    note: 'Puedes escribirnos sin tenerlo todo decidido.',
    benefits: Object.freeze([
      'Atención personal',
      'Sin compromiso',
      'Te ayudamos a dar forma a tu idea',
    ]),
    action: Object.freeze({
      label: 'Hablar por WhatsApp',
      href: publicContactConfig.whatsapp.href,
    }),
  }),
  topics: Object.freeze({
    eyebrow: 'Ideas, dudas y encargos',
    title: 'Cuéntanos qué necesitas',
    intro: 'Estas son algunas de las cosas sobre las que podemos hablar.',
    items: Object.freeze([
      Object.freeze({
        icon: 'cake',
        title: 'Tartas de pañales',
        copy: 'Pregunta por diseños, personalización o disponibilidad para tu regalo.',
        href: routes.taxonomy('category', 'tartas-de-panales'),
      }),
      Object.freeze({
        icon: 'stationery',
        title: 'Papelería personalizada',
        copy: 'Cuéntanos si buscas invitaciones, tarjetas, libretas o etiquetas.',
        href: routes.taxonomy('category', 'papeleria-personalizada'),
      }),
      Object.freeze({
        icon: 'print',
        title: 'Láminas personalizadas',
        copy: 'Háblanos del nombre, nacimiento o historia que quieres conservar.',
        href: routes.taxonomy('category', 'laminas-personalizadas'),
      }),
      Object.freeze({
        icon: 'gift',
        title: 'Packs personalizados',
        copy: 'Combina varios detalles en un regalo pensado para una sola persona.',
        href: routes.taxonomy('category', 'packs-personalizados'),
      }),
    ]),
  }),
  channels: Object.freeze({
    eyebrow: 'También estamos aquí',
    title: 'Otras formas de encontrarnos',
    items: Object.freeze([
      Object.freeze({
        icon: 'instagram',
        name: 'Instagram',
        label: publicContactConfig.instagram.label,
        copy: 'Descubre nuevos trabajos, ideas y detalles que vamos preparando.',
        actionLabel: 'Ver Instagram',
        href: publicContactConfig.instagram.href,
      }),
      Object.freeze({
        icon: 'email',
        name: 'Correo',
        label: publicContactConfig.email.label,
        copy: 'Si prefieres contarnos tu consulta con más calma, escríbenos por correo.',
        actionLabel: 'Enviar email',
        href: publicContactConfig.email.href,
      }),
    ]),
  }),
  location: Object.freeze({
    eyebrow: 'Envíos y entregas',
    title: 'Desde Linares',
    signature: 'hasta tus manos',
    location: getConfirmedLocation(),
    copy: 'Podemos entregarte el regalo en mano en Linares o enviarlo por mensajería.',
    actionLabel: 'Ver opciones de entrega',
    href: routes.shipping(),
  }),
  faq: Object.freeze({
    eyebrow: 'Antes de escribir',
    title: '¿Tienes',
    signature: 'alguna duda?',
    action: 'Ver todas las preguntas',
    items: Object.freeze([
      Object.freeze({
        question: '¿Cómo hago un pedido?',
        answer:
          'Cuéntanos por WhatsApp qué te gusta y para cuándo lo necesitas. Te explicaremos cómo hacer el encargo.',
      }),
      Object.freeze({
        question: '¿Puedo pedir algo personalizado?',
        answer:
          'Sí. Cuéntanos tu idea y veremos contigo qué podemos preparar y cómo adaptarlo.',
      }),
      Object.freeze({
        question: '¿Hacéis envíos?',
        answer:
          'Sí. En Linares podemos organizar la entrega en mano y, para otros destinos, utilizamos mensajería.',
        href: routes.shipping(),
        actionLabel: 'Consulta todos los detalles de entrega',
      }),
    ]),
  }),
  closing: Object.freeze({
    title: '¿Te ayudamos',
    signature: 'a elegir?',
    copy: 'Cuéntanos para quién es el regalo y qué te gustaría celebrar.',
    returnLabel: 'Volver a mi postal',
    cakesLabel: 'Ver tartas',
    action: Object.freeze({
      label: 'Escribir por WhatsApp',
      href: publicContactConfig.whatsapp.href,
    }),
  }),
});
