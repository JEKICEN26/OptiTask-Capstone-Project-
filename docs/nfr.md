# Non-Functional Requirements — OptiTask

Batas kualitas sistem. Setiap NFR punya target terukur dan cara verifikasi; yang tidak
bisa diukur bukan NFR, melainkan harapan.

Rujukan: [`business-rules.md`](business-rules.md) (aturan fungsional), [`feature-matrix.md`](feature-matrix.md).

**Prioritas:** `W` = wajib (gagal = sistem tidak layak demo), `P` = penting, `O` = opsional.

**Jenis dasar:**

| Kode | Arti | Konsekuensi saat sidang |
|---|---|---|
| **A** | Standar atau praktik yang bisa dikutip (WCAG, OWASP, 12-Factor, batas respons Nielsen) | Kuat — sebutkan standarnya |
| **B** | Turunan dari skala, arsitektur, atau aturan bisnis proyek ini | Kuat **asal** hitungannya ditulis |
| **C** | Pilihan engineering tanpa rujukan eksternal | Harus diakui sebagai pilihan, bukan standar |

NFR bertanda **C** boleh dinegosiasikan; NFR bertanda **A** tidak.

## 1. Performa

| ID | Kebutuhan | Target terukur | Dasar pertimbangan | Jenis | Pri | Verifikasi |
|---|---|---|---|---|---|---|
| **NFR-01** | Waktu muat daftar assignment | p95 < 2 detik untuk 1.000 baris dengan 4 filter aktif, di mesin lokal | Batas respons Nielsen (0,1 s / 1 s / 10 s) dan target RAIL 1 s, diberi margin untuk mesin lokal tanpa cache | A | W | Chrome DevTools Network, 5 kali pengukuran |
| **NFR-02** | Jumlah query per request daftar | Jumlah query per request **konstan**: sama pada `pageSize=10` dan `pageSize=100` (bebas N+1) | Properti arsitektur, bukan ambang. Diuji dengan membandingkan jumlah query pada dua ukuran halaman — lebih kuat daripada angka "maksimum N query" yang sewenang-wenang | B | W | Log Prisma (`log: ['query']`) dihitung per request |
| **NFR-03** | Waktu muat dashboard KPI | p95 < 3 detik dengan data seed penuh | Agregasi lintas tabel wajar lebih lambat dari daftar; 3 s masih jauh di bawah batas perhatian 10 s | A | P | DevTools, 5 kali pengukuran |
| **NFR-04** | Skala data | 10.000 assignment + 50.000 activity tanpa perubahan arsitektur | Hitungan: 5 divisi × ±20 assignment/bulan × 12 bulan × 5 tahun ≈ 6.000, dibulatkan ke atas menjadi 10.000 | B | P | Seed volume besar sekali, ukur ulang NFR-01 |
| **NFR-05** | Pagination | Default 25 baris/halaman; maksimum 100; parameter `page`/`pageSize` divalidasi | 25 muat satu layar tanpa menggulir di 1080p; 100 membatasi ukuran payload dan waktu render | C | W | TC manual + inspeksi respons API |
| **NFR-06** | Waktu simpan form | p95 < 1 detik dari klik Simpan sampai respons sukses (data seed) | Batas 1 s Nielsen adalah ambang "alur pikir tidak terputus" | A | P | DevTools |

## 2. Keamanan

| ID | Kebutuhan | Target terukur | Dasar pertimbangan | Jenis | Pri | Verifikasi |
|---|---|---|---|---|---|---|
| **NFR-07** | Penyimpanan kata sandi | Argon2id (atau bcrypt cost ≥ 12); tidak pernah plaintext, tidak pernah masuk log | OWASP Password Storage Cheat Sheet: Argon2id sebagai pilihan utama, bcrypt dengan work factor ≥ 10 | A | W | Inspeksi `users.password_hash`; grep log |
| **NFR-08** | Sesi | JWT di cookie `httpOnly` + `SameSite=Lax` + `Secure` di produksi; 8 jam idle (diperpanjang lewat `POST /api/auth/refresh`), 24 jam absolut (`sessions.expires_at`); logout mencabut baris sesi (`revoked_at`) sehingga token lama langsung ditolak | **Pilihan kenyamanan, bukan rekomendasi keamanan.** 8 jam = satu shift kerja tanpa login ulang. OWASP menyarankan idle timeout jauh lebih pendek untuk data sensitif; kompromi ini disadari dan diterima karena aplikasi internal tanpa data pribadi | C | W | Inspeksi cookie; uji akses setelah logout |
| **NFR-09** | Otorisasi menyeluruh | 100% endpoint non-publik memeriksa peran; tidak ada endpoint yang hanya dilindungi UI | OWASP ASVS kategori kontrol akses: otorisasi wajib di sisi server | A | W | TC-38, TC-39, TC-40 + audit daftar route |
| **NFR-10** | Injeksi SQL | Semua akses data lewat Prisma; tidak ada `$queryRaw` dengan interpolasi string | OWASP Top 10 2021 A03 (Injection); query berparameter menghilangkan kelas kerentanan ini | A | W | Grep `$queryRaw`/`$executeRaw`; review kode |
| **NFR-11** | XSS | Tidak ada `dangerouslySetInnerHTML`; semua input pengguna di-escape oleh React | OWASP Top 10 2021 A03; escaping default React adalah kontrol utama | A | W | Grep; uji input `<script>alert(1)</script>` pada `title` |
| **NFR-12** | CSRF | Mutasi hanya lewat `POST`/`PATCH`; dilindungi `SameSite` + pemeriksaan `Origin` | OWASP CSRF Prevention Cheat Sheet | A | P | Uji request lintas-origin |
| **NFR-13** | Pembatasan percobaan login | Maksimum 10 percobaan gagal per e-mail per 15 menit; percobaan berikutnya ditolak `429 RATE_LIMITED` | OWASP Authentication Cheat Sheet mewajibkan pembatasan percobaan; batas per akun dipilih karena alamat IP dapat dipalsukan di belakang proksi | A/C | P | Skrip 11 percobaan berurutan |
| **NFR-14** | Kebocoran error | Produksi tidak menampilkan stack trace; respons error berisi kode + `request_id` | OWASP ASVS kategori penanganan error dan logging | A | W | Paksa error 500, periksa respons |
| **NFR-34** | Captcha login | Setiap login wajib menjawab captcha aritmetika yang berlaku 5 menit, sekali pakai, dan jawabannya disimpan sebagai hash (`captcha_challenges`) | OWASP Authentication Cheat Sheet menyarankan captcha sebagai lapisan tambahan saat pembatasan percobaan saja dianggap belum cukup; murah, tanpa layanan pihak ketiga | A | P | TC-46 s.d. TC-49 |
| **NFR-15** | Rahasia | Tidak ada kredensial di repo; `.env` di-`.gitignore`; `.env.example` hanya berisi nama variabel | 12-Factor App faktor III (Config) + OWASP | A | W | `git log -p` dicari kata kunci; `git ls-files` |

## 3. Audit dan Integritas

| ID | Kebutuhan | Target terukur | Dasar pertimbangan | Jenis | Pri | Verifikasi |
|---|---|---|---|---|---|---|
| **NFR-16** | Jejak perubahan status | Setiap perubahan status menulis satu baris `status_history`; tidak ada perubahan tanpa jejak | Turunan langsung BR-15: audit trail adalah kebutuhan bisnis, bukan tambahan | B | W | TC-13, TC-20 |
| **NFR-17** | Atomisitas | Operasi yang menyentuh kode/sequence/status induk berjalan dalam satu transaksi | Turunan BR-48 + sifat ACID; tanpa transaksi, kegagalan separuh jalan meninggalkan data tidak konsisten | B | W | TC-41 |
| **NFR-18** | Zona waktu | Disimpan UTC, ditampilkan `Asia/Jakarta`; tidak ada perhitungan tanggal di klien | Satu zona waktu organisasi; menyimpan UTC mencegah ambiguitas bila server berada di zona lain | B | W | Bandingkan nilai DB vs tampilan |

## 4. Kompatibilitas dan Aksesibilitas

| ID | Kebutuhan | Target terukur | Dasar pertimbangan | Jenis | Pri | Verifikasi |
|---|---|---|---|---|---|---|
| **NFR-19** | Peramban | 2 versi terakhir Chrome, Edge, Firefox; Safari 16+ | Kebijakan dukungan peramban yang lazim ("last 2 versions"), sejalan dengan baseline Tailwind | A | W | Uji manual satu putaran di akhir Sprint 3 |
| **NFR-20** | Responsif | ≥1280px: split-screen; 768–1279px: panel detail menumpuk di bawah; <768px: daftar saja, detail satu kolom | Memakai breakpoint bawaan Tailwind (`md` 768, `xl` 1280) agar tidak ada sistem breakpoint kedua | C | P | DevTools device mode pada 3 lebar |
| **NFR-21** | Kontras warna | Rasio ≥ 4.5:1 untuk teks normal, ≥ 3:1 untuk teks besar | WCAG 2.1 level AA kriteria 1.4.3 — angka persis dari standar | A | P | Pemeriksa kontras; badge status diuji |
| **NFR-22** | Status tidak hanya warna | Setiap badge status menyertakan teks/kode (bukan warna saja) | WCAG 2.1 kriteria 1.4.1 (penggunaan warna) — sekaligus aman untuk cetak hitam-putih | A | W | Inspeksi visual 8 status |
| **NFR-23** | Navigasi papan tuts | Form dan modal dapat diselesaikan tanpa mouse; fokus terlihat; `Esc` menutup modal | WCAG 2.1 kriteria 2.1.1 (Keyboard) dan 2.4.7 (Focus Visible) | A | P | Uji manual Tab/Shift+Tab |
| **NFR-24** | Label form | Setiap input punya `<label>` terhubung; pesan error terbaca pembaca layar | WCAG 2.1 kriteria 1.3.1 (Info and Relationships) dan 3.3.2 (Labels or Instructions) | A | P | Inspeksi DOM |
| **NFR-33** | Konfirmasi aksi preventif | Setiap aksi destruktif atau berisiko (nonaktifkan penugasan/aktivitas/pengguna, hapus anggota) wajib menampilkan dialog konfirmasi dengan pilihan **Ya** dan **Tidak** | WCAG 2.1 kriteria 3.3.4 (*Error Prevention*) — mencegah perubahan status/penghapusan tidak sengaja akibat salah klik | A | W | Uji klik tiap aksi destruktif |

## 5. Keterpeliharaan

| ID | Kebutuhan | Target terukur | Dasar pertimbangan | Jenis | Pri | Verifikasi |
|---|---|---|---|---|---|---|
| **NFR-25** | Ketatnya tipe | TypeScript `strict: true`; tidak ada `any` implisit; `tsc --noEmit` bersih | Pilihan engineering: menangkap kesalahan null/tipe saat kompilasi, bukan saat demo | C | W | CI |
| **NFR-26** | Lint | ESLint tanpa error; Prettier konsisten | Pilihan engineering: mengurangi diff gaya yang menyulitkan review | C | W | CI |
| **NFR-27** | Struktur | Tidak ada komponen > 300 baris; logika bisnis tidak berada di komponen UI | Pilihan engineering: 300 baris adalah batas praktis agar satu komponen terbaca satu layar | C | P | Review kode |
| **NFR-28** | Log | Log terstruktur (JSON) dengan level dan `request_id`; tidak ada data pribadi di log | 12-Factor App faktor XI (Logs): log sebagai aliran peristiwa, bukan teks bebas | B | P | Inspeksi keluaran |
| **NFR-29** | Reproduksibilitas | `docker compose up` + `npm run dev` berjalan dari clone bersih di mesin tanpa MySQL terpasang | 12-Factor App faktor X (Dev/prod parity); sekaligus menghilangkan risiko "tidak jalan di laptop penguji" | A | W | Uji di mesin bersih |

## 6. Operasional

| ID | Kebutuhan | Target terukur | Dasar pertimbangan | Jenis | Pri | Verifikasi |
|---|---|---|---|---|---|---|
| **NFR-30** | Waktu hidup ulang | Staging dapat dihidupkan ulang dari nol < 15 menit | Diambil dari konteks: harus pulih dalam satu jeda sebelum sidang, bukan dari standar | C | P | Uji sekali di Gate 4 |
| **NFR-31** | Backup | `mysqldump` berhasil dan restore teruji minimal sekali sebelum demo | Data demo tidak dapat direkonstruksi cepat bila hilang; restore yang belum pernah dicoba bukan backup | B | P | Uji restore ke database kosong |
| **NFR-32** | Data demo | Seed berisi 5 divisi, 8 pengguna, ±40 assignment, ±120 activity, termasuk beberapa overdue | 40 assignment = 5 divisi × 8 kombinasi status, sehingga setiap filter dan kartu KPI punya isi saat didemokan | B | W | Hitung dari `seed.ts` |

## 7. Di Luar Cakupan (jangan diklaim)

Ditulis agar tidak ditanyakan sebagai kekurangan:

1. Uji beban (100+ pengguna bersamaan) — sistem akademik, satu pengguna aktif
2. Uji penetrasi / audit keamanan pihak ketiga
3. Ketersediaan tinggi, replikasi, atau failover
4. Skalabilitas horizontal / container orchestration
5. Pemantauan produksi (APM, alerting)
6. Kepatuhan standar (ISO 27001, UU PDP) — di luar lingkup capstone
7. Internasionalisasi (multi-bahasa)

## 8. Rujukan

Sebutkan ini bila NFR dipertanyakan; jangan mengandalkan ingatan.

| Rujukan | Dipakai untuk |
|---|---|
| **WCAG 2.1 (W3C Recommendation)** — kriteria 1.3.1, 1.4.1, 1.4.3, 2.1.1, 2.4.7, 3.3.2 | NFR-21, NFR-22, NFR-23, NFR-24 |
| **Nielsen Norman Group — "Response Times: The 3 Big Limits"** (0,1 s / 1 s / 10 s) | NFR-01, NFR-03, NFR-06 |
| **web.dev — RAIL model** (target 1 s) | NFR-01 |
| **OWASP Password Storage Cheat Sheet** (Argon2id; bcrypt ≥ 10) | NFR-07 |
| **OWASP Authentication Cheat Sheet** (rate limiting, lockout) | NFR-13 |
| **OWASP Top 10 2021 — A03 Injection** | NFR-10, NFR-11 |
| **OWASP CSRF Prevention Cheat Sheet** | NFR-12 |
| **OWASP ASVS** — kategori kontrol akses, penanganan error & logging | NFR-09, NFR-14 |
| **The Twelve-Factor App** — III Config, X Dev/prod parity, XI Logs | NFR-15, NFR-28, NFR-29 |
| **Tailwind CSS default breakpoints** (`md` 768, `xl` 1280) | NFR-20 |

## 9. Cara Menjawab Bila Dipertanyakan

Pola tiga kalimat, dipakai untuk NFR jenis A maupun C:

> "Targetnya **[angka]**, dasarnya **[standar / hitungan / pilihan]**. Kalau ditanya kenapa bukan lebih ketat: **[kompromi yang disadari]**. Verifikasinya lewat **[cara ukur]**."

Contoh untuk NFR-08:

> "Sesi 8 jam idle, dasarnya pilihan kenyamanan satu shift kerja — bukan rekomendasi OWASP yang menyarankan jauh lebih pendek. Komprominya disadari dan diterima karena aplikasi internal tanpa data pribadi. Verifikasinya lewat inspeksi cookie dan uji akses setelah logout."

## Status

| Item | Status |
|---|---|
| NFR disusun | Selesai |
| Dasar pertimbangan per NFR | Selesai |
| Verifikasi NFR-01…NFR-06 (performa) | Belum — diukur setelah Sprint 1 |
| Verifikasi keamanan (NFR-07…NFR-15) | Belum — Sprint 3 |
| Persetujuan pembimbing | Belum |
