export const site = {
  name: 'Vision Effects',
  tagline: 'Labels, printing, souvenirs and video in Accra, Ghana',
  phone: '+233 244 052 755',
  phoneHref: 'tel:+233244052755',
  email: 'info@visioneffectsgh.com',
  whatsapp: 'https://wa.me/233244052755',
  instagram: 'https://www.instagram.com/visioneffects',
  facebook: 'https://www.facebook.com/share/16jVBAtWGd/',
};

export const nav = [
  { href: '/work/', label: 'Work' },
  { href: '/services/', label: 'Services' },
  { href: '/about/', label: 'About' },
];

// The four services, as agreed with the client in November 2026. The wording is a draft for the client to approve.
// `flyer` is the headline on the home page flyer; `short` is the name on small screens.
export const services = [
  {
    id: 'labeling',
    title: 'Product labeling',
    short: 'Labels',
    summary: 'Labels and packaging designed for your product and printed ready for the shelf.',
    detail:
      'A good label tells people what your product is and why they should pick it up. We design labels and packaging that are clear and appealing, prepare them properly for print, and can create the logo and brand behind them too.',
    items: ['Label design', 'Packaging design', 'Logo and brand identity', 'Label printing'],
    flyer: { lead: 'Labels that', accent: 'sell.' },
  },
  {
    id: 'printing',
    title: 'General printing',
    short: 'Printing',
    summary: 'Business cards, flyers, brochures, posters and banners, printed to a high standard.',
    detail:
      'Printed materials are often the first thing people hold from your business. We use quality materials and careful finishing so they make the right impression.',
    items: ['Business cards', 'Flyers and brochures', 'Posters and banners', 'Stickers and signage'],
    flyer: { lead: 'Print people', accent: 'keep.' },
  },
  {
    id: 'souvenirs',
    title: 'Souvenirs and T-shirts',
    short: 'Souvenirs',
    summary: 'Printed T-shirts, mugs and branded gifts for your business, team or event.',
    detail:
      "Merchandise puts your name in people's hands and keeps it there. We design and produce T-shirts, souvenirs and gifts for staff, customers and events, matched to the rest of your brand.",
    items: ['Printed T-shirts', 'Mugs and souvenirs', 'Corporate gifts', 'Event merchandise'],
    flyer: { lead: 'Merch people', accent: 'wear.' },
  },
  {
    id: 'video',
    title: 'Video production',
    short: 'Video',
    summary: 'Adverts, company videos and motion graphics that bring your brand to life on screen.',
    detail:
      'Video is often where customers first meet your brand. We produce adverts and promos, corporate videos and motion graphics, from the first idea to the final edit.',
    items: ['Adverts and promos', 'Corporate videos', 'Motion graphics', 'Video editing'],
    flyer: { lead: 'Video that', accent: 'moves.' },
  },
];

// A WhatsApp link that starts the conversation about one service
export const quoteLink = (title: string) =>
  `${site.whatsapp}?text=${encodeURIComponent(`Hello Vision Effects, I'd like a quote for ${title.toLowerCase()}.`)}`;
