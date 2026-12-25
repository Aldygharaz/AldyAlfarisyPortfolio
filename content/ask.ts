import type { Lang } from './demos';

/**
 * Lima jawaban sebelum orang mau mulai. Isinya kebijakan Bos, 22 Des 2026:
 * harga per proyek, DP lalu pelunasan setelah mencoba, 1 sampai 3 hari untuk aplikasi kecil, hosting tahun pertama termasuk,
 * perubahan dibayar per pekerjaan. Tempat data disimpan sengaja tidak disebut: dibahas di chat.
 */
export const ASK: Record<Lang, { title: string; items: readonly (readonly [question: string, answer: string])[] }> = {
  en: {
    title: 'Before you ask',
    items: [
      ['How do you charge?', "One price per project, in writing, and it doesn't change. You pay a deposit first and the rest after you've tried the app."],
      ['How long does it take?', 'Small apps take 1 to 3 days. With bigger ones you try the first version within 3 days, and the rest follows on a written schedule.'],
      ["What happens after it's done?", "Bugs are fixed free for 30 days, and the first year of hosting is included. Later changes are priced per job, so there's no monthly fee to me."],
      ['Can you move my old data?', "Yes, from Excel or Google Sheets. If it's somewhere else, I'll check before you pay anything."],
      ['Why not a ready-made app?', "If one fits, use it. I'm for when you've tried one and still went back to your spreadsheet."],
    ],
  },
  id: {
    title: 'Sebelum Anda bertanya',
    items: [
      ['Harganya dihitung bagaimana?', 'Satu harga untuk satu proyek, tertulis dan tidak berubah. Bayar DP dulu, sisanya setelah Anda mencoba aplikasinya.'],
      ['Berapa lama jadinya?', 'Aplikasi kecil selesai dalam 1 sampai 3 hari. Yang lebih besar: versi pertamanya bisa dicoba dalam 3 hari, sisanya mengikuti jadwal tertulis.'],
      ['Setelah jadi bagaimana?', 'Error diperbaiki gratis selama 30 hari, dan hosting tahun pertama sudah termasuk. Perubahan sesudahnya dihitung per pekerjaan, jadi tidak ada biaya bulanan ke saya.'],
      ['Data lama bisa dipindahkan?', 'Bisa, dari Excel atau Google Sheets. Kalau dari tempat lain, saya cek dulu sebelum Anda membayar apa pun.'],
      ['Kenapa tidak pakai aplikasi yang sudah jadi?', 'Kalau ada yang cocok, pakai saja. Saya dibutuhkan kalau Anda sudah mencobanya dan tetap kembali ke Excel.'],
    ],
  },
};
