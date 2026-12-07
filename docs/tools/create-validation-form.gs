/**
 * OptiTask — Pembuat Google Form Lembar Validasi Kebutuhan
 * =========================================================
 * Cara pakai (≈60 detik, tanpa setup API/OAuth):
 *   1. Buka https://script.google.com  →  New project
 *   2. Hapus isi Code.gs, tempel seluruh file ini
 *   3. Klik Run (ikon ▶)  →  Google minta izin  →  Allow
 *   4. Buka menu View → Logs (Ctrl+Enter) untuk melihat 2 tautan:
 *        - tautan isi form (bagikan ke narasumber)
 *        - tautan edit form (untuk Anda)
 *   5. Form otomatis tersimpan di Google Drive Anda.
 *
 * Form sengaja tidak menampilkan nomor aturan (BR-xx) ke narasumber —
 * itu akan mengarahkan jawaban. Pemetaan aturan ada di docs/validation-sheet.md.
 */

const FORM_TITLE = 'Validasi Kebutuhan Sistem — OptiTask';
const FORM_DESC =
  'Terima kasih atas waktunya. Halaman ini berisi 22 pernyataan tentang cara kerja ' +
  'sehari-hari. Tugas Anda hanya menandai apakah pernyataan itu sesuai kenyataan: ' +
  'Benar, Salah, atau Tidak tahu.\n\n' +
  'Tidak ada jawaban yang dianggap keliru. "Tidak tahu" adalah jawaban yang sah dan ' +
  'berguna. Perkiraan waktu: 10 menit. Jawaban dipakai untuk laporan akademik dan ' +
  'nama Anda tidak akan dicantumkan.';

const OPTIONS = ['Benar', 'Salah', 'Tidak tahu'];

const SECTIONS = [
  {
    title: 'Identitas Sesi',
    help: 'Diisi oleh peneliti bila form diisi bersama narasumber.',
    identity: true,
    items: []
  },
  {
    title: 'Bagian A — Struktur Pekerjaan',
    help: 'Tentang bagaimana sebuah pekerjaan dipecah dan siapa yang mengerjakannya.',
    items: [
      'Sebuah pekerjaan biasanya terdiri dari beberapa langkah yang dicatat terpisah.',
      'Sebuah pekerjaan biasanya punya satu penanggung jawab.',
      'Sebuah pekerjaan bisa punya lebih dari satu penanggung jawab pada saat bersamaan.',
      'Langkah-langkah dikerjakan berurutan: langkah berikutnya baru dimulai setelah yang sebelumnya selesai.',
      'Langkah berikutnya boleh dimulai walaupun langkah sebelumnya masih menunggu pihak lain.',
      'Sebuah langkah tidak boleh dinyatakan selesai kalau langkah sebelumnya belum selesai.'
    ]
  },
  {
    title: 'Bagian B — Status dan Penyelesaian',
    help: 'Tentang tahapan pekerjaan dan bagaimana sebuah pekerjaan dinyatakan tuntas.',
    items: [
      'Tahapan yang dipakai: belum mulai, diinisiasi, direncanakan, menunggu, dikerjakan, ditahan, selesai, dibatalkan.',
      'Ada tahapan lain yang belum disebut pada pernyataan sebelumnya.',
      'Kalau semua langkah sudah selesai, pekerjaan induknya otomatis dianggap selesai.',
      'Pekerjaan induk harus ditutup secara formal oleh atasan, tidak otomatis.',
      'Pekerjaan yang sudah selesai boleh dibuka kembali bila ada koreksi.',
      'Pekerjaan yang dibatalkan tetap tersimpan sebagai riwayat, tidak dihapus.'
    ]
  },
  {
    title: 'Bagian C — Data yang Disimpan',
    help: 'Tentang informasi apa yang perlu dicatat untuk setiap pekerjaan.',
    items: [
      'Setiap pekerjaan wajib punya tenggat waktu.',
      'Ada pekerjaan yang tidak punya tenggat waktu.',
      'Data yang dihapus tidak boleh hilang permanen — cukup disembunyikan dari daftar.',
      'Ada pekerjaan yang berulang rutin (harian, mingguan, atau bulanan).',
      'Jenis pekerjaan perlu dibedakan (misalnya proyek, operasional, permintaan layanan).'
    ]
  },
  {
    title: 'Bagian D — Hak Akses',
    help: 'Tentang siapa boleh melihat dan mengubah apa.',
    items: [
      'Orang yang ditugaskan boleh mengubah status langkahnya sendiri.',
      'Hanya atasan atau koordinator yang boleh mengubah status pekerjaan induk.',
      'Staf biasa tidak boleh melihat pekerjaan divisi lain.'
    ]
  },
  {
    title: 'Bagian E — Yang Ingin Dilaporkan',
    help: 'Tentang informasi yang paling sering dibutuhkan atasan atau tim lain.',
    items: [
      'Yang paling sering ditanyakan: berapa yang terlambat, berapa yang selesai, siapa yang paling banyak bebannya.',
      'Perlu diketahui berapa lama rata-rata sebuah pekerjaan selesai, dari dibuat sampai selesai.'
    ]
  }
];

function createValidationForm() {
  const form = FormApp.create(FORM_TITLE);
  form.setDescription(FORM_DESC);
  form.setProgressBar(true);
  form.setCollectEmail(false);
  form.setAllowResponseEdits(false);
  form.setConfirmationMessage(
    'Terima kasih. Jawaban Anda sudah tersimpan dan akan dipakai untuk menyusun ' +
    'kebutuhan sistem, bukan untuk menilai kinerja.'
  );

  // Identitas sesi
  const id = SECTIONS[0];
  form.addSectionHeaderItem().setTitle(id.title).setHelpText(id.help);
  form.addTextItem().setTitle('Kode narasumber').setHelpText('Mis. N1, N2, N3 — bukan nama asli.').setRequired(true);
  form.addTextItem().setTitle('Jenis organisasi').setHelpText('Mis. unit kegiatan mahasiswa, UMKM, institusi pendidikan.').setRequired(false);
  form.addTextItem().setTitle('Peran Anda').setHelpText('Mis. koordinator operasional, staf teknis.').setRequired(false);
  form.addDateItem().setTitle('Tanggal sesi').setRequired(false);

  let no = 0;
  for (let s = 1; s < SECTIONS.length; s++) {
    const sec = SECTIONS[s];
    form.addPageBreakItem().setTitle(sec.title).setHelpText(sec.help);
    for (let i = 0; i < sec.items.length; i++) {
      no++;
      const q = form.addMultipleChoiceItem();
      q.setTitle(no + '. ' + sec.items[i]);
      q.setChoiceValues(OPTIONS);
      q.setRequired(true);
    }
  }

  form.addPageBreakItem()
    .setTitle('Catatan Akhir')
    .setHelpText('Bagian ini opsional, tetapi justru di sinilah biasanya muncul temuan paling berharga.');

  form.addParagraphTextItem()
    .setTitle('Ada pernyataan yang perlu dikoreksi? Jelaskan yang sebenarnya terjadi.')
    .setRequired(false);

  form.addParagraphTextItem()
    .setTitle('Hal apa yang belum ditanyakan tetapi menurut Anda penting?')
    .setRequired(false);

  Logger.log('=== FORM SELESAI DIBUAT ===');
  Logger.log('Jumlah pernyataan: ' + no);
  Logger.log('Tautan isi (bagikan ke narasumber): ' + form.getPublishedUrl());
  Logger.log('Tautan edit (untuk Anda): ' + form.getEditUrl());
  Logger.log('ID form: ' + form.getId());

  return form.getPublishedUrl();
}

/** Opsional: kirim ringkasan hasil ke email Anda setelah semua sesi selesai. */
function ringkasRespons() {
  const files = DriveApp.getFilesByName(FORM_TITLE);
  if (!files.hasNext()) {
    Logger.log('Form belum ada. Jalankan createValidationForm() dulu.');
    return;
  }
  const form = FormApp.openById(files.next().getId());
  const responses = form.getResponses();
  const tally = {};
  responses.forEach(function (r) {
    r.getItemResponses().forEach(function (ir) {
      const t = ir.getItem().getTitle();
      const v = ir.getResponse();
      if (OPTIONS.indexOf(v) === -1) return;
      tally[t] = tally[t] || { Benar: 0, Salah: 0, 'Tidak tahu': 0 };
      tally[t][v]++;
    });
  });
  Logger.log('Total respons: ' + responses.length);
  Object.keys(tally).forEach(function (t) {
    const c = tally[t];
    Logger.log(t + ' → Benar: ' + c.Benar + ', Salah: ' + c.Salah + ', Tidak tahu: ' + c['Tidak tahu']);
  });
}
