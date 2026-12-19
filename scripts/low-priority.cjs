// Menurunkan prioritas proses ini. Di Windows, Chrome yang dijalankan sesudahnya ikut prioritas rendah,
// jadi tes dan screenshot tidak membuat PC lag saat dipakai bekerja. require('./low-priority.cjs') di baris pertama skrip.
const os = require('os');
try {
  os.setPriority(os.constants.priority.PRIORITY_BELOW_NORMAL);
} catch {
  // tanpa izin mengubah prioritas: jalan seperti biasa
}
