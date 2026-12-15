# Panduan Pengguna (User Manual) — OptiTask

**Versi:** 1.0 (Draf)  
**Aplikasi:** OptiTask — Sistem Manajemen Penugasan & Pelacakan Aktivitas IT

---

## 1. Pengenalan & Peran Pengguna

**OptiTask** adalah aplikasi web untuk mencatat penugasan (*Assignment*) secara berjenjang menjadi langkah-langkah aktivitas (*Activity*) berurutan, memantau progres di linimasa, dan menyajikan ringkasan KPI secara *real-time*.

Setiap akun memiliki salah satu dari **3 peran** berikut:

| Peran | Hak Akses Utama |
|---|---|
| **Admin (`ADMIN`)** | Akses penuh lintas seluruh divisi: mengelola Data Referensi & Pengguna, membuat/mengubah penugasan dan aktivitas, mengesahkan penyelesaian (`VRF → DON`), serta membuka kembali penugasan selesai (`DON → IPR`). |
| **Manager (`MANAGER`)** | Mengelola penugasan dan aktivitas pada **divisinya sendiri**, mengesahkan penyelesaian di divisinya, serta melihat penugasan divisi lain tempat ia terdaftar sebagai anggota (*mode baca*). |
| **PIC (`PIC`)** | Melihat penugasan tempat ia menjadi PIC utama atau anggota tim, serta memperbarui status aktivitas yang ditugaskan kepadanya. |

### Akun Demo Sintetis (`prisma/seed.ts`)
Kata sandi seluruh akun demo: **`password123`**

| Peran | E-mail | Divisi |
|---|---|---|
| Admin | `ayu@example.com` | IT Governance |
| Manager | `bagas@example.com` | IT Infrastructure |
| Manager | `citra@example.com` | Application Development |
| PIC | `damar@example.com` | IT Infrastructure |
| PIC | `farah@example.com` | Application Development |

---

## 2. Masuk ke Aplikasi & Navigasi Utama

### 2.1 Halaman Masuk (`/login`)
1. Buka aplikasi melalui peramban (mis. `http://localhost:3100`). Jika belum masuk, sistem otomatis mengarahkan ke `/login`.
2. Masukkan **Alamat e-mail** dan **Kata sandi**, lalu klik **Masuk ke Workspace**.
3. Jika berhasil, Anda akan diarahkan ke halaman **Dashboard**.

### 2.2 Navigasi Sidebar
Di sisi kiri layar (atau bar atas pada tampilan mobile) tersedia menu berikut:
- **Cari cepat... (`⌘K` / `Ctrl+K`)**: membuka jendela pencarian cepat untuk melompat langsung ke penugasan berdasarkan kode `ASG-xxxxx` atau judul.
- **Dashboard**: ringkasan KPI dan grafik kinerja.
- **Penugasan**: daftar penugasan, filter, form pembuatan/ubah, dan panel linimasa.
- **Data Referensi**: daftar Divisi, Jenis Penugasan, dan Pengguna.
- **Kartu Profil (kiri bawah)**: menampilkan nama, peran, divisi Anda, serta ikon **Keluar** untuk mengakhiri sesi.

*(Slot Tangkapan Layar: `01-login.png` — Halaman Masuk)*

---

## 3. Menggunakan Dashboard (`/`)

Halaman **Dashboard** menampilkan metrik sesuai cakupan peran akun Anda:

1. **Lima Kartu KPI** (dapat diklik untuk langsung membuka daftar Penugasan yang sesuai):
   - **Total Aktif**: seluruh penugasan aktif.
   - **Dikerjakan**: penugasan berstatus `IPR` (klik untuk memfilter `status=IPR`).
   - **Terlambat**: penugasan aktif yang melewati tenggat dan belum `DON`/`CAN`, disertai persentase *Overdue rate* (klik untuk memfilter penugasan terlambat).
   - **Menunggu Verifikasi**: penugasan berstatus `VRF` yang menunggu pengesahan atasan.
   - **Selesai Bulan Ini**: penugasan berstatus `DON` pada bulan berjalan, disertai rata-rata waktu siklus (*Avg cycle*).
2. **Empat Grafik Ringkasan**:
   - **Tren Penyelesaian Bulanan**: jumlah penugasan selesai (`DON`) dalam 6 bulan terakhir.
   - **Distribusi Status Penugasan**: sebaran jumlah penugasan pada 9 status.
   - **Beban Kerja per PIC**: jumlah aktivitas aktif yang masih terbuka per PIC.
   - **Terlambat per Divisi**: jumlah penugasan terlambat di tiap divisi.
3. **Filter Divisi** (khusus Admin & Manager): pilih divisi di pojok kanan atas lalu klik **Filter** untuk melihat ringkasan per divisi.

*(Slot Tangkapan Layar: `02-dashboard.png` — Halaman Dashboard KPI & Grafik)*

---

## 4. Mengelola Penugasan (`/assignments`)

### 4.1 Mencari & Menyaring Daftar
Gunakan bar filter di bagian atas daftar:
- Ketik kata kunci pada kolom **Cari kode, judul, atau catatan...**
- Pilih kombinasi dari 4 filter dropdown: **Semua divisi**, **Semua jenis penugasan**, **Semua PIC**, dan **Semua status**.
- Klik **Terapkan** untuk menjalankan filter, atau **Reset** untuk kembali ke daftar awal.

Daftar penugasan diurutkan dari yang **paling baru dibuat**, sehingga penugasan yang baru Anda tambahkan selalu muncul di baris teratas.

### 4.2 Membuat Penugasan Baru (Admin & Manager)
1. Klik tombol **`+ Penugasan baru`** di pojok kanan atas.
2. Isi kolom **Judul**, **Divisi**, **Jenis Penugasan**, **PIC utama**, **Tenggat** (minimal hari ini), serta **Catatan** (opsional).
3. Pada bagian **Anggota tim (opsional)**, pilih nama dari dropdown `+ Pilih anggota untuk ditambahkan...` — anggota terpilih tampil sebagai label pill yang dapat dihapus dengan klik `×`.
4. Klik **Simpan** (atau **Batal** untuk membatalkan). Sistem otomatis membuat kode unik berformat `ASG-xxxxx` dengan status awal `NST` (*Belum mulai*) dan langsung membuka panel detailnya.

*(Slot Tangkapan Layar: `03-daftar-dan-detail.png`, `04-modal-penugasan-baru.png`)*

### 4.3 Mengubah Metadata & Anggota Tim (Admin & Manager)
1. Pilih satu baris penugasan di tabel kiri hingga panel detail di kanan terbuka.
2. Klik **Edit Metadata** pada panel detail.
3. Ubah data yang diperlukan (termasuk tautan dokumen/berita acara) lalu klik **Simpan Metadata**.
4. Di bagian **Anggota Tim** pada modal yang sama, Anda dapat menambah anggota baru atau menghapus anggota dengan klik `×` (sistem akan meminta konfirmasi **Ya / Tidak**).

### 4.4 Mengelola Linimasa Aktivitas (`+ Langkah`)
1. Pada panel detail penugasan, klik **`+ Langkah`** (khusus Admin & Manager).
2. Isi **Rincian langkah aktivitas...** dan pilih **PIC langkah** — pilihan PIC hanya berasal dari **PIC Utama** dan **Anggota Tim** yang terdaftar pada penugasan tersebut. Klik **Tambah**.
3. Untuk memperbarui progres sebuah langkah, pilih status tujuan pada dropdown **`Pindah ke...`** di baris langkah tersebut:
   - Status **`WTG`** (*Menunggu*), **`HLD`** (*Ditahan*), dan **`CAN`** (*Dibatalkan*) **mewajibkan catatan alasan**.
   - Langkah tidak dapat diubah ke **`DON`** (*Selesai*) apabila langkah berurutan sebelumnya masih belum `DON`.
4. Ketika **seluruh aktivitas aktif** pada penugasan telah berstatus `DON`, status penugasan induk otomatis berpindah ke **`VRF`** (*Menunggu verifikasi*) yang tercatat sebagai pelaku `SYSTEM` di tab **Riwayat**.

*(Slot Tangkapan Layar: `05-linimasa-dan-riwayat.png`)*

### 4.5 Pengesahan, Perubahan Status & Penonaktifan Penugasan
- **Sahkan Penyelesaian (`VRF → DON`)**: muncul otomatis saat penugasan berstatus `VRF` (khusus Admin & Manager). Klik **Sahkan Penyelesaian**, pilih *Sahkan & Tutup (DON)* atau *Kembalikan ke In Progress (IPR)*, isi tautan berita acara (opsional) dan catatan, lalu klik **Simpan**.
- **Ubah Status**: untuk memindahkan status penugasan sebelum mencapai `VRF`.
- **Buka Kembali (`DON → IPR`)**: khusus **Admin**, untuk membuka kembali penugasan yang sudah `DON` (wajib mengisi alasan).
- **Nonaktifkan / Aktifkan Kembali**: menonaktifkan penugasan (*soft delete*) beserta seluruh aktivitasnya; dilindungi dialog konfirmasi **Ya / Tidak**.

*(Slot Tangkapan Layar: `06-modal-pengesahan.png`, `07-dialog-konfirmasi.png`)*

---

## 5. Data Referensi (`/master`)

- **Admin**: dapat melihat dan menambahkan **Divisi** baru, **Jenis Penugasan** baru, menambah **Pengguna** baru (`+ Tambah Pengguna`), serta mengaktifkan/menonaktifkan pengguna (dengan konfirmasi **Ya / Tidak**).
- **Manager**: dapat melihat daftar Divisi, Jenis Penugasan, dan Pengguna dalam mode **baca saja**.
- **PIC**: hanya dapat melihat daftar Divisi dan Jenis Penugasan (daftar pengguna disembunyikan).

*(Slot Tangkapan Layar: `08-data-referensi.png`)*

---

## 6. Referensi 9 Status Tetap

| Kode | Nama | Arti |
|---|---|---|
| `NST` | Belum mulai | Penugasan/aktivitas baru dicatat, belum dikerjakan |
| `INT` | Diinisiasi | Permintaan diterima, belum ada rencana kerja |
| `PLN` | Direncanakan | Langkah, penanggung jawab, dan tenggat sudah disusun |
| `WTG` | Menunggu | Menunggu pihak lain atau dokumen (wajib catatan) |
| `IPR` | Dikerjakan | Sedang dalam pengerjaan aktif |
| `HLD` | Ditahan | Ditunda sementara (wajib catatan) |
| `VRF` | Menunggu verifikasi | Seluruh aktivitas selesai, menunggu pengesahan atasan |
| `DON` | Selesai | Disahkan selesai |
| `CAN` | Dibatalkan | Dibatalkan (status final, wajib catatan) |
