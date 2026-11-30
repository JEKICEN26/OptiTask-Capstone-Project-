# Non-Functional Requirements — OptiTask

Batas kualitas sistem. Setiap NFR punya target terukur dan cara verifikasi; yang tidak
bisa diukur bukan NFR, melainkan harapan.

Rujukan: [`business-rules.md`](business-rules.md) (aturan fungsional), [`feature-matrix.md`](feature-matrix.md).

**Prioritas:** `W` = wajib (gagal = sistem tidak layak demo), `P` = penting, `O` = opsional.

## 1. Performa

| ID | Kebutuhan | Target terukur | Pri | Verifikasi |
|---|---|---|---|---|
| **NFR-01** | Waktu muat daftar assignment | p95 < 2 detik untuk 1.000 baris dengan 4 filter aktif, di mesin lokal | W | Chrome DevTools Network, 5 kali pengukuran |
| **NFR-02** | Jumlah query per request daftar | ≤ 5 query SQL per endpoint daftar (tidak ada N+1) | W | Log Prisma (`log: ['query']`) dihitung per request |
| **NFR-03** | Waktu muat dashboard KPI | p95 < 3 detik dengan data seed penuh | P | DevTools, 5 kali pengukuran |
| **NFR-04** | Skala data | 10.000 assignment + 50.000 activity tanpa perubahan arsitektur | P | Seed volume besar sekali, ukur ulang NFR-01 |
| **NFR-05** | Pagination | Default 25 baris/halaman; maksimum 100; parameter `page`/`pageSize` divalidasi | W | TC manual + inspeksi respons API |
| **NFR-06** | Waktu simpan form | p95 < 1 detik dari klik Simpan sampai respons sukses (data seed) | P | DevTools |

## 2. Keamanan

| ID | Kebutuhan | Target terukur | Pri | Verifikasi |
|---|---|---|---|---|
| **NFR-07** | Penyimpanan kata sandi | Argon2id (atau bcrypt cost ≥ 12); tidak pernah plaintext, tidak pernah masuk log | W | Inspeksi `users.password_hash`; grep log |
| **NFR-08** | Sesi | JWT di cookie `httpOnly` + `SameSite=Lax` + `Secure` di produksi; kedaluwarsa 8 jam idle, 24 jam absolut; logout membatalkan sesi | W | Inspeksi cookie di DevTools; uji akses setelah logout |
| **NFR-09** | Otorisasi menyeluruh | 100% endpoint non-publik memeriksa peran; tidak ada endpoint yang hanya dilindungi UI | W | TC-38, TC-39, TC-40 + audit daftar route |
| **NFR-10** | Injeksi SQL | Semua akses data lewat Prisma; tidak ada `$queryRaw` dengan interpolasi string | W | Grep `$queryRaw`/`$executeRaw`; review kode |
| **NFR-11** | XSS | Tidak ada `dangerouslySetInnerHTML`; semua input pengguna di-escape oleh React | W | Grep; uji input `<script>alert(1)</script>` pada `title` |
| **NFR-12** | CSRF | Mutasi hanya lewat `POST`/`PATCH`; dilindungi `SameSite` + pemeriksaan `Origin` | P | Uji request lintas-origin |
| **NFR-13** | Pembatasan percobaan login | Maksimum 5 percobaan gagal per IP per menit; jeda 15 menit setelahnya | P | Skrip 6 percobaan berurutan |
| **NFR-14** | Kebocoran error | Produksi tidak menampilkan stack trace; respons error berisi kode + `request_id` | W | Paksa error 500, periksa respons |
| **NFR-15** | Rahasia | Tidak ada kredensial di repo; `.env` di-`.gitignore`; `.env.example` hanya berisi nama variabel | W | `git log -p` dicari kata kunci; `git ls-files` |

## 3. Audit dan Integritas

| ID | Kebutuhan | Target terukur | Pri | Verifikasi |
|---|---|---|---|---|
| **NFR-16** | Jejak perubahan status | Setiap perubahan status menulis satu baris `status_history`; tidak ada perubahan tanpa jejak | W | TC-13, TC-20 |
| **NFR-17** | Atomisitas | Operasi yang menyentuh kode/sequence/status induk berjalan dalam satu transaksi | W | TC-41 |
| **NFR-18** | Zona waktu | Disimpan UTC, ditampilkan `Asia/Jakarta`; tidak ada perhitungan tanggal di klien | W | Bandingkan nilai DB vs tampilan |

## 4. Kompatibilitas dan Aksesibilitas

| ID | Kebutuhan | Target terukur | Pri | Verifikasi |
|---|---|---|---|---|
| **NFR-19** | Peramban | 2 versi terakhir Chrome, Edge, Firefox; Safari 16+ | W | Uji manual satu putaran di akhir Sprint 3 |
| **NFR-20** | Responsif | ≥1280px: split-screen; 768–1279px: panel detail menumpuk di bawah; <768px: daftar saja, detail satu kolom | P | DevTools device mode pada 3 lebar |
| **NFR-21** | Kontras warna | Rasio ≥ 4.5:1 untuk teks normal, ≥ 3:1 untuk teks besar | P | Pemeriksa kontras; badge status diuji |
| **NFR-22** | Status tidak hanya warna | Setiap badge status menyertakan teks/kode (bukan warna saja) | W | Inspeksi visual 8 status |
| **NFR-23** | Navigasi papan tuts | Form dan modal dapat diselesaikan tanpa mouse; fokus terlihat; `Esc` menutup modal | P | Uji manual Tab/Shift+Tab |
| **NFR-24** | Label form | Setiap input punya `<label>` terhubung; pesan error terbaca pembaca layar | P | Inspeksi DOM |

## 5. Keterpeliharaan

| ID | Kebutuhan | Target terukur | Pri | Verifikasi |
|---|---|---|---|---|
| **NFR-25** | Ketatnya tipe | TypeScript `strict: true`; tidak ada `any` implisit; `tsc --noEmit` bersih | W | CI |
| **NFR-26** | Lint | ESLint tanpa error; Prettier konsisten | W | CI |
| **NFR-27** | Struktur | Tidak ada komponen > 300 baris; logika bisnis tidak berada di komponen UI | P | Review kode |
| **NFR-28** | Log | Log terstruktur (JSON) dengan level dan `request_id`; tidak ada data pribadi di log | P | Inspeksi keluaran |
| **NFR-29** | Reproduksibilitas | `docker compose up` + `npm run dev` berjalan dari clone bersih di mesin tanpa MySQL terpasang | W | Uji di mesin bersih |

## 6. Operasional

| ID | Kebutuhan | Target terukur | Pri | Verifikasi |
|---|---|---|---|---|
| **NFR-30** | Waktu hidup ulang | Staging dapat dihidupkan ulang dari nol < 15 menit | P | Uji sekali di Gate 4 |
| **NFR-31** | Backup | `mysqldump` berhasil dan restore teruji minimal sekali sebelum demo | P | Uji restore ke database kosong |
| **NFR-32** | Data demo | Seed berisi 5 divisi, 8 pengguna, ±40 assignment, ±120 activity, termasuk beberapa overdue | W | Hitung dari `seed.ts` |

## 7. Di Luar Cakupan (jangan diklaim)

Ditulis agar tidak ditanyakan sebagai kekurangan:

1. Uji beban (100+ pengguna bersamaan) — sistem akademik, satu pengguna aktif
2. Uji penetrasi / audit keamanan pihak ketiga
3. Ketersediaan tinggi, replikasi, atau failover
4. Skalabilitas horizontal / container orchestration
5. Pemantauan produksi (APM, alerting)
6. Kepatuhan standar (ISO 27001, UU PDP) — di luar lingkup capstone
7. Internasionalisasi (multi-bahasa)

## Status

| Item | Status |
|---|---|
| NFR disusun | Selesai |
| Verifikasi NFR-01…NFR-06 (performa) | Belum — diukur setelah Sprint 1 |
| Verifikasi keamanan (NFR-07…NFR-15) | Belum — Sprint 3 |
| Persetujuan pembimbing | Belum |
