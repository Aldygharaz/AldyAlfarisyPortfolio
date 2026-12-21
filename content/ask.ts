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
      ['How do you charge?', "One fixed price per project, agreed in writing. A deposit to start, and the rest after you've tried the app yourself."],
      ['How long does it take?', 'Small apps are ready in 1 to 3 days. Bigger ones are built in parts, and the full timeline is in your written scope.'],
      ['What happens after that?', "Bugs are fixed free for 30 days, and the first year of hosting is included. Later changes are priced per job, so there's no monthly fee to me."],
      ['Can you move my old data?', "Yes, from Excel or Google Sheets. If you use another tool, tell me which one and I'll check before you pay anything."],
      ['Why not a ready-made app?', "If one fits, use it, and I'll tell you so. I'm for when you keep going back to the spreadsheet anyway."],
    ],
  },
  id: {
    title: 'Sebelum Anda bertanya',
    items: [
      ['Bagaimana hitungan harganya?', 'Satu harga tetap per proyek, disepakati tertulis. DP di awal, sisanya setelah Anda mencoba sendiri aplikasinya.'],
      ['Berapa lama jadinya?', 'Aplikasi kecil siap dalam 1 sampai 3 hari. Yang lebih besar dikerjakan per bagian, dan jadwal lengkapnya ada di lingkup tertulis.'],
      ['Setelah selesai bagaimana?', 'Bug diperbaiki gratis selama 30 hari, dan hosting tahun pertama sudah termasuk. Perubahan sesudahnya dihitung per pekerjaan, jadi tidak ada biaya bulanan ke saya.'],
      ['Data lama saya bisa dipindahkan?', 'Bisa, dari Excel atau Google Sheets. Kalau Anda memakai alat lain, sebutkan namanya dan saya cek dulu sebelum Anda membayar apa pun.'],
      ['Kenapa tidak pakai aplikasi jadi saja?', 'Kalau ada yang cocok, pakai saja, dan saya akan bilang begitu. Saya berguna kalau Anda tetap saja kembali ke spreadsheet.'],
    ],
  },
};
