# Glossary — OptiTask

Satu istilah, satu makna. Istilah di bawah ini adalah **satu-satunya** istilah yang dipakai
di antarmuka, kode, database, dan dokumen. Jangan membuat sinonim.

## Aturan Penulisan

1. **Bentuk tunggal** di label dan judul kolom: "Penugasan", bukan "Daftar Penugasan-Penugasan".
2. **Kapitalisasi label UI**: Title Case untuk menu dan tombol ("Tambah Penugasan"),
   sentence case untuk teks penjelas.
3. **Nama tabel & kolom database**: `snake_case`, bahasa Inggris (`assignments`,
   `sequence_number`). Label UI tetap bahasa Indonesia.
4. **Nama komponen React**: PascalCase, bahasa Inggris (`AssignmentList`, `ActivityTimeline`).
5. **Larangan sinonim**: pilih satu istilah dan pakai konsisten — jangan campur
   "tugas / task / pekerjaan / penugasan" untuk konsep yang sama.
6. **Tanpa istilah internal instansi.** Glossary ini hanya memuat istilah final, bukan
   pemetaan dari sistem lain.

## Istilah Inti

| Istilah | Definisi | Tabel / kolom | Label UI |
|---|---|---|---|
| Assignment | Pekerjaan utama yang terdiri atas satu atau lebih aktivitas berurutan | `assignments` | Penugasan |
| Activity | Sub-langkah di dalam satu assignment, dijalankan oleh satu PIC | `activities` | Aktivitas |
| Sequence | Nomor urut aktivitas di dalam satu assignment, dihitung otomatis (`MAX + 1`) | `activities.sequence_number` | Langkah ke- |
| Division | Unit organisasi pemilik assignment | `divisions` | Divisi |
| PIC | *Person in Charge* — penanggung jawab **utama** satu assignment, atau satu activity | `assignments.pic_id`, `activities.pic_id` | PIC |
| Anggota | Pengguna yang ikut mengerjakan satu assignment tanpa menjadi penanggung jawab utama | `assignment_members` | Anggota |
| Assignment Type | Klasifikasi sifat pekerjaan (mis. proyek, operasional, permintaan layanan) | `assignment_types` | Jenis Penugasan |
| Recurrence | Pola pengulangan assignment (mis. harian, mingguan, bulanan, sekali jalan) | `recurrences` | Pengulangan |
| Status | Tahap progres suatu assignment atau aktivitas | `statuses` | Status |
| Assignment Code | Kode bisnis unik yang ditampilkan ke pengguna | `assignments.assignment_code` | Kode Penugasan |
| Activity Code | Kode bisnis unik untuk aktivitas | `activities.activity_code` | Kode Aktivitas |
| Soft Delete | Penonaktifan data dengan menandai `is_active = false`; baris tidak dihapus | `is_active` | Nonaktif |
| Timeline | Panel vertikal yang menampilkan aktivitas berurutan beserta status dan PIC | — | Linimasa |

## Konvensi Kode

| Elemen | Format | Contoh |
|---|---|---|
| Kode assignment | `ASG-` + 5 digit, sequence global | `ASG-00001` |
| Kode activity | `ACT-` + 5 digit, sequence global | `ACT-00001` |
| Primary key | auto-increment / `cuid()`, tidak ditampilkan ke pengguna | `42` |

Aturan teknis (dibahas detail di Gate 2):

- Kolom `assignment_code` dan `activity_code` bersifat **UNIQUE**.
- Pembuatan kode dan penomoran `sequence` dijalankan **di dalam satu transaksi database**
  (`prisma.$transaction`) agar dua pengguna yang menyimpan bersamaan tidak mendapat nomor
  yang sama.
- Nomor tidak pernah dipakai ulang, termasuk untuk data yang sudah di-soft delete.

## Daftar Status

Delapan status tetap. Urutan ini adalah urutan tampilan dan urutan tahapan.

| Kode | Nama | Arti | Warna indikator |
|---|---|---|---|
| NST | Not Started | Belum dimulai | Abu-abu `#9CA3AF` |
| INT | Initiated | Permintaan sudah diterima dan dicatat, **belum ada rencana kerja** | Biru muda `#60A5FA` |
| PLN | Planning | Sudah ada perkiraan langkah, penanggung jawab, dan tenggat | Indigo `#818CF8` |
| WTG | Waiting | Menunggu pihak lain / dokumen | Kuning `#FBBF24` |
| IPR | In Progress | Sedang dikerjakan | Biru `#2563EB` |
| HLD | On Hold | Ditahan sementara | Oranye `#F97316` |
| VRF | Waiting Verification | Seluruh langkah selesai, menunggu pengesahan atasan | Teal `#0D9488` |
| DON | Done | Selesai | Hijau `#16A34A` |
| CAN | Cancelled | Dibatalkan | Merah `#DC2626` |

Sembilan status. `VRF` ditambahkan 8 Desember 2026 atas hasil wawancara: pekerjaan tidak
tuntas hanya karena langkahnya habis — ada berita acara dan pengesahan atasan.

Transisi status yang legal, dan siapa yang boleh melakukannya, ditetapkan di Gate 1
(spesifikasi business rule) sebelum implementasi. Lihat `business-rules.md` bagian C.

> **Catatan urutan:** N1 mempertanyakan perbedaan `INT` dan `PLN`; N2 menerima keduanya.
> Urutan tetap `NST → INT → PLN`, dan pembedaannya dipertajam lewat definisi di atas
> (lihat `docs/interview/2026-12-08-notes.md` §14).

## Peran Pengguna

| Peran | Kode | Cakupan |
|---|---|---|
| Administrator | `ADMIN` | Kelola pengguna, data referensi, dan seluruh data transaksi |
| Manager | `MANAGER` | Buat/ubah assignment di divisinya, tetapkan PIC, ubah status, lihat dashboard |
| PIC | `PIC` | Lihat assignment tempat ia PIC utama atau anggota, perbarui status aktivitas yang ditugaskan kepadanya |

Matriks izin per aksi disusun di Gate 1.
