# OptiTask

Sistem manajemen penugasan dan pelacakan aktivitas berbasis web untuk fungsi IT —
pencatatan *assignment* berjenjang, sub-aktivitas berurutan otomatis, dan visualisasi
timeline progres dalam satu platform terpusat.

> **Status:** Sprint 0–3 selesai (Auth JWT `jose`, Master Data, Assignment & Activity Workflow, Dashboard KPI). Lihat `docs/glossary.md`
> untuk istilah dan `docs/haki/checklist-haki.md` untuk persiapan pendaftaran hak cipta.

## Konteks Akademik

OptiTask dikembangkan sebagai karya orisinal untuk mata kuliah **Capstone Project** dan
didaftarkan sebagai **program komputer** (hak cipta) melalui Sentra KI kampus.

Nama **OptiTask** digunakan di sini sebagai *judul kerja akademik*. Proyek ini **tidak
berafiliasi dengan, tidak diturunkan dari, dan tidak didukung oleh** produk lain yang
menggunakan nama serupa. Seluruh kode, skema database, dan dokumen ditulis dari nol.

## Clean-Room Statement

This repository is an independent academic work. It contains no proprietary code, data,
or assets from any employer or client.

Prohibited in this repository, its commit history, its documentation, its screenshots, and
any AI prompt used to build it:

- employer / client names, logos, or visual identity
- tenant IDs, intranet or SharePoint URLs, internal hostnames
- real staff names, e-mails, or phone numbers
- internal code prefixes (e.g. `ICT-ASG-…`) or internal terminology
- copies of production data of any kind

All data in `prisma/seed.ts` is synthetic.

**Ringkasan (ID):** repo ini bebas dari identitas, data, dan aset instansi mana pun.
Seluruh data demo adalah data sintetis.

## Kebijakan Data

Seluruh data yang tampil di aplikasi, dokumentasi, dan tangkapan layar adalah data sintetis.

1. Data demo hanya berasal dari `prisma/seed.ts`. Tidak ada `INSERT` manual dari data instansi.
2. Nama orang bersifat fiktif dan jelas fiktif — tidak memakai nama kolega nyata.
3. Nama divisi generik: IT Infrastructure, Application Development, IT Governance,
   IT Security, Service Desk.
4. Alamat e-mail hanya memakai domain `@example.com`; tidak ada nomor telepon.
5. Lampiran atau dokumen di dalam aplikasi juga sintetis.
6. Data produksi tidak pernah disalin ke repo, termasuk hanya untuk keperluan pengujian.

## Konvensi Penamaan

| Elemen | Nilai |
|---|---|
| Nama produk | OptiTask |
| Repo / folder | `optitask` |
| Package (`package.json`) | `optitask` |
| Database MySQL | `optitask` |
| Service Docker Compose | `optitask-db`, `optitask-app` |
| Kode assignment | `ASG-00001` (5 digit, sequence global) |
| Kode activity | `ACT-00001` (5 digit, sequence global) |
| Primary key | auto-increment / `cuid()` — **terpisah** dari kode bisnis |

Kode bisnis (`ASG-…`, `ACT-…`) adalah kolom `UNIQUE` tersendiri, bukan primary key.
Alasannya: format kode bisa berubah, primary key tidak boleh ikut berubah.

## Rencana Tech Stack

| Lapisan | Teknologi |
|---|---|
| Frontend + Backend | Next.js (App Router, TypeScript, Tailwind CSS) |
| ORM | Prisma |
| Database | MySQL |
| Validasi | Zod |
| Autentikasi | JWT HS256 (`jose`) dalam cookie `httpOnly` + `bcryptjs` + RBAC (Admin, Manager, PIC) |
| Version control | Git + GitHub |

## Struktur Repo (rencana)

```
optitask/
├── docs/
│   ├── glossary.md          # istilah final, konvensi ID, daftar status
│   ├── erd.md               # ERD + kamus data (Gate 2)
│   ├── api-contract.md      # kontrak API (Gate 2)
│   ├── kpi.md               # definisi KPI + rumus (Gate 3)
│   ├── testing/             # test plan, test case, UAT (Gate 5)
│   ├── manual/              # user manual + screenshot
│   └── haki/                # berkas pendaftaran hak cipta
├── prisma/                  # schema.prisma + seed.ts (Sprint 0)
├── src/                     # aplikasi Next.js (Sprint 1+)
└── README.md
```

## Menjalankan Proyek

Prasyarat: Node.js 20+ dan MySQL 8 (lewat Docker, atau MySQL lokal seperti Laragon/XAMPP).

```bash
# 1. Dependensi
npm install

# 2. Konfigurasi
cp .env.example .env          # lalu sesuaikan DATABASE_URL bila perlu

# 3. Basis data
docker compose up -d          # atau jalankan MySQL lokal Anda
npx prisma migrate dev        # membuat tabel
npx prisma db seed            # mengisi data sintetis

# 4. Jalankan
npm run dev -- -p 3100        # port 3000 dipakai layanan lain di mesin ini
```

Buka http://localhost:3100 — halaman status akan menampilkan jumlah divisi, pengguna,
penugasan, dan aktivitas beserta sebaran status. Bila muncul pesan *"Basis data belum
tersambung"*, berarti langkah 3 belum berhasil.

**Akun contoh (semua kata sandi `password123`):**

| Peran | E-mail |
|---|---|
| Admin | `ayu@example.com` |
| Manager | `bagas@example.com`, `citra@example.com` |
| PIC | `damar@example.com`, `elang@example.com`, `farah@example.com` |

**Memakai MySQL lokal (tanpa Docker):** jalankan MySQL dari Laragon/XAMPP, buat basis data
`optitask`, lalu ubah `DATABASE_URL` di `.env` (mis. `mysql://root@127.0.0.1:3306/optitask`).
Bila port 3306 sudah terpakai, ubah pemetaan port di `docker-compose.yml`.

**Bila memakai Docker (disarankan):** Docker Desktop membutuhkan WSL 2. Bila `wsl --status`
melaporkan WSL belum terpasang, jalankan di PowerShell sebagai Administrator:

```powershell
wsl --install            # lalu restart
winget install -e --id Docker.DockerDesktop
```

Setelah Docker Desktop berjalan, `docker compose up -d` akan menyalakan MySQL di port 3306
sesuai `.env.example`. Bila port 3306 sudah dipakai MySQL lain (Laragon/XAMPP), ubah pemetaan
menjadi `"3307:3306"` di `docker-compose.yml` dan sesuaikan `DATABASE_URL`.

**Perintah lain:**

```bash
npm run build       # build produksi + typecheck
npm run typecheck   # tsc --noEmit
npm run lint        # eslint
npx prisma studio   # jelajahi data
```

## Indeks Dokumentasi

- [`docs/glossary.md`](docs/glossary.md) — istilah final, konvensi ID, daftar status
- [`docs/interview-guide.md`](docs/interview-guide.md) — 3 lapis wawancara: discovery, tertarget, validasi (Gate 1)
- [`docs/validation-sheet.md`](docs/validation-sheet.md) — 22 pernyataan awam untuk memvalidasi aturan bisnis
- [`docs/interview/2026-12-08-notes.md`](docs/interview/2026-12-08-notes.md) — notulen wawancara N1 & N2 (disanitasi)
- [`docs/feature-matrix.md`](docs/feature-matrix.md) — matriks keputusan Adopt/Adapt/Drop terhadap Jira & eazyBI
- [`docs/business-rules.md`](docs/business-rules.md) — 51 aturan bisnis (penomoran, sequence, state machine, soft delete, RBAC)
- [`docs/erd.md`](docs/erd.md) — ERD, kamus data, rencana index, titik transaksi, strategi seed
- [`docs/api-contract.md`](docs/api-contract.md) — 32 endpoint, envelope respons, kode kesalahan, aturan validasi
- [`docs/frs.md`](docs/frs.md) — 32 kebutuhan fungsional ber-ID + matriks keterlacakan ke aturan bisnis
- [`docs/nfr.md`](docs/nfr.md) — 32 non-functional requirements dengan target terukur
- [`docs/testing/test-plan.md`](docs/testing/test-plan.md) — 42 test case black-box diturunkan dari aturan bisnis
- [`docs/haki/checklist-haki.md`](docs/haki/checklist-haki.md) — berkas pendaftaran hak cipta

## Lisensi

Belum ditetapkan. Kandidat: MIT (permisif, cocok untuk karya akademik yang dipublikasikan)
atau *All rights reserved* bila ingin mempertahankan kontrol penuh sebelum pendaftaran hak
cipta selesai.
