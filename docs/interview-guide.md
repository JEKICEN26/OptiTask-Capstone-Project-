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
| 4 | NFR | setelahnya |
| 5 | Freeze requirement bersama dosen | terakhir |

**Batas keras:** wawancara selesai sebelum `prisma/schema.prisma` ditulis (Gate 2).
Skema database adalah kristalisasi requirement; mengubahnya setelah jadi berarti
mengulang migrasi, seed, API, dan UI.

**Berhenti ketika:** tiga wawancara berturut-turut tidak menghasilkan informasi baru
(*saturation*). Untuk capstone solo, 2–3 narasumber sudah memadai.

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

| # | Temuan | Sumber | Mengubah FR? | Mengubah BR? | Mengubah Matrix? |
|---|---|---|---|---|---|
| 1 | _(contoh)_ Langkah boleh berjalan paralel bila menunggu pihak lain | N1 | FR-07 | BR-18 | — |
| 2 | | | | | |
| 3 | | | | | |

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
| Panduan & skrip | Selesai |
| Sesi wawancara | **Belum** (target: sebelum Gate 2) |
| Pelacakan temuan | **Belum** |
