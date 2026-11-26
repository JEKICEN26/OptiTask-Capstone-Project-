# Checklist Pendaftaran Hak Cipta (HaKI) — OptiTask

Jenis ciptaan: **Program Komputer**
Pencipta / pemegang hak: _isi nama lengkap_
Jalur pendaftaran: Sentra KI kampus → DJKI (e-HakCipta)

> Berkas dan format dapat berbeda antar kampus. Daftar di bawah adalah kerangka umum —
> **konfirmasi ke Sentra KI** dan sesuaikan sebelum diserahkan. Status di kolom terakhir
> diperbarui selama pengembangan.

## 1. Berkas yang Disiapkan

| # | Berkas | Keterangan | Status |
|---|---|---|---|
| 1 | Formulir permohonan pendaftaran ciptaan | Format dari Sentra KI / e-HakCipta | Belum |
| 2 | Surat pernyataan kepemilikan ciptaan | Biasanya bermaterai; menyatakan karya milik sendiri dan belum pernah didaftarkan | Belum |
| 3 | Fotokopi KTP pencipta | — | Belum |
| 4 | Deskripsi ciptaan (1–2 halaman) | Kerangka di bagian 2 di bawah | Belum |
| 5 | Cuplikan source code | Umumnya 10–25 halaman awal + sebagian akhir, atau arsip lengkap; **bebas identitas instansi** | Belum |
| 6 | Tangkapan layar antarmuka | 6–10 screenshot dengan data sintetis | Belum |
| 7 | Surat pengalihan hak cipta | Hanya bila karya tim / atas nama pihak lain — tidak perlu jika solo | N/A |
| 8 | Bukti pertama diumumkan | Tanggal & tempat (mis. "Yogyakarta, 2026") — sering diminta di formulir | Belum |

## 2. Kerangka Deskripsi Ciptaan

Tulis dengan istilah netral. Jangan menyebut instansi, sistem lama, atau nama orang.

1. **Judul ciptaan** — OptiTask: Sistem Manajemen Penugasan dan Pelacakan Aktivitas Berbasis Web
2. **Jenis ciptaan** — Program Komputer
3. **Tanggal dan tempat pertama kali diumumkan** — _isi_
4. **Pencipta** — _nama, kewarganegaraan, alamat_
5. **Pemegang hak cipta** — _nama_
6. **Fungsi dan tujuan** — mengelola penugasan berjenjang beserta sub-aktivitasnya,
   menstandarkan alur status, dan menyajikan progres secara real-time
7. **Bahasa pemrograman dan lingkungan sistem** — TypeScript (Next.js App Router),
   Prisma ORM, MySQL; dijalankan pada peramban modern melalui server Node.js
8. **Cara kerja singkat** — pengguna masuk sesuai peran (Admin/Manager/PIC) → membuat
   penugasan dengan kode otomatis → menambahkan aktivitas berurutan dengan nomor langkah
   otomatis → status diperbarui sepanjang tahapan → dashboard menampilkan KPI progres
9. **Ciri orisinalitas** — struktur data relasional dan aturan bisnis (penomoran otomatis,
   sequence `MAX + 1`, sinkronisasi status induk) dirancang dan ditulis sendiri

## 3. Aturan Kepatuhan Selama Pengembangan

Berlaku sejak commit pertama, bukan saat pemberkasan:

- [ ] Source code yang dilampirkan tidak memuat nama instansi, tenant ID, URL internal, atau nama orang asli
- [ ] Seluruh screenshot diambil dari data sintetis (`prisma/seed.ts`)
- [ ] Deskripsi ciptaan tidak menyebut sistem lama sebagai asal-usul
- [ ] Riwayat commit bersih (periksa sebelum repo dibagikan)
- [ ] Screenshot diambil **saat modul selesai** — jangan menunggu akhir proyek
- [ ] Klausul NDA/kepemilikan karya pada kontrak magang sudah ditinjau (lihat catatan legal)

## 4. Pertanyaan untuk Sentra KI

- [ ] Apakah pendaftaran difasilitasi dan/atau dibiayai kampus?
- [ ] Format dan panjang cuplikan source code yang diterima?
- [ ] Apakah karya solo cukup dengan satu pencipta tanpa surat pernyataan tim?
- [ ] Berapa lama prosesnya, dan bolehkah didaftarkan paralel dengan sidang?
- [ ] Apakah sertifikat bisa terbit sebelum yudisium?

## 5. Linimasa

| Tahap | Kapan | Status |
|---|---|---|
| Konfirmasi syarat & format ke Sentra KI | Gate 0 (sekarang) | Belum |
| Draf deskripsi ciptaan | Sprint 2 (saat fitur inti selesai) | Belum |
| Pengambilan screenshot final | Sepanjang Sprint 1–3, tiap modul selesai | Belum |
| Penyusunan berkas lengkap | Sprint 3 (minggu 6–7) | Belum |
| Penyerahan ke Sentra KI | Minggu 8, paralel dengan finalisasi laporan | Belum |

## 6. Catatan Legal

Klausul kepemilikan karya pada kontrak magang perlu ditinjau terpisah dari aturan
clean-room. Clean-room mengatur data dan aset; kontrak mengatur kepemilikan karya.
Bila kontrak memuat klausul luas ("seluruh karya selama masa magang menjadi milik
perusahaan"), minta izin tertulis bahwa proyek capstone berdiri sendiri, dan simpan
bukti izinnya di folder ini.

_Dokumen ini bukan nasihat hukum._
