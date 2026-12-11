// Teks beranda EN (PLAN 5.3). Jangan menambah kata sifat atau klaim.

export const en = {
  meta: {
    title: 'Aldy Alfarisy · LVL1000AI · Applied AI for real businesses',
    description:
      'I turn the messy spreadsheets your business runs on into simple web apps, with AI doing the boring parts. Seven demo systems you can try right now.',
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
  },
  hero: {
    eyebrow: 'LVL1000AI · APPLIED AI FOR REAL BUSINESSES',
    h1: 'Spreadsheets are level 1. Systems are level 1000.',
    sub: 'I turn the messy spreadsheets your business runs on into simple web apps, with AI doing the boring parts.',
    ctaPrimary: 'Send me your spreadsheet',
    ctaSecondary: 'Try the demos',
    mailSubject: 'My spreadsheet',
    portraitAlt: 'Aldy Alfarisy',
  },
  levelUp: {
    label: 'The level up',
    lines: [
      'Five people edit the same sheet. Someone breaks a formula. Nobody knows when.',
      'I map how the work actually flows, then build the rules the sheet never had.',
      "What's left is a small app your team opens every morning, and a weekly summary written by AI.",
    ],
  },
  work: {
    label: 'Level map',
    title: 'Seven systems you can try right now',
    note: 'All seven are demos I built to show how I work.',
    demoBadge: 'Demo',
    forWho: 'For',
    open: 'Read the case study',
    tryDemo: 'Try the demo',
  },
  how: {
    label: 'How I work',
    title: 'How I work',
    steps: [
      { title: 'Send a sample', body: 'A short call, and you share the spreadsheet that hurts most.' },
      { title: 'Get a written spec', body: 'One to two pages and a clear quote before any work starts.' },
      { title: 'Watch it get built', body: 'Weekly video updates. Everything is tested before you see it.' },
      { title: 'Hand over', body: "Two rounds of changes, a short guide, and it's yours." },
    ],
  },
  about: {
    label: 'About',
    title: "Hi, I'm Aldy",
    paragraphs: [
      "I'm Aldy. I studied economics, ran a small food business, and planned what to buy from my own Excel sales sheet. Later I built dashboards for overseas clients as a freelance analyst.",
      'Now I build business software by directing AI coding agents. I write the spec, design the data and test the result. The AI types the code.',
    ],
    photoAlt: 'Portrait of Aldy Alfarisy',
  },
  proof: {
    label: 'Proof',
    title: 'What I can show you',
    items: [
      '7 live demo systems',
      'Freelance analyst for overseas clients, 2023 to 2024',
      '3.4K subscribers on my YouTube channel',
    ],
    // {n} diisi dari SITE.automatedChecks. Selama null, baris ini tidak tampil.
    checks: 'Every release runs {n} automated checks',
  },
  contact: {
    label: 'Contact',
    h2: 'Send me the one task that eats most of your week.',
    sub: "I'll tell you honestly whether a system is worth it.",
    email: 'Email me',
    whatsapp: 'WhatsApp',
    mailSubject: 'The task that eats my week',
    whatsappText: 'Hi Aldy, here is the task that eats most of my week:',
  },
  footer: {
    tagline: 'Applied AI for real businesses. From messy spreadsheets to systems that work.',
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
    tryIt: 'Try it yourself',
    builtWith: 'Built with',
    cta: 'Want this for your business?',
    ctaBody: 'Send me the spreadsheet it would replace.',
    next: 'Next demo',
    openDemo: 'Open the live demo',
  },
  notFound: {
    eyebrow: 'LVL 404',
    title: 'Level not found',
    body: 'This page does not exist. The map is still here.',
    home: 'Back to level 1',
  },
  xp: 'Level progress',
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
