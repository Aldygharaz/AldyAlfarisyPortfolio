// Teks beranda EN (PLAN 5.3). Jangan menambah kata sifat atau klaim.

export const en = {
  meta: {
    title: 'Aldy Alfarisy · LVL1000AI · Applied AI for real businesses',
    description:
      'I turn the messy spreadsheets your business runs on into simple web apps, with AI doing the boring parts. Seven demo systems, each built around one everyday problem.',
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
    h1: 'Spreadsheets are level 1. Systems are level 1000.',
    sub: "I'm Aldy Alfarisy. I turn the messy spreadsheets your business runs on into simple web apps, with AI doing the boring parts.",
    ctaPrimary: 'Send me your spreadsheet',
    ctaSecondary: 'Try the demos',
    mailSubject: 'My spreadsheet',
    portraitAlt: 'Silhouette of Aldy Alfarisy built from spreadsheet cells',
  },
  levelUp: {
    title: 'From sheet to system',
    lines: [
      'Five people edit the same sheet. Someone breaks a formula. Nobody knows when.',
      'I map how the work actually flows, then build the rules the sheet never had.',
      "What's left is a small app your team opens every morning, and a weekly summary written by AI.",
    ],
  },
  work: {
    title: 'Which one sounds like your week?',
    note: 'These are demos. I build yours around how your business works.',
    forWho: 'For',
    demo: 'Demo',
    screen: '{name} on a laptop',
    phone: '{name} on a phone',
    real: 'Screen taken from the demo.',
    translated: 'Screen taken from the demo, labels translated. The demo itself is in Indonesian.',
    foreign: 'Screen taken from the demo, which is in English.',
    tryDemo: 'Try it in 3 steps',
    look: 'Read how it works',
    tabs: 'Demos by problem',
    pick: 'Pick a problem',
    more: 'Four more',
    moreTitle: 'Four more problems, four more demos',
  },
  how: {
    title: 'How I work',
    steps: [
      { title: 'Send a sample', body: 'A short call, and you share the spreadsheet that hurts most.' },
      { title: 'Get a written spec', body: 'One to two pages and a clear quote before any work starts.' },
      { title: 'Watch it get built', body: 'Weekly video updates. Everything is tested before you see it.' },
      { title: 'Hand over', body: "Two rounds of changes, a short guide, and it's yours." },
    ],
  },
  about: {
    title: "Hi, I'm Aldy",
    paragraphs: [
      "I'm Aldy. I studied economics, ran a small food business, and planned what to buy from my own Excel sales sheet. Later I built dashboards for overseas clients as a freelance analyst.",
      'Now I build business software by directing AI coding agents. I write the spec, design the data and test the result. The AI types the code.',
    ],
    photoAlt: 'Silhouette of Aldy Alfarisy, a placeholder until his photo is ready',
  },
  proof: {
    title: 'What I can show you',
    items: [
      '7 demo systems',
      'Freelance analyst for overseas clients, 2023 to 2024',
      '3.4K subscribers on my YouTube channel',
    ],
    // {n} diisi dari SITE.automatedChecks. Selama null, baris ini tidak tampil.
    checks: 'Every release runs {n} automated checks',
  },
  contact: {
    h2: 'Send me the one task that eats most of your week.',
    sub: "I'll tell you honestly whether a system is worth it.",
    email: 'Email me',
    whatsapp: 'WhatsApp',
    mailSubject: 'The task that eats my week',
    whatsappText: 'Hi Aldy, here is the task that eats most of my week:',
  },
  footer: {
    tools: 'Tools I build with',
    rights: 'Built and tested by Aldy Alfarisy.',
  },
  caseStudy: {
    back: 'All demos',
    demoLabel: 'Demo system I built to show how I work.',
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
    title: 'Level not found',
    body: 'This page does not exist.',
    home: 'Back to level 1',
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
