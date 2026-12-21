// Teks beranda EN (PLAN 5.3). Jangan menambah kata sifat atau klaim.

export const en = {
  meta: {
    title: 'Aldy Alfarisy · LVL1000AI · Simple apps for small businesses',
    description:
      'I build small web apps for businesses that have outgrown their spreadsheets. First version in 3 days, fixed scope in writing, 30 days of free bug fixes. Three working demos and seven design prototypes to try.',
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
    h1: 'I turn your spreadsheets into simple apps your team actually uses.',
    sub: "I'm Aldy Alfarisy. I build small web apps for businesses that have outgrown their spreadsheets. Remote from Indonesia, in English.",
    promises: ['First version in 3 days', 'Fixed scope in writing', '30 days of free bug fixes'],
    figureNote: 'Three of my working demos. Try them below.',
    ctaPrimary: 'Chat on WhatsApp',
    ctaSecondary: 'Try the demos',
    whatsappText: "Hi Aldy, I'd like to talk about my spreadsheet.",
  },
  showcase: {
    title: 'Ten things you can open right now',
    note: 'Three working demos and seven design prototypes. Pick one to look around.',
  },
  levelUp: {
    title: 'From sheet to system',
    lines: [
      'Five people edit the same sheet. Someone breaks a formula. Nobody knows when.',
      'I map how the work actually flows, then build the rules the sheet never had.',
      "What's left is a small app your team opens every morning.",
    ],
  },
  work: {
    title: 'Which one sounds like your week?',
    note: 'Three working demos you can use, then seven design prototypes. I build yours around how your business works.',
    forWho: 'For',
    demo: 'Working demo',
    screen: '{name} on a laptop',
    phone: '{name} on a phone',
    real: 'Screen taken from the demo.',
    translated: 'Screen taken from the demo, labels translated. The demo itself is in Indonesian.',
    foreign: 'Screen taken from the demo, which is in English.',
    tryDemo: 'Try it in 3 steps',
    look: 'Read how it works',
    tabs: 'Demos by problem',
    pick: 'Pick a problem',
    more: 'Prototypes',
    moreTitle: 'Seven more problems, seven design prototypes',
    moreNote: 'Clickable designs, each with one part you can try. There is no working app behind them yet.',
    prototype: 'Design prototype',
    openPrototype: 'Open the prototype',
  },
  how: {
    title: 'How I work',
    steps: [
      { title: 'Free 30 minute call', body: 'You show me the spreadsheet that hurts most.' },
      { title: 'Fixed written scope', body: 'One or two pages, agreed before any work starts.' },
      { title: 'First version in 3 days', body: "You click through a working version, then I send updates every day until it's done." },
      { title: 'Tested, secured, handed over', body: 'Logins, access per person and daily backups are checked before you get it. Bugs in the first 30 days are fixed free.' },
    ],
  },
  about: {
    title: "Who you'll work with",
    paragraphs: [
      "I studied economics and ran a small food business on my own Excel sheet, then built dashboards for overseas clients as a freelance analyst. I know what it's like when the whole business lives in one file.",
      'Today I write the spec, design the data and test every screen. AI coding agents type the code, and I review and fix it before you see it.',
    ],
    trustTitle: 'What you can count on',
    trust: [
      { title: 'One person, start to finish.', body: 'The person on the call is the person who builds and supports it.' },
      { title: 'You own everything.', body: 'The code, the data and the accounts are in your name.' },
      { title: 'Plain English.', body: 'No jargon. You see working screens, not reports.' },
      { title: 'An honest no.', body: "If a better spreadsheet solves it, I'll tell you." },
    ],
    factsTitle: 'Working with me',
    facts: ['Based in Indonesia (GMT+7)', 'Works in English', 'Talk on WhatsApp', 'Same-day replies on weekdays'],
    photoAlt: 'Aldy Alfarisy in a dark suit, holding out his hand',
  },
  proof: {
    title: 'What I can show you',
    items: [
      '3 working demos and 7 design prototypes',
      'Freelance analyst for overseas clients, 2023 to 2024',
      '3.4K subscribers on my YouTube channel',
    ],
    // {n} diisi dari SITE.automatedChecks. Selama null, baris ini tidak tampil.
    checks: 'Every release runs {n} automated checks',
  },
  contact: {
    h2: 'Send me the one task that eats most of your week.',
    sub: "I'll tell you honestly whether a system is worth it.",
    privacy: 'A copy with fake data is fine. Happy to sign an NDA.',
    email: 'Or email me',
    whatsapp: 'Chat on WhatsApp',
    mailSubject: 'The task that eats my week',
    whatsappText: 'Hi Aldy, here is the task that eats most of my week:',
  },
  footer: {
    tools: 'Tools I build with',
    rights: 'Built and tested by Aldy Alfarisy.',
  },
  caseStudy: {
    back: 'All demos',
    demoLabel: 'A working demo I built to show how I work.',
    situation: 'A common situation',
    situationNote: 'A general picture, not a client story.',
    what: 'What I built',
    changes: 'What changes for the owner',
    tryIt: 'Try it in 3 steps',
    speaksId: 'The demo is in Indonesian. Here are the exact buttons to press, with what they mean.',
    speaksEn: 'The demo is in English. Here are the exact buttons to press.',
    downTitle: 'Live demo is being fixed',
    down: 'I found an error in it, so I took the link down until it works again. Ask me and I will walk you through the system.',
    builtWith: 'Built with',
    cta: 'Want this for your business?',
    ctaBody: 'Send me the spreadsheet it would replace.',
    next: 'Next demo',
    openDemo: 'Open the demo',
  },
  notFound: {
    title: 'Page not found',
    body: 'This page does not exist.',
    home: 'Back to the home page',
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
