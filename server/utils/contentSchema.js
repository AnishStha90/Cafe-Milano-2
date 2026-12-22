// Single source of truth for every editable block of website copy.
// - The admin dashboard renders its editor from this schema.
// - Saves are validated and sanitised against it.
// - `default` values seed the database the first time (npm run seed).
// Field types: text (one line), textarea (paragraph), list (list of short
// strings), items (list of objects with their own sub-fields), select (one of
// `options`, a list of { value, label }).

const t = (name, label, def, extra = {}) => ({ name, label, type: 'text', default: def, ...extra });
const ta = (name, label, def, extra = {}) => ({ name, label, type: 'textarea', default: def, ...extra });
const img = (name, label, def, extra = {}) => ({ name, label, type: 'image', default: def, ...extra });
const select = (name, label, options, def, extra = {}) => ({ name, label, type: 'select', options, default: def, ...extra });
const list = (name, label, def, extra = {}) => ({ name, label, type: 'list', default: def, ...extra });
const items = (name, label, fields, def, extra = {}) => ({ name, label, type: 'items', fields, default: def, ...extra });
const seo = (title, description) => [t('seoTitle', 'SEO page title', title), ta('seoDescription', 'SEO meta description', description, { max: 300 })];
const heading = (label, line1, accent) => [t('label', 'Section label', label), t('headingLine1', 'Heading', line1), t('headingAccent', 'Heading highlight (coloured)', accent)];

export const CONTENT_SCHEMA = [
  {
    key: 'site',
    label: 'Navigation & footer',
    group: 'Global',
    fields: [
      t('navAbout', 'Menu: About', 'About'),
      t('navCoffee', 'Menu: Our Coffee', 'Our Coffee'),
      t('navExperience', 'Menu: Experience Center', 'Experience Center'),
      t('navGallery', 'Menu: Gallery', 'Gallery'),
      t('navContact', 'Menu: Contact', 'Contact'),
      t('navHome', 'Menu: Home', 'Home'),
      t('navCta', 'Header button', 'Business enquiry'),
      t('tagline', 'Brand tagline', '100% Nepalese Coffee'),
      t('footerStatement', 'Footer statement', 'Not just coffee.'),
      t('footerAccent', 'Footer statement highlight', 'A world of experience.'),
      t('newsletterLabel', 'Newsletter label', 'Join the Cafe Milano newsletter'),
      t('newsletterCta', 'Newsletter button', 'Join'),
      list('footerMarquee', 'Footer scrolling words', ['Cafe Milano', '100% Nepalese Coffee', 'Coffee Experience Center', 'Coming soon'], { maxItems: 8 }),
      t('footerEnquiryLink', 'Footer enquiry link', 'Send an enquiry →'),
      t('copyrightName', 'Copyright name', 'Cafe Milano'),
    ],
  },
  {
    key: 'contact',
    label: 'Contact details',
    group: 'Global',
    hint: 'Shown in the footer and on the Contact page. Leave a field empty to hide it.',
    fields: [t('email', 'Email', ''), t('phone', 'Phone', ''), t('address', 'Address / location', 'Nepal'), t('hours', 'Opening hours', ''), t('instagram', 'Instagram URL', ''), t('facebook', 'Facebook URL', '')],
  },
  {
    key: 'home',
    label: 'Home: hero',
    group: 'Home page',
    fields: [
      ...seo('', 'Cafe Milano: exceptional coffee, distinctive experiences and a new perspective on coffee culture in Nepal. Coffee products, wholesale partnerships and the upcoming Coffee Experience Center.'),
      t('eyebrow', 'Small label', '100% Nepalese Coffee'),
      t('eyebrowSecondary', 'Small label (secondary)', 'Importing · Products · Distribution'),
      t('headlineLine1', 'Headline line 1', 'Not just coffee.'),
      t('headlineLine2', 'Headline line 2', 'A world of'),
      t('headlineAccent', 'Headline line 3 (red)', 'experience.'),
      ta('supporting', 'Supporting text', 'Exceptional coffee. Distinctive experiences. A new perspective on coffee culture with'),
      t('supportingAccent', 'Supporting text highlight', 'Cafe Milano.'),
      t('primaryCta', 'Primary button', 'Explore our world'),
      t('secondaryCta', 'Secondary button', 'Discover Cafe Milano'),
      t('verticalLabel', 'Caption on the main photo', 'The world of coffee, reimagined'),
      select('heroLayout', 'Main photo layout', [
        { value: 'full-screen', label: 'Full screen, behind the text' },
        { value: 'right-side', label: 'On the right side, next to the text' },
      ], 'full-screen'),
      img('heroImage', 'Main photo', '/media/photos/latte-pour.webp'),
      t('heroImageAlt', 'Main photo description (alt text)', 'A barista pouring latte art into a white cup'),
      img('heroInsetImage', 'Small overlapping photo (right side layout only)', '/media/photos/roaster-scoop.webp'),
      t('heroInsetImageAlt', 'Small photo description (alt text)', 'Freshly roasted beans pouring into a cooling tray'),
    ],
  },
  {
    key: 'manifesto',
    label: 'Home: who we are',
    group: 'Home page',
    fields: [
      t('label', 'Section label', 'Who we are'),
      ta('text', 'Statement', 'Cafe Milano is built on a simple belief: great coffee deserves great care. We bring coffee to Nepal, share it with the businesses who serve it, and create experiences for everyone who loves it.'),
      list('highlightWords', 'Words to highlight in red', ['care.', 'Nepal,', 'experiences'], { maxItems: 6 }),
      t('ctaLabel', 'Button', 'Our story'),
      t('tagline', 'Line next to the button', 'Importing · Products · Distribution'),
      t('badgeText', 'Rotating badge text', '100% Nepalese Coffee • Cafe Milano • '),
      img('mainImage', 'Main image', '/media/photos/beans-sack.webp'),
      t('mainImageAlt', 'Main image description (alt text)', 'Roasted coffee beans spilling from a burlap sack'),
      img('inlayImage', 'Small overlapping image', '/media/photos/latte-art-top-sm.webp'),
      t('inlayImageAlt', 'Small image description (alt text)', 'Latte art in a cup seen from above'),
      t('tagKicker', 'Floating tag label', 'Coming soon'),
      t('tagTitle', 'Floating tag title', 'Cafe Milano Coffee Experience Center'),
      items('services', 'Service cards', [t('title', 'Title', ''), ta('body', 'Text', ''), img('image', 'Hover image', '')], [
        { title: 'Coffee importing', body: 'Bringing coffee to Nepal with care at every step.', image: '/media/photos/beans-scattered-sm.webp' },
        { title: 'Coffee products', body: 'Coffee for cafés, homes and everything in between.', image: '/media/photos/black-coffee-cup-sm.webp' },
        { title: 'Distribution & partners', body: 'Working with retailers, hospitality and wholesale partners.', image: '/media/photos/cafe-interior-sm.webp' },
      ], { maxItems: 3 }),
      list('marquee', 'Scrolling words', ['Selection', 'Preparation', 'Aroma', 'Brewing', 'Experience'], { maxItems: 8 }),
    ],
  },
  {
    key: 'universe',
    label: 'Home: coffee universe',
    group: 'Home page',
    hint: 'Five chapters, each with its own full-width photo.',
    fields: [
      ...heading('The coffee universe', 'Explore the', 'world of coffee'),
      ta('intro', 'Intro', 'Five moments shape every cup. Pick a chapter below to travel through them.'),
      t('tip', 'Tip text', 'Use the arrows to move through the chapters'),
      items('chapters', 'Chapters', [t('title', 'Title', ''), t('kicker', 'Kicker', ''), ta('body', 'Text', ''), img('image', 'Photo', ''), t('imageAlt', 'Photo description (alt text)', '')], [
        { title: 'Selection', kicker: 'It begins with the bean', body: 'Character, care and handling decide what reaches your cup. Every Cafe Milano coffee starts with a careful choice.', image: '/media/photos/beans-hand.webp', imageAlt: 'A hand lifting roasted coffee beans from a pan' },
        { title: 'Preparation', kicker: 'Grinding unlocks flavour', body: 'Grind size and consistency shape every extraction. The right preparation lets the coffee speak.', image: '/media/photos/hand-grinder.webp', imageAlt: 'Coffee beans in a vintage hand grinder' },
        { title: 'Aroma', kicker: 'The first impression', body: 'Before the first sip, aroma tells the story: warm, sweet and roasted, rising from the cup.', image: '/media/photos/steaming-cup.webp', imageAlt: 'Steam rising from a white cup surrounded by coffee beans' },
        { title: 'Brewing', kicker: 'Water, time and pressure', body: 'Brewing turns ground coffee into something alive. Espresso, filter or something in between.', image: '/media/photos/chemex-pour.webp', imageAlt: 'Fresh coffee being poured into a glass cup by a window' },
        { title: 'Experience', kicker: 'The moment that matters', body: 'Then comes the part we care about most: the cup in your hands, and the people you share it with.', image: '/media/photos/coffee-together.webp', imageAlt: 'Friends sharing coffee around a wooden table' },
      ], { maxItems: 5, minItems: 5 }),
    ],
  },
  {
    key: 'journey',
    label: 'Home: bean to cup (scroll story)',
    group: 'Home page',
    hint: 'Six steps, animated as visitors scroll. Steps 1, 2 and 5 are drawn with cut-out beans and a cup; the photos of steps 3, 4 and 6 fill the frame. Visitors who turn animations off see all six photos.',
    fields: [
      ...heading('Coffee in motion', 'From the bean', 'to the experience.'),
      items('steps', 'Steps', [t('title', 'Title', ''), ta('body', 'Text', ''), img('image', 'Photo', ''), t('imageAlt', 'Photo description (alt text)', '')], [
        { title: 'One bean', body: 'Everything starts with a single roasted coffee bean, full of potential.', image: '/media/photos/bean-macro.webp', imageAlt: 'Close-up of a roasted coffee bean' },
        { title: 'Many beans', body: 'Selected with care and brought together, ready to become something more.', image: '/media/photos/beans-cup-bowl.webp', imageAlt: 'A white bowl overflowing with roasted beans' },
        { title: 'The grind', body: 'Grinding opens up the bean and releases its aroma and flavour.', image: '/media/photos/ground-coffee.webp', imageAlt: 'Ground coffee beside whole beans and an espresso' },
        { title: 'Extraction', body: 'Hot water under pressure draws out a rich, golden espresso.', image: '/media/photos/espresso-machine.webp', imageAlt: 'Espresso pouring from a machine into two cups' },
        { title: 'The cup', body: 'Espresso meets ceramic. Warm, layered and ready to enjoy.', image: '/media/photos/espresso-cup.webp', imageAlt: 'A cup of espresso with golden crema' },
        { title: 'Cafe Milano', body: 'From the bean to the experience. This is coffee, the Cafe Milano way.', image: '/media/photos/barista-latte.webp', imageAlt: 'A barista holding a finished latte' },
      ], { maxItems: 6, minItems: 6 }),
    ],
  },
  {
    key: 'products-section',
    label: 'Product showcase',
    group: 'Home page',
    fields: [
      ...heading('Our coffee', 'Meet your next', 'favourite coffee.'),
      t('viewAll', 'Link: view all', 'View all coffee'),
      t('exploreCta', 'Button: explore', 'Explore product'),
      t('enquiryCta', 'Button: enquiry', 'Business enquiry'),
      t('emptyText', 'Text when there are no products', 'Products will appear here soon.'),
    ],
  },
  {
    key: 'story',
    label: 'Brand story',
    group: 'Home page',
    hint: 'Used on the home page and About page. Only include facts you can confirm.',
    fields: [
      t('label', 'Section label', 'Brand story'),
      t('headingLine1', 'Heading line 1', 'Coffee'),
      t('headingLine2', 'Heading line 2 (outlined)', 'connects'),
      t('headingAccent', 'Heading line 3 (gold)', 'the world.'),
      ta('intro', 'Introduction', 'Cafe Milano brings coffee to Nepal with care, from the bean to the cup. We import, supply and share coffee with the people and businesses who love it as much as we do.'),
      items('chapters', 'Chapters', [t('title', 'Title', ''), ta('body', 'Text', ''), img('image', 'Background image', '')], [
        { title: 'The bean', body: 'Every cup starts with a choice. We look for coffee with character and handle it with respect.', image: '/media/photos/beans-texture.webp' },
        { title: 'The craft', body: 'Roast, grind and brew. Each step shapes the flavour, so each step deserves attention.', image: '/media/photos/espresso-prep.webp' },
        { title: 'The connection', body: 'Coffee brings people together. We work with cafés, retailers and hospitality partners across Nepal.', image: '/media/photos/sharing-coffee.webp' },
        { title: 'The experience', body: 'Our upcoming Coffee Experience Center will be a place to taste, learn and discover coffee culture.', image: '/media/photos/cafe-seating.webp' },
      ], { maxItems: 4 }),
      t('closing', 'Closing line', '…and it begins with a single cup.'),
    ],
  },
  {
    key: 'experience-teaser',
    label: 'Home: Experience Center teaser',
    group: 'Home page',
    fields: [
      list('marquee', 'Scrolling words', ['Coming soon', 'Coffee Experience Center', 'Coming soon', 'Taste · Learn · Discover'], { maxItems: 8 }),
      t('label', 'Section label', 'Cafe Milano Coffee Experience Center'),
      t('headingLine1', 'Heading line 1', 'The next chapter'),
      t('headingLine2', 'Heading line 2', 'of coffee'),
      t('headingAccent', 'Heading line 3 (red)', 'begins here.'),
      ta('intro', 'Intro', 'A space dedicated to coffee culture is on its way: a place to taste, learn and explore. Be among the first to hear when the doors open.'),
      t('cta', 'Button', 'Be the first to know'),
      t('overlayWord', 'Large overlay word', 'Soon'),
      t('note', 'Small note', 'Mood photo only. Final design and opening date to be announced.'),
      img('photo', 'Large photo (mood, not the final space)', '/media/photos/bright-cafe.webp'),
      t('photoAlt', 'Large photo description (alt text)', 'A bright café with a long wooden counter and plants'),
      items('images', 'Images below the large photo', [img('image', 'Image', ''), t('alt', 'Description (alt text)', '')], [
        { image: '/media/photos/cafe-interior.webp', alt: 'A bright café interior with wooden tables' },
        { image: '/media/photos/tasting-cups.webp', alt: 'Cups of coffee arranged for a tasting' },
        { image: '/media/photos/crema-cup.webp', alt: 'A cup of black coffee with crema' },
      ], { maxItems: 3 }),
    ],
  },
  {
    key: 'why',
    label: 'Why Cafe Milano',
    group: 'Home page',
    fields: [
      ...heading('Why Cafe Milano', 'Built around', 'the love of coffee.'),
      items('pillars', 'Pillars', [t('title', 'Title', ''), ta('body', 'Text', '')], [
        { title: 'Carefully selected coffee', body: 'We choose coffee for its character and handle it with care, so every bag reflects the standard we want to share.' },
        { title: 'Quality-focused sourcing', body: 'Quality guides our decisions, from the coffee we bring in to the way it is stored and delivered.' },
        { title: 'Coffee expertise', body: 'We love the craft of coffee and are always learning, sharing what we know with partners and customers.' },
        { title: 'Better coffee experiences in Nepal', body: 'Our goal is simple: help more people in Nepal enjoy better coffee, wherever they drink it.' },
      ], { maxItems: 4 }),
    ],
  },
  {
    key: 'gallery-section',
    label: 'Home: gallery strip',
    group: 'Home page',
    fields: [...heading('Gallery', 'A closer look', 'at coffee.'), t('cta', 'Button', 'Open the gallery')],
  },
  {
    key: 'business',
    label: 'Business enquiry section & form',
    group: 'Home page',
    hint: 'Enquiry type labels map, in order, to: wholesale, distribution, retail, hospitality, general.',
    fields: [
      t('label', 'Section label', 'Business & wholesale'),
      t('headingLine1', 'Heading line 1', "Let's build"),
      t('headingLine2', 'Heading line 2', 'better coffee'),
      t('headingAccent', 'Heading line 3 (red)', 'experiences'),
      t('headingLine4', 'Heading line 4', 'together.'),
      ta('intro', 'Intro', 'Whether you run a café, hotel, restaurant or shop, we would love to hear from you. Tell us what you need and our team will get in touch.'),
      list('highlights', 'Highlight tiles', ['Wholesale', 'Distribution', 'Retail partnerships', 'Hospitality'], { maxItems: 4 }),
      list('categoryLabels', 'Enquiry type labels', ['Wholesale', 'Distribution', 'Retail partnerships', 'Hospitality businesses', 'General enquiries'], { maxItems: 5, minItems: 5 }),
      t('responseNote', 'Note next to the send button', 'We usually reply within a few working days.'),
      t('submitLabel', 'Send button', 'Send enquiry'),
      t('successTitle', 'Success title', 'Message received'),
    ],
  },
  {
    key: 'about',
    label: 'About page',
    group: 'Pages',
    fields: [
      ...seo('About Us', 'Discover Cafe Milano: a Nepalese coffee brand dedicated to quality coffee, coffee products, distribution and better coffee experiences in Nepal.'),
      t('heroLabel', 'Hero label', 'About Cafe Milano'),
      t('heroTitle', 'Hero title', 'Our world'),
      t('heroAccent', 'Hero title highlight', 'is coffee.'),
      t('heroOutline', 'Background outline word', 'About'),
      img('heroImage', 'Hero background image', '/media/photos/pour-over.webp'),
      t('valuesLabel', 'Values label', 'What drives us'),
      t('valuesHeading', 'Values heading', 'Quality, care'),
      t('valuesAccent', 'Values heading highlight', 'and connection.'),
      list('valuesParagraphs', 'Values paragraphs', [
        'We believe coffee is more than a drink. It is a ritual, a conversation and a reason to come together. That belief shapes how we choose, handle and share every coffee we offer.',
        'As we grow, our upcoming Coffee Experience Center will open a new chapter: a place to taste, learn and celebrate coffee culture.',
      ], { maxItems: 4, itemType: 'textarea' }),
      items('valuesImages', 'Values images', [img('image', 'Image', ''), t('alt', 'Description (alt text)', '')], [
        { image: '/media/photos/portafilters.webp', alt: 'Espresso portafilters with ground and whole coffee' },
        { image: '/media/photos/lattes-table.webp', alt: 'Cups of latte on a wooden table among plants' },
      ], { maxItems: 2 }),
      list('marquee', 'Scrolling words', ['Carefully selected', 'Quality-focused', 'Coffee expertise', 'Made for Nepal'], { maxItems: 8 }),
    ],
  },
  {
    key: 'coffee-page',
    label: 'Our Coffee page',
    group: 'Pages',
    fields: [
      ...seo('Our Coffee', 'Explore Cafe Milano coffee: roast levels, tasting notes, packaging and wholesale options for businesses in Nepal.'),
      t('heroLabel', 'Hero label', 'Our coffee'),
      t('heroTitle', 'Hero title', 'Meet your next'),
      t('heroAccent', 'Hero title highlight', 'favourite coffee.'),
      t('heroOutline', 'Background outline word', 'Coffee'),
      img('heroImage', 'Hero background image', '/media/photos/beans-texture.webp'),
      ta('heroIntro', 'Hero intro', 'Explore our coffee. Compare roast levels and tasting notes, and get in touch for wholesale supply.'),
      t('listHeading', 'List heading', 'All coffee'),
      ta('ecommerceNote', 'Note on product pages', 'Online ordering is coming in the future. For now, contact us for supply and availability.'),
      t('relatedHeading', 'Related products heading', 'More coffee'),
      t('backLink', 'Product page: back link', 'All coffee'),
      t('enquiryCta', 'Product page: enquiry button', 'Business enquiry'),
      t('stockCta', 'Product page: stockist button', 'Stock this coffee'),
    ],
  },
  {
    key: 'experience-center',
    label: 'Experience Center page',
    group: 'Pages',
    hint: 'Do not add an opening date until it is confirmed.',
    fields: [
      ...seo('Coffee Experience Center — Coming Soon', 'The Cafe Milano Coffee Experience Center is coming soon: a planned space for coffee tasting, brewing demonstrations and coffee education in Nepal. Join the launch list.'),
      t('label', 'Hero label', 'Cafe Milano Coffee Experience Center'),
      t('heroTitle', 'Hero title', 'The next chapter of coffee'),
      t('heroAccent', 'Hero title highlight', 'begins here.'),
      t('status', 'Status label', 'Coming soon'),
      t('heroNote', 'Hero note', 'Mood photo · Opening date to be announced'),
      img('heroImage', 'Hero photo (mood, not the final space)', '/media/photos/wood-cafe.webp'),
      t('heroImageAlt', 'Hero photo description (alt text)', 'A café wall of warm wood beside an espresso bar'),
      list('marquee', 'Scrolling words', ['Taste', 'Learn', 'Brew', 'Discover', 'Coming soon'], { maxItems: 8 }),
      t('visionLabel', 'Vision label', 'The vision'),
      t('visionHeading', 'Vision heading', 'A home for'),
      t('visionAccent', 'Vision heading highlight', 'coffee culture.'),
      ta('intro', 'Introduction', 'A space dedicated to coffee culture is on its way. The Cafe Milano Coffee Experience Center is being planned as a place to taste, learn and explore coffee.'),
      items('visionImages', 'Vision images (mood, not the final space)', [img('image', 'Image', ''), t('alt', 'Description (alt text)', '')], [
        { image: '/media/photos/coffee-bar.webp', alt: 'A café counter with an espresso machine and pendant lights' },
        { image: '/media/photos/garden-cafe.webp', alt: 'A café full of plants and warm light' },
        { image: '/media/photos/cafe-sign.webp', alt: 'An illuminated café sign above a bar' },
      ], { maxItems: 3 }),
      ta('disclaimer', 'Disclaimer', 'Experiences shown are planned concepts and subject to confirmation. No opening date has been announced.'),
      t('plannedLabel', 'Planned experiences label', 'Planned experiences'),
      t('plannedHeading', 'Planned experiences heading', 'What you could'),
      t('plannedAccent', 'Planned experiences highlight', 'experience'),
      t('plannedNote', 'Planned experiences note', "Subject to confirmation. We'll share the final programme closer to opening."),
      items('categories', 'Planned experiences', [t('title', 'Title', ''), ta('body', 'Text', '')], [
        { title: 'Coffee tasting', body: 'Guided tastings to explore aroma, body and flavour side by side.' },
        { title: 'Brewing demonstrations', body: 'From espresso to filter, see how each method shapes the cup.' },
        { title: 'Coffee education', body: 'Sessions on origins, roasting and the craft behind great coffee.' },
        { title: 'Equipment demonstrations', body: 'Hands-on time with grinders, brewers and espresso equipment.' },
        { title: 'Coffee culture', body: 'A place to meet, talk and celebrate coffee together.' },
      ], { maxItems: 8 }),
      t('launchLabel', 'Launch list label', 'Launch list'),
      t('launchHeading', 'Launch list heading', 'Be the first'),
      t('launchAccent', 'Launch list heading highlight', 'to know.'),
      ta('launchIntro', 'Launch list intro', "Join the launch list and we'll email you when there is news about the Cafe Milano Coffee Experience Center, including the opening date once it is confirmed."),
      t('launchCta', 'Launch list button', 'Be the first to know'),
      t('launchSuccess', 'Launch list success title', "You're on the list"),
      ta('launchPrivacy', 'Launch list privacy note', "We'll only use your email to share Experience Center news. Unsubscribe any time."),
    ],
  },
  {
    key: 'gallery-page',
    label: 'Gallery page',
    group: 'Pages',
    fields: [
      ...seo('Gallery', 'A visual journey through coffee, products, brewing and the upcoming Cafe Milano Coffee Experience Center.'),
      t('heroLabel', 'Hero label', 'Gallery'),
      t('heroTitle', 'Hero title', 'A closer look'),
      t('heroAccent', 'Hero title highlight', 'at coffee.'),
      t('heroOutline', 'Background outline word', 'Gallery'),
      img('heroImage', 'Hero background image', '/media/photos/coffee-bar.webp'),
      ta('heroIntro', 'Hero intro', 'Coffee, products, brewing and the people and places behind Cafe Milano.'),
      t('allLabel', 'Filter: all', 'All'),
      t('emptyText', 'Empty category text', 'No images in this category yet.'),
    ],
  },
  {
    key: 'contact-page',
    label: 'Contact page',
    group: 'Pages',
    fields: [
      ...seo('Contact Us', 'Contact Cafe Milano for wholesale coffee, distribution, retail partnerships, hospitality supply and general enquiries in Nepal.'),
      t('heroLabel', 'Hero label', 'Contact'),
      t('heroTitle', 'Hero title', "Let's talk"),
      t('heroAccent', 'Hero title highlight', 'coffee.'),
      t('heroOutline', 'Background outline word', 'Hello'),
      img('heroImage', 'Hero background image', '/media/photos/coffee-on-saucer.webp'),
      ta('heroIntro', 'Hero intro', 'Wholesale, distribution, retail, hospitality or a simple question. Send us a message and our team will get back to you.'),
      t('formHeading', 'Form heading', 'Send an enquiry'),
      t('detailsHeading', 'Details heading', 'Contact details'),
      t('newsletterHeading', 'Newsletter box heading', 'Newsletter'),
      ta('newsletterText', 'Newsletter box text', 'Coffee news, products and Experience Center updates.'),
    ],
  },
  {
    key: 'not-found',
    label: '404 page',
    group: 'Pages',
    fields: [t('title', 'Title', 'This cup is empty.'), ta('body', 'Text', "The page you are looking for doesn't exist or has moved."), t('cta', 'Button', 'Back to home')],
  },
];

const LIMITS = { text: 300, textarea: 3000, listItem: 300, maxItems: 20 };

function defaultsFor(fields) {
  return Object.fromEntries(fields.map((f) => [f.name, structuredClone(f.default)]));
}

export const CONTENT_DEFAULTS = Object.fromEntries(CONTENT_SCHEMA.map((b) => [b.key, defaultsFor(b.fields)]));
export const schemaFor = (key) => CONTENT_SCHEMA.find((b) => b.key === key);

const str = (v, max) => (typeof v === 'string' ? v.slice(0, max) : v === null || v === undefined ? '' : String(v).slice(0, max));

// Images: a site path (/media/..., /uploads/...) or an https URL. Anything else is dropped.
function cleanImage(v) {
  const s = str(v, 500).trim();
  return /^(\/(media|uploads|brand)\/[\w./-]+|https:\/\/[^\s"'<>]+)$/.test(s) ? s : '';
}

// Older saves stored some item lists as plain strings (e.g. experience
// categories). Map such a string to the matching default entry, or to an
// item with that string as its first field.
function toRow(row, f) {
  if (typeof row !== 'string') return row;
  const first = f.fields[0].name;
  return (f.default || []).find((d) => d[first] === row) || { [first]: row };
}

/** Keep only known fields, coerce types and enforce lengths. Returns { data, errors }. */
export function sanitizeContent(key, input) {
  const { data, errors } = cleanContent(key, input);
  return Object.keys(errors).length ? { errors } : { data };
}

// Default texts from when the site used 3D scenes. If one was never edited, the
// current default replaces it; anything an admin wrote is left alone.
const RETIRED_DEFAULTS = {
  universe: {
    intro: 'Five moments shape every cup. Select an object in the scene, or use the chapters below, to travel through them.',
    tip: 'Tip: click an object in the scene',
  },
  'experience-teaser': { note: 'Concept visualisation only. Final design and opening date to be announced.' },
  'coffee-page': { heroIntro: 'Explore our coffee in 3D. Rotate the packaging, compare roast levels and tasting notes, and get in touch for wholesale supply.' },
  'experience-center': { heroNote: 'Concept visualisation · Opening date to be announced' },
};

/** Same cleaning for data read from the database (never fails). */
export function normalizeContent(key, input) {
  const { data } = cleanContent(key, input);
  for (const [field, old] of Object.entries(RETIRED_DEFAULTS[key] || {})) {
    if (data[field] === old) data[field] = CONTENT_DEFAULTS[key][field];
  }
  return data;
}

function cleanContent(key, input) {
  const block = schemaFor(key);
  if (!block) return { data: {}, errors: { key: 'Unknown content block' } };
  const errors = {};
  const data = {};
  for (const f of block.fields) {
    const v = input?.[f.name];
    if (f.type === 'image') {
      data[f.name] = cleanImage(v);
    } else if (f.type === 'select') {
      data[f.name] = f.options.some((o) => o.value === v) ? v : f.default;
    } else if (f.type === 'text' || f.type === 'textarea') {
      data[f.name] = str(v, f.max || LIMITS[f.type]).trim();
    } else if (f.type === 'list') {
      const arr = Array.isArray(v) ? v : [];
      data[f.name] = arr.map((x) => str(x, f.itemType === 'textarea' ? LIMITS.textarea : LIMITS.listItem).trim()).filter(Boolean).slice(0, f.maxItems || LIMITS.maxItems);
    } else if (f.type === 'items') {
      const arr = Array.isArray(v) ? v : [];
      data[f.name] = arr
        .slice(0, f.maxItems || LIMITS.maxItems)
        .map((r) => toRow(r, f))
        .map((row, i) =>
          Object.fromEntries(
            f.fields.map((sf) => {
              // A sub-field added after this row was saved takes the default for that position.
              const raw = row && row[sf.name] !== undefined ? row[sf.name] : f.default?.[i]?.[sf.name];
              return [sf.name, sf.type === 'image' ? cleanImage(raw) : str(raw, sf.type === 'textarea' ? LIMITS.textarea : LIMITS.text).trim()];
            })
          )
        );
    }
    const count = Array.isArray(data[f.name]) ? data[f.name].length : null;
    if (count !== null && f.minItems && count < f.minItems) errors[f.name] = `Needs ${f.minItems} entries`;
  }
  return { data, errors };
}

/** Public schema (without defaults) for the admin editor. */
export const publicSchema = () =>
  CONTENT_SCHEMA.map(({ key, label, group, hint, fields }) => ({
    key,
    label,
    group,
    hint,
    fields: fields.map(({ default: _d, ...f }) => f),
  }));
