# Skenario User Acceptance Testing (UAT) — OptiTask

Dokumen uji penerimaan per peran (**Admin**, **Manager**, **PIC**).
Akun uji sintetis berasal dari `prisma/seed.ts` (kata sandi semua akun: `password123`).

Rujukan: [`test-plan.md`](test-plan.md) · [`../business-rules.md`](../business-rules.md) · [`../frs.md`](../frs.md)

---

## 1. Skenario Peran ADMIN (`ayu@example.com`)

| ID | Skenario | Langkah Uji | Hasil Diharapkan | Status |
|---|---|---|---|---|
| **UAT-A1** | Login & Dashboard Global | Masuk sebagai `ayu@example.com` → buka `/` | Tampil 5 kartu KPI & chart (4 pada Sprint 3, +2 pada v1.1) mencakup seluruh divisi; klik kartu *Terlambat* membuka `/assignments?overdue=true` | ☐ |
| **UAT-A2** | Kelola Master Data & Pengguna | Buka `/master` → tambah divisi baru → tambah pengguna baru → nonaktifkan 1 pengguna | Divisi & pengguna tersimpan; pengguna nonaktif tidak bisa login | ☐ |
| **UAT-A3** | Buat Penugasan Lintas Divisi | Buka `/assignments` → klik `Penugasan baru` → pilih divisi `IT Infrastructure` dan PIC dari divisi lain → simpan | Kode `ASG-xxxxx` terbentuk otomatis; status awal `NST` | ☐ |
| **UAT-A4** | Tambah Aktivitas & Auto-Sync `VRF` | Pilih penugasan → tambah 2 aktivitas (`ACT-xxxxx`, urut 1 & 2) → selesaikan langkah 1 lalu 2 ke `DON` | Status penugasan otomatis berubah menjadi `VRF` dengan pelaku `SYSTEM` di tab *Riwayat* | ☐ |
| **UAT-A5** | Pengesahan (`VRF → DON`) & Reopen | Pada penugasan `VRF`, klik `Sahkan Penyelesaian` + isi tautan dokumen → simpan. Lalu klik `Buka Kembali` dengan catatan | Status menjadi `DON` (`verified_by`/`verified_at` terisi); setelah *Reopen* kembali ke `IPR` | ☐ |
| **UAT-A6** | Soft Delete Berantai | Klik `Nonaktifkan` pada penugasan → cek daftar aktif → klik `Aktifkan Kembali` | Aktivitas ikut nonaktif (`PARENT`) dan kembali aktif saat penugasan diaktifkan | ☐ |

---

## 2. Skenario Peran MANAGER (`bagas@example.com` — IT Infrastructure)

| ID | Skenario | Langkah Uji | Hasil Diharapkan | Status |
|---|---|---|---|---|
| **UAT-M1** | Cakupan Baca & Dashboard Divisi | Masuk sebagai `bagas@example.com` → cek `/` dan `/assignments` | Hanya tampil penugasan divisi `IT Infrastructure` + penugasan divisi lain tempat ia terdaftar sebagai anggota (`BR-54`) | ☐ |
| **UAT-M2** | Pembatasan PIC Satu Divisi | Buat penugasan baru di `/assignments` → coba pilih PIC dari divisi lain | Ditolak server `403 PIC_OUT_OF_DIVISION` (`BR-36`) | ☐ |
| **UAT-M3** | Pengesahan Divisi Sendiri | Sahkan penugasan berstatus `VRF` di divisi `IT Infrastructure` | Berhasil berubah ke `DON` | ☐ |
| **UAT-M4** | Pembatasan Master Data & Reopen | Buka `/master` → pastikan form tambah tidak muncul; uji `POST /api/divisions` & `POST .../reopen` | Ditolak `403 FORBIDDEN` | ☐ |

---

## 3. Skenario Peran PIC (`damar@example.com` — IT Infrastructure)

| ID | Skenario | Langkah Uji | Hasil Diharapkan | Status |
|---|---|---|---|---|
| **UAT-P1** | Cakupan Baca Terbatas | Masuk sebagai `damar@example.com` → cek `/` dan `/assignments` | Hanya melihat penugasan tempat ia PIC utama atau anggota (`BR-45`) | ☐ |
| **UAT-P2** | Pembaruan Aktivitas Milik Sendiri | Buka detail penugasan → pindahkan aktivitas miliknya dari `NST → INT → PLN → IPR → DON` | Berhasil; jika langkah pendahulu belum `DON`, ditolak `422 PREDECESSOR_INCOMPLETE` (`BR-17`) | ☐ |
| **UAT-P3** | Proteksi Kepemilikan (`NOT_OWNER`) | Coba ubah status aktivitas milik PIC lain lewat API | Ditolak `403 NOT_OWNER` (`BR-46`) | ☐ |
| **UAT-P4** | Proteksi Master Data & Pengesahan | Buka `/master` → tabel pengguna tidak tampil; coba buat penugasan / sahkan `VRF → DON` | Tombol tidak tampil; panggilan API ditolak `403 FORBIDDEN` | ☐ |
