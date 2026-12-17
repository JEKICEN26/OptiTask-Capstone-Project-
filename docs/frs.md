# Functional Requirements — OptiTask

Daftar kebutuhan fungsional ber-ID. Setiap FR dapat dilacak ke aturan bisnis di
[`business-rules.md`](business-rules.md) dan ke test case di
[`testing/test-plan.md`](testing/test-plan.md).

**Legenda prioritas (MoSCoW):** `M` = Must (tanpa ini sistem tidak layak), `S` = Should
(penting, boleh menyusul satu sprint), `C` = Could (bila waktu tersisa).

**Legenda aktor:** `A` = Admin, `M` = Manager, `P` = PIC/anggota.

Rujukan istilah: [`glossary.md`](glossary.md) · Keputusan fitur: [`feature-matrix.md`](feature-matrix.md)

## Ringkasan

| Modul | FR | Jumlah |
|---|---|---|
| M1 — Autentikasi & Kontrol Akses | FR-01 … FR-04 | 4 |
| M2 — Data Referensi | FR-05 … FR-08 | 4 |
| M3 — Penugasan | FR-09 … FR-15 | 7 |
| M4 — Aktivitas | FR-16 … FR-20 | 5 |
| M5 — Status & Pengesahan | FR-21 … FR-25 | 5 |
| M6 — Linimasa & Dokumen | FR-26 … FR-28 | 3 |
| M7 — Dashboard & Laporan | FR-29 … FR-32 | 4 |
| M8 — Pengalaman Pengguna (v1.1) | FR-33 … FR-39 | 7 |
| **Total** | | **39** |

---

## M1 — Autentikasi & Kontrol Akses

### FR-01 — Masuk ke sistem
- **Aktor:** semua · **Prioritas:** M · **Sprint:** 3 · **BR:** NFR-07, NFR-08
- **Deskripsi:** Pengguna masuk dengan e-mail dan kata sandi, lalu diarahkan ke halaman sesuai perannya.
- **Kriteria penerimaan:**
  - Kata sandi salah menghasilkan pesan umum ("e-mail atau kata sandi salah"), bukan membedakan mana yang salah.
  - Setelah 10 percobaan gagal per e-mail dalam 15 menit, percobaan berikutnya ditolak (NFR-13).
  - Formulir memuat captcha aritmetika yang wajib dijawab; captcha kedaluwarsa 5 menit dan hangus setelah satu percobaan (NFR-34).
  - Kata sandi tersimpan sebagai hash Argon2id/bcrypt; tidak pernah muncul di log.

### FR-02 — Keluar dan kedaluwarsa sesi
- **Aktor:** semua · **Prioritas:** M · **Sprint:** 3 · **BR:** NFR-08
- **Deskripsi:** Pengguna dapat keluar, dan sesi berakhir otomatis setelah tidak aktif.
- **Kriteria penerimaan:**
  - Setelah keluar, menekan tombol *back* tidak membuka halaman yang butuh sesi.
  - Sesi berakhir setelah 8 jam tidak aktif atau 24 jam sejak masuk.

### FR-03 — Penegakan hak akses di server
- **Aktor:** A · **Prioritas:** M · **Sprint:** 3 · **BR:** BR-44, BR-46, H.1
- **Deskripsi:** Setiap endpoint memeriksa peran; menyembunyikan menu di antarmuka bukan kontrol.
- **Kriteria penerimaan:**
  - Memanggil endpoint terlarang langsung dari klien HTTP menghasilkan `403`, bukan data.
  - PIC yang mencoba mengubah aktivitas orang lain mendapat `403 NOT_OWNER`.

### FR-04 — Cakupan data sesuai keanggotaan
- **Aktor:** M, P · **Prioritas:** M · **Sprint:** 3 · **BR:** BR-45, BR-54
- **Deskripsi:** Daftar yang terlihat ditentukan dari keanggotaan, bukan dari parameter di URL.
- **Kriteria penerimaan:**
  - Manager melihat seluruh penugasan divisinya **dan** penugasan divisi lain tempat ia terdaftar sebagai anggota.
  - Mengubah `?division_id=` di URL tidak memperluas hasil.
  - Manager tidak dapat **mengubah** penugasan divisi lain meski ia anggotanya.

---

## M2 — Data Referensi

### FR-05 — Kelola divisi
- **Aktor:** A · **Prioritas:** M · **Sprint:** 1 · **BR:** BR-25, BR-30
- **Deskripsi:** Menambah, mengubah, dan menonaktifkan divisi.
- **Kriteria penerimaan:**
  - Divisi nonaktif tidak muncul di dropdown pembuatan penugasan.
  - Nama divisi wajib unik di antara yang aktif.

### FR-06 — Kelola pengguna dan peran
- **Aktor:** A · **Prioritas:** M · **Sprint:** 1 · **BR:** BR-47, H.1
- **Deskripsi:** Menambah pengguna, menetapkan peran (Admin/Manager/PIC), dan menonaktifkannya.
- **Kriteria penerimaan:**
  - Satu pengguna hanya punya satu peran (BR-47).
  - Pengguna nonaktif tidak dapat masuk, dan tidak muncul di dropdown PIC/anggota.
  - Pengguna yang masih menjadi PIC penugasan aktif tidak dapat dinonaktifkan tanpa konfirmasi.

### FR-07 — Kelola jenis penugasan
- **Aktor:** A · **Prioritas:** M · **Sprint:** 1 · **BR:** BR-32
- **Deskripsi:** Master data jenis pekerjaan (proyek, operasional, permintaan layanan).
- **Kriteria penerimaan:** Jenis nonaktif tidak muncul di form baru tetapi tetap tampil di data lama.

### FR-08 — Lihat daftar status
- **Aktor:** semua · **Prioritas:** M · **Sprint:** 1 · **BR:** BR-12
- **Deskripsi:** Daftar 9 status beserta kode dan warna, hanya-baca.
- **Kriteria penerimaan:**
  - Tidak ada antarmuka untuk menambah atau mengubah status.
  - Setiap status menampilkan teks/kode, tidak hanya warna (NFR-22).

---

## M3 — Penugasan

### FR-09 — Daftar penugasan
- **Aktor:** semua · **Prioritas:** M · **Sprint:** 1 · **BR:** BR-26
- **Deskripsi:** Tabel penugasan dengan kolom kode, judul, divisi, PIC, status, tenggat, dan penanda terlambat.
- **Kriteria penerimaan:**
  - Data nonaktif tidak tampil secara default.
  - Halaman memuat 25 baris dengan paginasi; jumlah query tidak bertambah seiring ukuran halaman (NFR-02).

### FR-10 — Cari dan filter
- **Aktor:** semua · **Prioritas:** M · **Sprint:** 1 · **BR:** BR-26
- **Deskripsi:** Filter berdasarkan divisi, PIC, status, jenis, rentang tenggat, dan kata kunci.
- **Kriteria penerimaan:**
  - Filter dapat dikombinasikan; hasil tetap menghormati cakupan FR-04.
  - Kata kunci mencari pada kode, judul, dan catatan.

### FR-11 — Buat penugasan
- **Aktor:** A, M · **Prioritas:** M · **Sprint:** 1 · **BR:** BR-01, BR-02, BR-32, BR-34
- **Deskripsi:** Formulir dua kolom di dalam modal; kode dibuat otomatis setelah tersimpan.
- **Kriteria penerimaan:**
  - Kode berformat `ASG-00001`, tidak dapat diisi atau diubah pengguna.
  - Field wajib divalidasi di server; tenggat tidak boleh lebih awal dari hari ini.
  - Bila penyimpanan gagal, tidak ada baris tersimpan dan tidak ada kode terpakai (BR-48).

### FR-12 — Ubah metadata penugasan
- **Aktor:** A, M · **Prioritas:** M · **Sprint:** 1 · **BR:** BR-03, BR-33
- **Deskripsi:** Mengubah judul, divisi, jenis, tenggat, dan catatan.
- **Kriteria penerimaan:** Kode tidak berubah; tenggat lampau diizinkan saat pengubahan.

### FR-13 — Tetapkan PIC utama dan anggota
- **Aktor:** A, M · **Prioritas:** M · **Sprint:** 1 · **BR:** BR-32, BR-35, BR-36, BR-52
- **Deskripsi:** Satu penanggung jawab utama (wajib) dan nol atau lebih anggota.
- **Kriteria penerimaan:**
  - PIC utama tidak dapat didaftarkan ganda sebagai anggota.
  - Anggota yang sama tidak dapat ditambahkan dua kali.
  - Manager hanya dapat memilih PIC dari divisinya; Admin bebas.
  - Menghapus anggota tidak menghapus riwayat aktivitasnya.

### FR-14 — Nonaktifkan dan aktifkan penugasan
- **Aktor:** A, M · **Prioritas:** M · **Sprint:** 2 · **BR:** BR-25, BR-27, BR-28
- **Deskripsi:** Penghapusan bersifat lunak dan berantai ke aktivitas.
- **Kriteria penerimaan:**
  - Menonaktifkan penugasan menonaktifkan seluruh aktivitasnya dengan penanda `PARENT`.
  - Mengaktifkan kembali hanya menghidupkan aktivitas berpenanda `PARENT`; yang dinonaktifkan manual tetap nonaktif.
  - Kode dan nomor urut tidak berubah.

### FR-15 — Panel detail dua kolom
- **Aktor:** semua · **Prioritas:** S · **Sprint:** 2 · **BR:** —
- **Deskripsi:** Memilih baris di daftar menampilkan detail di panel kanan tanpa berpindah halaman.
- **Kriteria penerimaan:**
  - Detail memuat metadata, status, PIC, anggota, dan linimasa.
  - Pada lebar < 1280px panel menumpuk di bawah daftar (NFR-20).

---

## M4 — Aktivitas

### FR-16 — Tambah aktivitas
- **Aktor:** A, M · **Prioritas:** M · **Sprint:** 2 · **BR:** BR-07, BR-08, BR-09, BR-10, BR-11
- **Deskripsi:** Menambah langkah pada penugasan aktif, dengan kode dan nomor urut otomatis.
- **Kriteria penerimaan:**
  - Kode `ACT-00001`; nomor urut `MAX + 1` per penugasan, dibuat dalam satu transaksi.
  - Dua penyimpanan bersamaan tidak menghasilkan nomor kembar (BR-09).
  - Penambahan ditolak bila penugasan induk nonaktif.

### FR-17 — Ubah aktivitas
- **Aktor:** A, M, P (miliknya) · **Prioritas:** M · **Sprint:** 2 · **BR:** BR-33, BR-53
- **Deskripsi:** Mengubah rincian dan PIC aktivitas.
- **Kriteria penerimaan:** PIC hanya dapat mengubah aktivitas yang ditugaskan kepadanya; nomor urut tidak berubah.

### FR-18 — Ubah status aktivitas
- **Aktor:** A, M, P (miliknya) · **Prioritas:** M · **Sprint:** 2 · **BR:** BR-12, BR-14, BR-15
- **Deskripsi:** Memindahkan status aktivitas mengikuti state machine.
- **Kriteria penerimaan:**
  - Transisi ilegal ditolak `422 ILLEGAL_TRANSITION`.
  - Perpindahan ke `WTG`/`HLD` mewajibkan catatan alasan.
  - Setiap perubahan menulis satu baris riwayat.

### FR-19 — Penjaga langkah pendahulu
- **Aktor:** sistem · **Prioritas:** M · **Sprint:** 2 · **BR:** BR-17, BR-18
- **Deskripsi:** Mencegah langkah ditutup sebelum langkah sebelumnya tuntas.
- **Kriteria penerimaan:**
  - Menyetel `DON` saat ada pendahulu belum `DON` ditolak `422 PREDECESSOR_INCOMPLETE`.
  - Langkah berikutnya tetap boleh `IPR` walau pendahulunya `WTG`.

### FR-20 — Nonaktifkan aktivitas
- **Aktor:** A, M · **Prioritas:** M · **Sprint:** 2 · **BR:** BR-25, BR-29
- **Deskripsi:** Menyembunyikan langkah tanpa menghapus dan tanpa menomori ulang.
- **Kriteria penerimaan:** Nomor urut bekas tidak dipakai ulang; baris tetap ada di basis data.

---

## M5 — Status & Pengesahan

### FR-21 — Ubah status penugasan
- **Aktor:** A, M · **Prioritas:** M · **Sprint:** 2 · **BR:** BR-12, BR-14
- **Deskripsi:** Memindahkan status penugasan sesuai tabel transisi; PIC tidak berwenang.
- **Kriteria penerimaan:**
  - Transisi di luar tabel ditolak dengan pesan yang menyebut status asal dan tujuan.
  - `DON` hanya dapat dicapai dari `VRF` (BR-51).

### FR-22 — Sinkronisasi otomatis ke menunggu verifikasi
- **Aktor:** sistem · **Prioritas:** M · **Sprint:** 2 · **BR:** BR-19, BR-20, BR-21, BR-24
- **Deskripsi:** Ketika seluruh aktivitas aktif selesai, penugasan otomatis masuk `VRF`.
- **Kriteria penerimaan:**
  - Penugasan tanpa aktivitas aktif tidak disinkronkan (dikelola manual).
  - Satu aktivitas dibuka ulang → penugasan kembali `IPR`, baik dari `VRF` maupun `DON`.
  - Jejak perubahan ditandai `by = SYSTEM`.
  - Semua terjadi dalam satu transaksi dengan perubahan aktivitas.

### FR-23 — Pengesahan penyelesaian
- **Aktor:** A, M · **Prioritas:** M · **Sprint:** 2 · **BR:** BR-51, BR-55
- **Deskripsi:** Atasan mengesahkan penugasan `VRF` menjadi `DON`, dengan catatan dan tautan dokumen opsional.
- **Kriteria penerimaan:**
  - `verified_by` dan `verified_at` terisi otomatis.
  - Tidak ada jalur lain menuju `DON`.
  - Tautan dokumen divalidasi sebagai URL dan maksimum 500 karakter.

### FR-24 — Buka ulang penugasan selesai
- **Aktor:** A · **Prioritas:** S · **Sprint:** 2 · **BR:** BR-16, BR-21
- **Deskripsi:** Mengembalikan penugasan `DON` ke `IPR` dengan alasan wajib.
- **Kriteria penerimaan:** Hanya Admin; catatan wajib; data pengesahan dikosongkan dan dicatat di riwayat.

### FR-25 — Riwayat status
- **Aktor:** semua · **Prioritas:** S · **Sprint:** 2 · **BR:** BR-15
- **Deskripsi:** Menampilkan jejak perubahan status per penugasan dan per aktivitas.
- **Kriteria penerimaan:** Menampilkan status asal, tujuan, pelaku (atau `SYSTEM`), waktu, dan catatan.

---

## M6 — Linimasa & Dokumen

### FR-26 — Linimasa aktivitas
- **Aktor:** semua · **Prioritas:** M · **Sprint:** 2 · **BR:** BR-07
- **Deskripsi:** Panel vertikal berisi langkah berurutan dengan status, PIC, dan penanda terlambat.
- **Kriteria penerimaan:**
  - Urutan mengikuti `sequence_number`.
  - Status ditampilkan dengan teks dan warna (NFR-22).
  - Langkah yang melewati tenggat ditandai jelas.

### FR-27 — Tautan dokumen penyelesaian
- **Aktor:** A, M · **Prioritas:** S · **Sprint:** 2 · **BR:** BR-55
- **Deskripsi:** Satu kolom tautan dokumen (berita acara / dokumen revisi) pada penugasan.
- **Kriteria penerimaan:** Menerima URL; kosong diperbolehkan; tautan tampil di panel detail dan dapat dibuka di tab baru.

### FR-28 — Indikator terlambat
- **Aktor:** sistem · **Prioritas:** M · **Sprint:** 2 · **BR:** BR-39
- **Deskripsi:** Menandai penugasan yang melewati tenggat dan belum selesai.
- **Kriteria penerimaan:** Dihitung saat query, bukan kolom tersimpan; `DON` dan `CAN` tidak pernah dihitung terlambat.

---

## M7 — Dashboard & Laporan

### FR-29 — Kartu KPI
- **Aktor:** semua (sesuai cakupan FR-04) · **Prioritas:** S · **Sprint:** 3 · **BR:** BR-39, BR-41, BR-43
- **Deskripsi:** Lima kartu: total aktif, dikerjakan, terlambat, menunggu verifikasi, selesai bulan ini.
- **Kriteria penerimaan:** Angka menghormati cakupan peran; memuat < 3 detik dengan data seed penuh (NFR-03).

### FR-30 — Drill-down dari kartu
- **Aktor:** semua · **Prioritas:** C · **Sprint:** 3 · **BR:** —
- **Deskripsi:** Mengklik kartu membuka daftar penugasan dengan filter yang setara.
- **Kriteria penerimaan:** Filter yang diterapkan terlihat di antarmuka dan dapat dihapus.

### FR-31 — Tren bulanan
- **Aktor:** A, M · **Prioritas:** S · **Sprint:** 3 · **BR:** BR-42
- **Deskripsi:** Grafik jumlah penugasan selesai per bulan, dapat difilter per divisi.
- **Kriteria penerimaan:** Angka cocok dengan hitungan manual dari data yang sama (TC-36).

### FR-32 — Laporan periodik
- **Aktor:** A, M · **Prioritas:** C · **Sprint:** 3 · **BR:** —
- **Deskripsi:** Ringkasan mingguan/bulanan sebagai pengganti mesin pengulangan pekerjaan.
- **Kriteria penerimaan:** Menampilkan penugasan yang selesai, terlambat, dan masih berjalan pada rentang tanggal terpilih.

---

## M8 — Pengalaman Pengguna (v1.1, 17 Desember 2026)

Ditambahkan setelah evaluasi "fitur terasa minim". Seluruh FR di modul ini **tidak mengubah skema basis data**.

### FR-33 — Detail aktivitas
- **Aktor:** semua · **Prioritas:** S · **Sprint:** 4 · **BR:** BR-15, BR-54
- **Deskripsi:** Mengklik baris aktivitas pada linimasa membuka drawer berisi kode `ACT-xxxxx`, urutan langkah, status, PIC, divisi, catatan (`notes`), tanggal dibuat/diubah, dan riwayat status aktivitas tersebut.
- **Kriteria penerimaan:**
  - Drawer dapat ditutup dengan tombol tutup atau `Esc`; fokus kembali ke baris asal.
  - Alamat memuat `?activity=<id>` sehingga dapat dimuat ulang dan dibagikan.
  - Riwayat menampilkan `from → to`, pelaku (`USER`/`SYSTEM`), waktu (WIB), dan catatan.
  - Hanya aktivitas dalam cakupan baca pengguna (BR-54) yang dapat dibuka; di luar itu `403`/`404`.

### FR-34 — Tab cepat daftar penugasan
- **Aktor:** semua · **Prioritas:** S · **Sprint:** 4 · **BR:** BR-54
- **Deskripsi:** Empat tab di atas tabel: `Semua`, `Tugas Saya`, `Terlambat`, `Perlu Verifikasi`.
- **Kriteria penerimaan:**
  - `Tugas Saya` = penugasan di mana pengguna adalah PIC utama, anggota, atau PIC salah satu aktivitasnya.
  - `Terlambat` = belum `DON`/`CAN` dan `deadline` sebelum hari ini (WIB).
  - Pilihan tab tersimpan di query string (`?tab=mine|overdue|verify`) dan dapat digabung dengan filter lain.
  - Angka pada tab mengikuti cakupan peran pengguna.

### FR-35 — Ekspor CSV daftar penugasan
- **Aktor:** A, M · **Prioritas:** C · **Sprint:** 4 · **BR:** BR-57
- **Deskripsi:** Tombol `Ekspor CSV` mengunduh daftar penugasan sesuai filter dan cakupan baca yang sedang aktif.
- **Kriteria penerimaan:**
  - Kolom: kode, judul, divisi, jenis, PIC utama, status, tenggat, terlambat (ya/tidak).
  - Berkas UTF-8 dengan BOM; nama berkas memuat tanggal unduh.
  - Tidak memuat baris di luar cakupan baca (BR-54).

### FR-36 — Grafik status per divisi dan sebaran jenis
- **Aktor:** A, M · **Prioritas:** S · **Sprint:** 4 · **BR:** BR-54
- **Deskripsi:** Dua grafik tambahan pada dashboard: *Ringkasan Beban & Status per Divisi* (Chart 3 `kpi.md`) dan *Sebaran Jenis Penugasan* (Chart 5 `kpi.md`).
- **Kriteria penerimaan:**
  - Angka cocok dengan hitungan manual dari data yang sama.
  - Mengikuti filter divisi dan periode yang aktif.
  - PIC tidak melihat rincian lintas divisi.

### FR-37 — Filter periode dashboard
- **Aktor:** A, M · **Prioritas:** C · **Sprint:** 4 · **BR:** —
- **Deskripsi:** Pilihan periode `Semua`, `Bulan ini`, `Minggu ini` pada dashboard yang membatasi kartu KPI dan grafik.
- **Kriteria penerimaan:**
  - Periode dihitung dalam zona `Asia/Jakarta`.
  - Pilihan tersimpan di query string (`?period=week|month|all`).
  - Angka tanpa filter sama dengan angka sebelum fitur ini ada.

### FR-38 — Lonceng "Perlu tindakan"
- **Aktor:** semua · **Prioritas:** C · **Sprint:** 4 · **BR:** BR-56
- **Deskripsi:** Ikon lonceng di navigasi menampilkan jumlah item yang memerlukan tindakan pengguna sesuai perannya.
- **Kriteria penerimaan:**
  - Isi mengikuti definisi BR-56; dihitung saat permintaan tanpa tabel notifikasi.
  - Angka 0 tidak ditampilkan sebagai badge.
  - Klik membuka daftar terfilter yang setara.

### FR-39 — Halaman Panduan
- **Aktor:** semua · **Prioritas:** C · **Sprint:** 4 · **BR:** —
- **Deskripsi:** Halaman `/panduan` berisi ringkasan alur 9 status, arti tiap status, siapa yang boleh memindahkan, dan FAQ singkat.
- **Kriteria penerimaan:**
  - Dapat dibuka semua peran setelah login.
  - Isi konsisten dengan `business-rules.md` (tabel C.2) dan `glossary.md`.

---

## Matriks Keterlacakan FR → BR

| FR | Aturan bisnis terkait |
|---|---|
| FR-01, FR-02 | NFR-07, NFR-08, NFR-13 |
| FR-03 | BR-44, BR-46 |
| FR-04 | BR-45, BR-54 |
| FR-05, FR-06, FR-07, FR-08 | BR-25, BR-30, BR-47, BR-12 |
| FR-09, FR-10 | BR-26 |
| FR-11, FR-12 | BR-01, BR-02, BR-03, BR-32, BR-33, BR-34, BR-48 |
| FR-13 | BR-32, BR-35, BR-36, BR-52 |
| FR-14 | BR-25, BR-27, BR-28, BR-29 |
| FR-15 | NFR-20 |
| FR-16 | BR-07, BR-08, BR-09, BR-10, BR-11 |
| FR-17 | BR-33, BR-53 |
| FR-18 | BR-12, BR-14, BR-15 |
| FR-19 | BR-17, BR-18 |
| FR-20 | BR-25, BR-29 |
| FR-21 | BR-12, BR-14 |
| FR-22 | BR-19, BR-20, BR-21, BR-24 |
| FR-23 | BR-51, BR-55 |
| FR-24 | BR-16, BR-21 |
| FR-25 | BR-15 |
| FR-26 | BR-07, NFR-22 |
| FR-27 | BR-55 |
| FR-28 | BR-39 |
| FR-29 | BR-39, BR-41, BR-43, NFR-03 |
| FR-30 | — |
| FR-31 | BR-42 |
| FR-32 | — |
| FR-33 | BR-15, BR-54 |
| FR-34 | BR-54 |
| FR-35 | BR-57 |
| FR-36 | BR-54 |
| FR-37 | — |
| FR-38 | BR-56 |
| FR-39 | — |

## Di Luar Cakupan v1

Dinyatakan eksplisit agar tidak dihitung sebagai kekurangan:

1. Mesin pekerjaan berulang (recurrence) — lihat catatan konflik di `docs/interview/2026-12-08-notes.md` §15
2. Unggah berkas lampiran (v1 memakai tautan dokumen)
3. Komentar dan diskusi per penugasan
4. Notifikasi email dan pengingat tenggat
5. Papan Kanban dan Gantt
6. Ekspor Excel/PDF (v1.1 menyediakan ekspor CSV daftar penugasan — FR-35)
7. SSO / 2FA
8. Aplikasi mobile
9. Penyunting laporan mandiri (report builder)

## Status

| Item | Status |
|---|---|
| FR ditulis | Selesai (39 FR; FR-33…FR-39 untuk v1.1) |
| Keterlacakan ke BR | Selesai |
| Keterlacakan ke test case | Sebagian — FR tanpa TC ditandai `—` |
| Persetujuan pembimbing | **Belum** |
