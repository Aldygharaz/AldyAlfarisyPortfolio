// Teks beranda EN (PLAN 5.3). Jangan menambah kata sifat atau klaim. Suaranya: ngobrol dengan pemilik toko. Kalimat pendek, register (bukan cashier atau till), tanpa istilah teknis.

export const en = {
  meta: {
    title: 'Aldy Alfarisy · LVL1000AI · Apps that replace your spreadsheet',
    description:
      "Spreadsheet getting out of hand? I'll build the app that replaces it. First version in 3 days, price and features in writing first, free bug fixes for 30 days. The demos are open to try now.",
    ogLocale: 'en_US',
  },
  nav: {
    skip: 'Skip to content',
    work: 'Work',
    how: 'How I work',
    about: 'About',
    contact: 'Contact',
    switchLang: 'Bahasa Indonesia',
    switchLangShort: 'ID',
    home: 'LVL1000AI home',
    main: 'Main',
    menu: 'Menu',
  },
  hero: {
    h1: "Spreadsheet getting out of hand?\nI'll build the app that replaces it.",
    sub: 'Bookings, stock and shifts in one simple app, so your team stops fixing the same sheet.',
    promises: ['First version in 3 days', 'Price and features in writing first', 'Free bug fixes for 30 days'],
    figureNote: 'Look inside the shop',
    ctaPrimary: 'Chat on WhatsApp',
    ctaSecondary: 'Try the demos',
    whatsappText: "Hi Aldy, I'd like to talk about my spreadsheet.",
  },
  showcase: {
    title: 'Ten apps and designs you can open',
    note: 'Three are working demos, seven are designs you can click through.',
  },
  levelUp: {
    title: 'Come on in. Which one looks like yours?',
    note: 'Tap a room to step inside.',
    all: 'All rooms',
    enter: 'Step inside',
    first: 'Start here',
    rooms: ['Front desk', 'Shop counter', 'Back office'],
  },
  work: {
    title: 'Try these three demos yourself',
    note: 'Start with the problem closest to yours. I build yours around how you work.',
    forWho: 'For',
    sheet: 'In the spreadsheet',
    app: 'In the app',
    demo: 'Working demo',
    screen: '{name} on a laptop',
    phone: '{name} on a phone',
    real: 'A screen from the demo.',
    translated: 'A screen from the demo, labels translated. The demo itself is in Indonesian.',
    foreign: 'A screen from the demo, in English.',
    tryDemo: 'Try it in 3 steps',
    look: 'Read how it works',
    tabs: 'Demos by problem',
    pick: 'Pick a problem',
    more: 'More designs',
    moreTitle: "Seven more problems I've designed an app for",
    moreNote: "These are design prototypes: you can click around and try one part, but there is no working app yet.",
    prototype: 'Design prototype',
    openPrototype: 'Open the design',
  },
  pos: {
    signs: [['Internet is on', 'Turn it off'], ['Internet is off', 'Turn it on']],
    says: ['Go on, turn off the internet. This register keeps selling.', 'The customer still pays, and the receipt still comes out.', 'Those sales went to your Google Sheet on their own. Nothing to type in again.'],
    note: 'The demo is in Indonesian. The steps tell you which button to press.',
  },
  how: {
    title: 'How I work',
    steps: [
      { title: 'Free 30 minute call', body: 'Message me on WhatsApp, then show me the spreadsheet that gives you the most trouble.' },
      { title: 'Everything in writing first', body: "What I'll build, how long it takes and what it costs. I start once you agree." },
      { title: 'First version in 3 days', body: "You try it yourself, then I show you progress every day until it's done." },
      { title: 'Checked, then yours', body: 'I check logins, access and daily backups first. Bugs in the first 30 days are fixed free.' },
    ],
  },
  contact: {
    h2: 'Which task takes up most of your time?',
    sub: "Tell me on WhatsApp. I'll say honestly whether you need an app for it.",
    privacy: "A copy with fake data is fine. I'll sign an NDA if you need one.",
    email: 'Or email me',
    whatsapp: 'Chat on WhatsApp',
    mailSubject: 'The task that takes up most of my time',
    whatsappText: 'Hi Aldy, the task that takes up most of my time is:',
  },
  footer: {
    rights: 'Built and tested by Aldy Alfarisy.',
  },
  caseStudy: {
    back: 'All demos',
    demoLabel: 'A working demo I built, open for you to try.',
    situation: 'The problem',
    situationNote: 'A common situation, not a client story.',
    what: 'What the app does',
    changes: 'What changes for you',
    tryIt: 'Try it in 3 steps',
    speaksId: 'The demo is in Indonesian. These are the exact buttons to press, with what they mean.',
    speaksEn: 'These are the exact buttons to press.',
    downTitle: 'Live demo is being fixed',
    down: "I found an error in it, so I took the link down until it works again. Message me and I'll show you the app myself.",
    builtWith: 'Built with',
    cta: 'Want one like this for your business?',
    ctaBody: 'Show me the spreadsheet it would replace.',
    next: 'Next demo',
    openDemo: 'Open the demo',
  },
} as const;

export type Dict = {
  [K in keyof typeof en]: (typeof en)[K] extends string
    ? string
    : DeepString<(typeof en)[K]>;
};
type DeepString<T> = T extends string
  ? string
  : T extends readonly (infer U)[]
    ? readonly DeepString<U>[]
    : { readonly [K in keyof T]: DeepString<T[K]> };
