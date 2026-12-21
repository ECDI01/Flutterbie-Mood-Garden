// Support services, checked on each service's official website (20–21 Dec 2026).
// Support and safety messages are ALWAYS free.
export type Service = { name: string; contact: string; note: string; site: string; call?: string; sms?: { to: string; body?: string } };
export type Country = { code: string; name: string; emergency: string; hemisphere: 'south' | 'north'; services: Service[] };

export const COUNTRIES: Country[] = [
  {
    code: 'AU', name: 'Australia', emergency: '000', hemisphere: 'south',
    services: [
      { name: 'Lifeline', contact: '13 11 14', note: 'Call any time, 24/7. Text 0477 13 11 14 or chat online.', site: 'lifeline.org.au', call: '131114' },
      { name: 'Beyond Blue', contact: '1300 22 4636', note: 'Talk to a counsellor 24/7, or chat online.', site: 'beyondblue.org.au', call: '1300224636' },
      { name: 'Kids Helpline', contact: '1800 55 1800', note: 'For young people aged 5 to 25, 24/7.', site: 'kidshelpline.com.au', call: '1800551800' },
    ],
  },
  {
    code: 'NZ', name: 'New Zealand', emergency: '111', hemisphere: 'south',
    services: [
      { name: 'Need to talk? 1737', contact: '1737', note: 'Free call or text, 24/7, with a trained counsellor.', site: '1737.org.nz', call: '1737' },
      { name: 'Lifeline Aotearoa', contact: '0800 543 354', note: 'Or free text HELP (4357).', site: 'lifeline.org.nz', call: '0800543354' },
    ],
  },
  {
    code: 'GB', name: 'United Kingdom', emergency: '999', hemisphere: 'north',
    services: [
      { name: 'Samaritans', contact: '116 123', note: 'Free from any phone, day or night, 365 days a year.', site: 'samaritans.org', call: '116123' },
      { name: 'Shout', contact: 'Text SHOUT to 85258', note: 'Free, confidential text support, 24/7.', site: 'giveusashout.org', sms: { to: '85258', body: 'SHOUT' } },
    ],
  },
  {
    code: 'IE', name: 'Ireland', emergency: '112 or 999', hemisphere: 'north',
    services: [
      { name: 'Samaritans', contact: '116 123', note: 'Free from any phone, day or night.', site: 'samaritans.org/ireland', call: '116123' },
      { name: 'Pieta', contact: '1800 247 247', note: 'Freephone 24/7, or text HELP to 51444.', site: 'pieta.ie', call: '1800247247' },
    ],
  },
  {
    code: 'US', name: 'United States', emergency: '911', hemisphere: 'north',
    services: [
      { name: '988 Suicide & Crisis Lifeline', contact: '988', note: 'Call or text 988, or chat online, 24/7.', site: '988lifeline.org', call: '988' },
      { name: 'Crisis Text Line', contact: 'Text HOME to 741741', note: 'Free, confidential, 24/7.', site: 'crisistextline.org', sms: { to: '741741', body: 'HOME' } },
    ],
  },
  {
    code: 'CA', name: 'Canada', emergency: '911', hemisphere: 'north',
    services: [
      { name: '9-8-8 Suicide Crisis Helpline', contact: '988', note: 'Call or text 9-8-8, 24/7.', site: '988.ca', call: '988' },
      { name: 'Kids Help Phone', contact: '1-800-668-6868', note: 'Or text CONNECT to 686868, 24/7.', site: 'kidshelpphone.ca', call: '18006686868' },
    ],
  },
  {
    code: 'XX', name: 'Somewhere else', emergency: 'your local emergency number', hemisphere: 'north',
    services: [{ name: 'Find A Helpline', contact: 'findahelpline.com', note: 'A free directory of verified helplines in 175+ countries.', site: 'findahelpline.com' }],
  },
];

export const countryOf = (code: string) => COUNTRIES.find((c) => c.code === code) || COUNTRIES[0];
