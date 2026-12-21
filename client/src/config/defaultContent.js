// Fallback copy used before the API responds or if it is unreachable.
// The live values are edited in Admin > Website content.
export const DEFAULT_CONTENT = {
  contact: {
    email: '',
    phone: '',
    address: 'Nepal',
    hours: '',
    instagram: '',
    facebook: '',
  },
  story: {
    intro:
      'Cafe Milano brings coffee to Nepal with care, from the bean to the cup. We import, supply and share coffee with the people and businesses who love it as much as we do.',
    chapters: [
      { title: 'The bean', body: 'Every cup starts with a choice. We look for coffee with character and handle it with respect.' },
      { title: 'The craft', body: 'Roast, grind and brew. Each step shapes the flavour, so each step deserves attention.' },
      { title: 'The connection', body: 'Coffee brings people together. We work with cafés, retailers and hospitality partners across Nepal.' },
      { title: 'The experience', body: 'Our upcoming Coffee Experience Center will be a place to taste, learn and discover coffee culture.' },
    ],
  },
  'experience-center': {
    status: 'Coming soon',
    intro:
      'A space dedicated to coffee culture is on its way. The Cafe Milano Coffee Experience Center is being planned as a place to taste, learn and explore coffee.',
    categories: ['Coffee tasting', 'Brewing demonstrations', 'Coffee education', 'Equipment demonstrations', 'Coffee culture'],
    disclaimer: 'Experiences shown are planned concepts and subject to confirmation. No opening date has been announced.',
  },
};
