# Terms of Reference (TOR) — OptiTask

**Judul Proyek:** OptiTask — Sistem Manajemen Penugasan dan Pelacakan Aktivitas IT Berbasis Web  
**Kategori:** Proyek Capstone (Pengembangan Mandiri) & Program Komputer (Hak Cipta / HaKI)  
**Metodologi:** Agile Iterative (Sprint-Based) dengan Stage-Gate Quality Control (Gate 0–5)  
**Tanggal Dokumen:** 15 Desember 2026  

---

## 1. Latar Belakang

Pengelolaan penugasan di lingkungan fungsi Teknologi Informasi (TI) sering kali tersebar di berbagai catatan lepas atau lembar kerja manual, sehingga menyulitkan pemantauan progres per langkah, kejelasan penanggung jawab (*Person in Charge* / PIC), serta pelacakan keterlambatan terhadap tenggat.

Untuk menjawab kebutuhan tersebut, **OptiTask** dirancang sebagai aplikasi web terpusat dengan struktur pekerjaan dua tingkat (**Assignment → Activity**), alur status baku dengan tahap pengesahan penyelesaian (*Waiting Verification*), riwayat perubahan status otomatis, dan dashboard analitik KPI bagi pimpinan maupun pelaksana.

### Pernyataan Orisinalitas & Clean-Room
OptiTask dikembangkan secara mandiri dari nol sebagai karya akademik untuk mata kuliah **Capstone Project** dan disiapkan untuk pendaftaran Hak Cipta (program komputer) melalui Sentra KI kampus. Seluruh kode, skema basis data, desain antarmuka, dokumentasi, dan data uji (`prisma/seed.ts`) bersifat **100% sintetis** serta bebas dari identitas, aset, atau data milik instansi mana pun.

---

## 2. Tujuan Proyek

1. Menyediakan pencatatan penugasan terstruktur dengan penomoran bisnis otomatis (`ASG-00001`, `ACT-00001`) di dalam transaksi basis data agar aman dari duplikasi.
2. Menegakkan alur kerja (*workflow*) dengan 9 status tetap (`NST` s.d. `CAN`) dan aturan ketergantungan urutan langkah (*Activity*), termasuk mekanisme pengesahan atasan (`VRF → DON`).
3. Menerapkan kontrol akses berbasis peran (**RBAC**: `ADMIN`, `MANAGER`, `PIC`) dengan pembatasan visibilitas dan otorisasi di tingkat API maupun antarmuka.
4. Menyajikan Dashboard KPI *real-time* (5 kartu KPI + *drill-down* dan 4 grafik beban kerja serta tren bulanan) yang rumusnya terdokumentasi eksplisit (`docs/kpi.md`).
5. Menghasilkan perangkat lunak siap demo yang *reproducible* via Docker Compose serta dokumen lengkap untuk sidang dan pendaftaran HaKI.

---

## 3. Ruang Lingkup Pekerjaan (*Scope of Work*)

### 3.1 Modul dalam Cakupan v1

| Kode | Modul | Cakupan Fungsional Utama |
|---|---|---|
| **M1** | **Autentikasi & RBAC** | Login email & kata sandi (`bcryptjs`), sesi JWT HS256 (`jose`) dalam cookie `httpOnly`, pembatasan percobaan gagal (`429`), dan otorisasi 3 peran (`ADMIN`, `MANAGER`, `PIC`). |
| **M2** | **Data Referensi** | Pengelolaan master **Divisi**, **Jenis Penugasan**, daftar 9 status tetap (baca saja), dan manajemen **Pengguna** (khusus Admin, termasuk aktivasi/penonaktifan dengan konfirmasi preventif). |
| **M3** | **Penugasan (*Assignment*)** | Daftar paginasi dengan pencarian kata kunci & filter (divisi, jenis penugasan, PIC, status, terlambat), pembuatan kode `ASG-xxxxx` otomatis, pemilihan PIC utama & anggota tim, ubah metadata, serta *soft delete* berantai. |
| **M4** | **Aktivitas & Linimasa** | Penambahan langkah berurutan (`ACT-xxxxx`, `sequence_number` `MAX+1`), pilihan PIC terbatas pada tim penugasan, state machine 9 status, validasi langkah pendahulu, sinkronisasi otomatis induk ke `VRF` (`SYSTEM`), pengesahan (`VRF → DON`), buka kembali (`DON → IPR`), dan riwayat perubahan status (`status_history`). |
| **M5** | **Dashboard Analitik** | 5 kartu KPI (*Total Aktif*, *Dikerjakan*, *Terlambat* + *Overdue Rate*, *Menunggu Verifikasi*, *Selesai Bulan Ini* + *Average Cycle Time*) dengan *drill-down* ke daftar, serta 4 grafik (*Tren Penyelesaian Bulanan*, *Distribusi Status*, *Beban Kerja per PIC*, *Terlambat per Divisi*). |

### 3.2 Di Luar Cakupan v1 (*Out of Scope* / Roadmap v2)

Fitur berikut secara eksplisit tidak dibangun pada versi 1 untuk menjaga fokus penyelesaian dan kualitas:
1. Papan Kanban *drag-and-drop* dan diagram Gantt dengan dependensi.
2. Mesin penjadwalan pekerjaan berulang (*recurrence*) — digantikan oleh pemantauan periodik pada Dashboard.
3. Unggah berkas lampiran fisik ke server/object storage (v1 menggunakan kolom tautan `document_url`).
4. Utas komentar per penugasan dan notifikasi email/SMTP otomatis.
5. Ekspor laporan ke Excel/PDF serta penyusun laporan kustom (*drag-and-drop report builder*).
6. Integrasi SSO/SAML, 2FA, dan aplikasi *mobile native*.

---

## 4. Arsitektur Sistem & Teknologi

| Lapisan | Teknologi & Versi | Peran |
|---|---|---|
| **Frontend & API** | Next.js `16.5.1` (App Router), React `19.3.1`, TypeScript `^5` | Antarmuka server/client component dan 32 route handler REST API (`/api/*`). |
| **Styling & UI** | Tailwind CSS `4.3.3` + Sistem Desain Indigo | Tata letak *Modern SaaS Sidebar*, responsif desktop & mobile, ikon vektor SVG. |
| **ORM & Validasi** | Prisma `6.19.3` & Zod `4.6.7` | Pemodelan 7 tabel (`schema.prisma`), transaksi atomik (`$transaction`), dan validasi skema tunggal klien–server. |
| **Basis Data** | MySQL `8.0` (Docker Compose `optitask-db`) | Penyimpanan relasional 7 tabel (`divisions`, `users`, `assignment_types`, `assignments`, `activities`, `assignment_members`, `status_history`) dan 5 enum. |
| **Autentikasi** | `jose` (JWT HS256) + `bcryptjs` | Sesi *stateless* bertanda tangan dalam cookie `httpOnly` + validasi status aktif pengguna di DB. |
| **Desain & Prototipe** | FigCraft (`optitask-gate3.figcraft`) | 17 frame (11 layar + 6 overlay interaktif) dengan 102 hotspot prototipe. |
| **Kualitas & CI** | ESLint, Prettier, TypeScript strict, GitHub Actions | Pemeriksaan otomatis `lint`, `typecheck`, dan `build` pada setiap push ke `main`/`develop`. |

---

## 5. Metodologi & Kerangka Kerja (Stage-Gate + Agile Sprint)

Proyek dikerjakan secara **Agile Iterative (Sprint-Based)** oleh pengembang tunggal dengan kontrol kualitas **6 Gate Pra-Pengembangan & QA**:

| Gate | Fokus | Luaran Kunci |
|---|---|---|
| **Gate 0** | Legal & Identitas | Aturan clean-room (`README.md`), glossary istilah, konvensi kode, checklist HaKI. |
| **Gate 1** | Kebutuhan & Aturan Bisnis | Wawancara pengguna (`n=2`), matriks Adopt/Adapt/Drop (40 fitur), 32 FR, 33 NFR (termasuk `NFR-33` konfirmasi preventif), RBAC, dan 55 Business Rules. |
| **Gate 2** | Desain Data & Kontrak API | ERD Mermaid, kamus data, `prisma/schema.prisma`, kontrak 32 endpoint (`api-contract.md`), skema Zod, dan strategi seed sintetis. |
| **Gate 3** | UI/UX & Analitik | Desain Modern SaaS Sidebar Indigo (`optitask-gate3.figcraft`), spesifikasi rumus KPI & grafik (`docs/kpi.md`). |
| **Gate 4** | Infrastruktur & Tooling | Repositori GitHub, Docker Compose MySQL, `.env.example`, Prettier, `CONTRIBUTING.md`, dan CI GitHub Actions. |
| **Gate 5** | Eksekusi & QA | Rencana uji 42 test case (`test-plan.md`), 14 skenario UAT per peran (`uat.md`), panduan pengguna (`user-manual.md`), dan tangkapan layar. |

---

## 6. Roadmap Sprint & Deliverables

| Sprint | Periode | Fokus Utama | Deliverable (*Increment*) |
|---|---|---|---|
| **Sprint 0** | Minggu 1 | Inisiasi & Fondasi Teknis | Struktur proyek Next.js 16, Docker MySQL 8, `schema.prisma`, migrasi awal, `seed.ts` (40 penugasan sintetis), dan validator Zod. |
| **Sprint 1** | Minggu 2–3 | Data Referensi & Daftar Penugasan | API & UI Master Data (`/master`), daftar Penugasan (`/assignments`) dengan pencarian, filter multi-kriteria, dan pembuatan `ASG-xxxxx`. |
| **Sprint 2** | Minggu 4–5 | Aktivitas, Workflow & Linimasa | API & UI Activity (`MAX+1` sequence), state machine 9 status, validasi pendahulu, sinkronisasi otomatis `VRF`, pengesahan `DON`, soft delete berantai, dan riwayat status. |
| **Sprint 3** | Minggu 6–8 | Auth, Dashboard, QA & HaKI | Login JWT (`jose`), CRUD Pengguna, Dashboard 5 KPI + 4 grafik, dialog konfirmasi preventif, pengujian black-box & UAT, User Manual, serta pemberkasan HaKI. |

---

## 7. Kriteria Keberhasilan & Serah Terima

1. Aplikasi dapat dijalankan dari *clone* bersih menggunakan `docker compose up -d`, `npx prisma migrate dev`, `npx prisma db seed`, dan `npm run dev` tanpa error.
2. Seluruh pemeriksaan otomatis (`npm run lint`, `npm run typecheck`, `npm run build`) lulus tanpa error.
3. Seluruh hak akses peran (`ADMIN`, `MANAGER`, `PIC`) dan aturan bisnis kritis (penomoran atomik, urutan langkah, auto-sync `VRF`, konfirmasi preventif `Ya`/`Tidak`) terverifikasi sesuai skenario UAT.
4. Paket dokumentasi lengkap (`docs/tor/`, `docs/frs.md`, `docs/nfr.md`, `docs/erd.md`, `docs/api-contract.md`, `docs/kpi.md`, `docs/testing/`, `docs/manual/`, `docs/haki/`) siap diserahkan untuk evaluasi Capstone dan pendaftaran Hak Cipta.
