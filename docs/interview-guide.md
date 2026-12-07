# Panduan Wawancara Kebutuhan — OptiTask

Dokumen kerja untuk Gate 1, item "Wawancara / observasi pengguna". Tujuannya bukan
mengumpulkan daftar fitur, melainkan **menguji apakah masalah yang diasumsikan di
`feature-matrix.md` dan `business-rules.md` benar-benar ada.**

## 1. Kapan Dilakukan

| Urutan | Aktivitas | Status |
|---|---|---|
| 1 | Feature adoption matrix selesai | ✔ selesai |
| 2 | **Wawancara pengguna (dokumen ini)** | sekarang |
| 3 | FR + user story ditulis **dari** hasil wawancara | setelahnya |
| 4 | NFR | ✔ selesai (tidak bergantung wawancara) |
| 5 | Freeze requirement bersama dosen | terakhir |

**Batas keras:** wawancara selesai sebelum `prisma/schema.prisma` ditulis (Gate 2).
Skema database adalah kristalisasi requirement; mengubahnya setelah jadi berarti
mengulang migrasi, seed, API, dan UI.

**Berhenti ketika:** tiga wawancara berturut-turut tidak menghasilkan informasi baru
(*saturation*). Untuk capstone solo, 2–3 narasumber sudah memadai.

### 1.1 Tiga lapis, bukan delapan pertanyaan saja

Delapan pertanyaan lisan menutup **6 dari 15** asumsi domain. Yang lolos justru dua yang
paling mahal. Karena itu setiap sesi memakai tiga lapis:

| Lapis | Isi | Durasi | Menutup apa |
|---|---|---|---|
| **1 — Discovery** | 8 pertanyaan terbuka (§4) | 30 menit | Cerita proses: hierarki, urutan langkah, status, deadline, siapa melihat progres |
| **2 — Tertarget** | 5 pertanyaan tentang asumsi mahal (§4b) | 10 menit | Multi-PIC, sign-off vs auto-selesai, pembatalan, deadline wajib, pengulangan |
| **3 — Validasi** | 22 pernyataan awam, dijawab Benar/Salah/Tidak tahu (`validation-sheet.md`) | 10 menit | Seluruh aturan bisnis yang dapat diputuskan pengguna |

Total ±50 menit per sesi. Lapis 3 yang paling efisien: satu lembar memvalidasi 22 aturan,
sesuatu yang butuh 22 pertanyaan lisan.

### 1.2 Peta cakupan asumsi

| Asumsi | Biaya jika salah | Ditutup oleh |
|---|---|---|
| Hierarki 2 tingkat (Assignment → Activity) | 4–5 hari | Lapis 1 Q1 · Lembar #1 |
| Satu PIC per assignment | **2–3 hari** | Lapis 2 Q1 · Lembar #2, #3 |
| Status induk otomatis `DON` vs sign-off formal | 4 jam + ubah alur | Lapis 2 Q2 · Lembar #9, #10 |
| Langkah berurutan; langkah berikutnya terblokir | 4–6 jam | Lapis 1 Q1/Q4/Q8 · Lembar #4–6 |
| Langkah boleh mulai saat pendahulu menunggu | 2 jam | Lapis 1 Q4 · Lembar #5 |
| Set delapan status | 4 jam | Lapis 1 Q2 · Lembar #7, #8 |
| Boleh buka ulang setelah selesai | 4 jam | Lapis 2 Q2 · Lembar #11 |
| Pembatalan & penghapusan menyimpan riwayat | 1 hari | Lapis 2 Q3 · Lembar #12, #15 |
| Deadline wajib atau opsional | 3 jam | Lapis 2 Q4 · Lembar #13, #14 |
| Pekerjaan berulang (recurrence) | 1 hari | Lapis 2 Q5 · Lembar #16 |
| Jenis penugasan | 4 jam | Lembar #17 |
| Siapa boleh ubah status (PIC vs atasan) | 1 hari | Lapis 1 Q5 · Lembar #18–20 |
| Cakupan divisi | 1 hari | Lapis 1 Q5 · Lembar #20 |
| Pilihan KPI dashboard | 1 hari | Lapis 1 Q6 · Lembar #21, #22 |
| Definisi overdue & cycle time | 3 jam | Lembar #21, #22 |

Asumsi teknis (kode diturunkan dari primary key, unique index, transaksi database, panjang
teks) **tidak** masuk peta ini — itu keputusan engineering yang tidak dapat dan tidak perlu
divalidasi ke pengguna.

## 2. Siapa yang Diwawancarai

| Prioritas | Narasumber | Alasan |
|---|---|---|
| 1 | Staf/pengelola operasional IT di organisasi lain (BEM, UKM, UMKM, komunitas) | Nol risiko clean-room; membuktikan sistem bersifat generik |
| 2 | Rekan kerja yang pernah menangani pekerjaan bertahap | Paling dekat dengan masalah nyata — **wajib framing generik**, lihat §5 |
| 3 | Dosen pembimbing | Ini *review requirement*, bukan wawancara pengguna; catat terpisah |

Minimal **2 narasumber dari luar** tempat magang. Satu orang dari tempat magang
diperbolehkan sebagai pembanding, dengan batasan di §5.

## 3. Aturan Pelaksanaan

- **Durasi 30 menit.** Lebih dari itu, jawaban mulai jadi sopan-sopan, bukan jujur.
- **Satu narasumber per sesi.** Wawancara kelompok membuat satu orang mendominasi.
- **Minta izin mencatat di awal:** *"Boleh saya catat jawabannya untuk laporan akademik?
  Namanya akan saya samarkan."*
- **Jangan memancing jawaban.** Tanya pengalaman, bukan pendapat tentang fitur.
- **Jangan menyebut nama produk referensi** (Jira, eazyBI) sebelum sesi selesai —
  menyebutnya membuat narasumber menjawab "iya seperti Jira", bukan masalahnya sendiri.
- **Rekam hanya bila diizinkan.** Kalau tidak, catat poin-poin kunci saat itu juga;
  jangan mengandalkan ingatan.

### Jangan menanyakan ini

| Salah | Mengapa | Ganti dengan |
|---|---|---|
| "Apakah Anda butuh fitur timeline?" | Memancing; jawabannya hampir selalu "iya" | "Bagaimana Anda tahu sebuah pekerjaan sedang di tahap mana?" |
| "Apakah aplikasi seperti Jira akan membantu?" | Membandingkan dengan produk yang belum tentu dikenal | "Apa yang paling merepotkan dari cara Anda sekarang?" |
| "Berapa lama Anda butuh sistem ini?" | Bukan ranah narasumber | — |
| "Boleh saya lihat sistem Anda?" | Berisiko melanggar clean-room | "Tanpa menunjukkan data, bagaimana alurnya?" |

## 4. Skrip Pertanyaan

Tanyakan berurutan. Beri jeda; jangan buru-buru mengisi keheningan.

**Pembuka (2 menit)**
> "Terima kasih waktunya. Saya sedang menyusun sistem untuk mencatat pekerjaan yang
> punya banyak tahap. Saya ingin tahu bagaimana Anda mengerjakannya sekarang — bukan
> menawarkan solusi. Tidak ada jawaban benar atau salah."

**Inti (25 menit)**

1. Ceritakan satu pekerjaan bertahap yang terakhir Anda tangani. Dari mana sampai mana?
2. Bagaimana Anda tahu pekerjaan itu sedang di tahap mana, tanpa bertanya ke orangnya?
3. Kapan terakhir kali sebuah pekerjaan terlewat tenggat? Apa yang membuatnya terlewat?
4. Kalau satu pekerjaan terdiri dari 6 langkah dan langkah ke-3 macet, bagaimana Anda mengetahuinya sekarang?
5. Siapa yang biasanya perlu melihat progres ini — Anda sendiri, atasan, atau tim lain?
6. Informasi apa yang paling sering ditanyakan orang lain tentang pekerjaan Anda?
7. Kalau harus memilih satu hal saja yang diperbaiki dari cara Anda sekarang, apa itu?
8. Apakah ada aturan tidak tertulis tentang urutan langkah yang tidak boleh dilanggar?

**Pertanyaan lanjutan (pakai bila jawaban dangkal)**

- "Bisa beri contoh konkretnya?"
- "Lalu apa yang terjadi setelah itu?"
- "Kalau itu terjadi lagi besok, apa yang akan Anda lakukan?"
- "Siapa lagi yang terpengaruh?"
- "Seberapa sering itu terjadi — harian, mingguan, atau sesekali?"

**Penutup (3 menit)**
> "Ada hal yang saya belum tanyakan tapi menurut Anda penting?"

## 4b. Lapis 2 — Lima Pertanyaan Tertarget (10 menit)

Hanya untuk asumsi yang mahal jika salah. Ajukan setelah Lapis 1, bukan sebelum — jawaban
Lapis 1 biasanya sudah menyentuh sebagian, dan di sini kamu mengonfirmasi.

9. Satu pekerjaan biasanya dikerjakan satu orang, atau bisa beberapa orang sekaligus?
10. Kalau semua langkah sudah selesai, siapa yang menyatakan pekerjaan itu benar-benar selesai — sistem, atau harus ada yang menutupnya?
11. Kalau sebuah pekerjaan dibatalkan di tengah jalan, catatannya dihapus atau disimpan sebagai riwayat?
12. Tenggat waktu selalu ada, atau sebagian pekerjaan berjalan tanpa tenggat?
13. Ada pekerjaan yang berulang rutin (harian, mingguan, bulanan), atau semuanya sekali jalan?

**Jangan menjelaskan mengapa kamu bertanya.** Kalimat seperti "saya tanya karena kalau
begitu tabelnya beda" membuat narasumber menjawab agar sistemnya mudah dibuat, bukan agar
sesuai kenyataan.

## 4c. Lapis 3 — Lembar Validasi (10 menit)

Buka [`validation-sheet.md`](validation-sheet.md). Narasumber membaca 22 pernyataan awam
dan menandai **Benar / Salah / Tidak tahu**.

| Aturan | Detail |
|---|---|
| Bacakan apa adanya | Kalimat sudah dibuat tanpa istilah teknis; jangan diterjemahkan ulang |
| Jangan menjelaskan lebih dulu | Penjelasan awal mengarahkan jawaban |
| "Tidak tahu" itu sah | Jangan mendesak; jawaban itu menandai asumsi yang belum terverifikasi |
| Bila "Salah", tanyakan | *"Kalau begitu, yang benar bagaimana?"* lalu catat di kolom terakhir |
| Isi bersama, bukan dikirim | Lembar yang diisi sendiri biasanya kembali kosong atau semua "Benar" |

Hasilnya langsung dipakai: jawaban **Salah** → revisi baris di `business-rules.md`;
**Tidak tahu** → masuk daftar asumsi bagian J dokumen yang sama.

## 5. Batasan Clean-Room

Berlaku mutlak, termasuk di dalam catatan:

- [ ] Jangan meminta tangkapan layar, ekspor data, atau dokumen internal organisasi
- [ ] Jangan mencatat nama sistem yang sedang mereka pakai — tulis "sistem yang ada"
- [ ] Samarkan nama narasumber menjadi **N1, N2, N3** di semua dokumen dan laporan
- [ ] Jangan mencatat nama perusahaan/instansi — tulis jenis organisasinya saja
- [ ] Jangan menyimpan rekaman audio di dalam repo (simpan di luar, atau hapus setelah transkrip)

**Framing generik untuk narasumber dari tempat magang:**
> "Saya tidak perlu tahu sistem yang dipakai sekarang. Saya hanya ingin tahu
> prosesnya secara umum — kalau dijelaskan ke orang luar, seperti apa alurnya?"

## 6. Formulir Notulen (salin per sesi)

```markdown
# Notulen Wawancara — N1

- Tanggal:
- Durasi:
- Jenis organisasi: (mis. unit kegiatan mahasiswa / UMKM / institusi pendidikan)
- Peran narasumber: (mis. koordinator operasional)
- Metode: wawancara tatap muka / daring
- Izin mencatat: ya / tidak

## Ringkasan Proses Saat Ini
(3–5 kalimat, tanpa nama sistem dan tanpa nama orang)

## Temuan

| # | Temuan | Kutipan (diparafrase) | Dampak |
|---|---|---|---|
| 1 | | | |
| 2 | | | |

## Asumsi yang Terkonfirmasi
- [ ] Pekerjaan memang berjenjang (induk + sub-langkah)
- [ ] Urutan langkah penting / tidak penting
- [ ] Status induk sebaiknya otomatis / manual

## Asumsi yang Terbantah
(isi bila ada — ini bagian paling berharga)

## Pertanyaan Baru
```

## 7. Tabel Pelacakan Temuan → Perubahan Dokumen

Isi setelah semua sesi selesai. Setiap temuan **wajib** berujung pada salah satu kolom
terakhir; temuan yang tidak mengubah apa pun berarti pertanyaannya kurang tajam.

| # | Temuan | Sumber | Lapis | Mengubah FR? | Mengubah BR? | Mengubah Matrix? |
|---|---|---|---|---|---|---|
| 1 | _(contoh)_ Langkah boleh berjalan paralel bila menunggu pihak lain | N1 | 1 (Q4) | FR-07 | BR-18 | — |
| 2 | _(contoh)_ Satu pekerjaan bisa punya dua PIC | N1 | 2 (Q9) | FR-04 | BR-32, BR-35 | — |
| 3 | | | | | | |

## 8. Kalau Tidak Ada Akses Sama Sekali

Masih sah secara akademik, tetapi harus dinyatakan terbuka:

1. Tulis di TOR bagian **Asumsi & Keterbatasan**:
   *"Requirement diturunkan dari observasi proses dan benchmark produk referensi,
   tanpa wawancara pengguna eksternal karena [alasan]."*
2. Tandai item 9 di tracker sebagai **"Tidak Relevan"** dengan catatan alasan — jangan
   dibiarkan "Belum", karena gate tidak boleh lulus dengan item menggantung.
3. Cantumkan daftar asumsi eksplisit yang belum terverifikasi (3–5 butir) di
   `docs/business-rules.md` bagian J.

**Yang dilarang:** membuat notulen wawancara yang tidak pernah terjadi. Itu jenis
kecurangan yang paling mudah dibongkar saat sidang, dan merusak kredibilitas seluruh
dokumen lain yang sebenarnya jujur.

## Status

| Item | Status |
|---|---|
| Panduan & skrip (Lapis 1) | Selesai |
| Pertanyaan tertarget (Lapis 2) | Selesai |
| Lembar validasi (Lapis 3) | Selesai — lihat `validation-sheet.md` |
| Sesi wawancara | **Belum** (target: sebelum Gate 2) |
| Pelacakan temuan | **Belum** |
