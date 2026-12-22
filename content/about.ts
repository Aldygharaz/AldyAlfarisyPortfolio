/** Teks About dan bukti. Beranda mengirim hanya bahasa yang sedang dibuka ke komponennya. */
export const ABOUT = {
  en: {
    about: {
      title: "Who you'll work with",
      paragraphs: [
        "In 2019 I ran a small business selling dory fish and chips. Sales, profit and losses all went into my own Excel sheet, and keeping that up was the hard part. I know what it's like when the whole business lives in one file.",
        'I studied economics and later built dashboards for overseas clients as a freelance analyst. Today I write the spec, design the data and test every screen. AI coding agents type the code, and I review and fix it before you see it.',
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
  },
  id: {
    about: {
      title: 'Siapa yang Anda ajak kerja',
      paragraphs: [
        'Tahun 2019 saya berjualan fish and chips ikan dory. Transaksi, untung, dan rugi saya catat di sheet Excel sendiri, dan justru mencatatnya itu yang paling repot. Saya tahu rasanya kalau seluruh usaha hidup di satu file.',
        'Saya kuliah ekonomi, lalu membuat dashboard untuk klien luar negeri sebagai analis freelance. Sekarang saya menulis spesifikasi, merancang data, dan menguji setiap layar. AI coding agent yang mengetik kodenya, lalu saya periksa dan perbaiki sebelum Anda lihat.',
      ],
      trustTitle: 'Yang bisa Anda pegang',
      trust: [
        { title: 'Satu orang dari awal sampai akhir.', body: 'Yang Anda ajak bicara adalah yang membangun dan merawatnya.' },
        { title: 'Semuanya milik Anda.', body: 'Kode, data, dan akunnya atas nama Anda.' },
        { title: 'Bahasa sehari-hari.', body: 'Tanpa istilah teknis. Anda melihat layar yang jalan, bukan laporan.' },
        { title: 'Berani bilang tidak.', body: 'Kalau spreadsheet yang lebih rapi sudah cukup, saya akan bilang.' },
      ],
      factsTitle: 'Cara kerja sama',
      facts: ['Berbasis di Indonesia (GMT+7)', 'Bahasa Indonesia atau Inggris', 'Ngobrol lewat WhatsApp', 'Dibalas di hari yang sama, hari kerja'],
      photoAlt: 'Aldy Alfarisy berjas gelap, mengulurkan tangan',
    },
    proof: {
      title: 'Yang bisa saya tunjukkan',
      items: [
        '3 working demo dan 7 design prototype',
        'Analis freelance untuk klien luar negeri, 2023 sampai 2024',
        '3,4 ribu subscriber di channel YouTube saya',
      ],
      checks: 'Setiap rilis menjalankan {n} pengecekan otomatis',
    },
  },
};
