# Test Plan dan Test Case — OptiTask
Rencana pengujian black-box. Setiap test case diturunkan dari aturan bisnis ber-ID, sehingga perubahan aturan langsung menunjuk test case yang harus diperbarui.
Rujukan: [`business-rules.md`](../business-rules.md) · [`nfr.md`](../nfr.md)
---
## 1. Tujuan dan Ruang Lingkup
Memverifikasi bahwa implementasi menaati 51 aturan bisnis di `business-rules.md`, khususnya aturan yang tidak terlihat saat demo normal (nomor kembar, transisi ilegal, cascade soft delete, kebocoran otorisasi).
**Diuji:** seluruh endpoint CRUD, state machine status, sinkronisasi status induk, soft delete, validasi, perhitungan turunan, dan RBAC.
**Tidak diuji di v1:** uji beban, uji penetrasi, uji lintas-peramban otomatis (dilakukan manual sekali di Sprint 3), aksesibilitas dengan pembaca layar.
---
## 2. Strategi
| Aspek | Keputusan |
|---|---|
| Metode | Black-box, manual, dijalankan lewat UI dan lewat klien HTTP langsung |
| Level | Tidak ada unit test wajib di v1; prioritas pada pengujian endpoint dan alur |
| Data | `prisma/seed.ts` (sintetis). Database di-reset sebelum putaran penuh |
| Lingkungan | Lokal, Docker Compose, MySQL 8 |
| Frekuensi | Setiap akhir sprint (regresi) + putaran penuh di Sprint 3 |
| Bukti | Tangkapan layar per test case gagal + catatan hasil di kolom Status |
---
## 3. Akun Uji
| Peran | Kebutuhan |
|---|---|
| Admin | 1 akun, akses semua divisi |
| Manager | 2 akun di divisi berbeda (untuk TC-31, TC-39) |
| PIC | 2 akun di divisi berbeda, masing-masing punya activity (untuk TC-40) |
| Nonaktif | 1 akun pengguna berstatus nonaktif (untuk TC-26, TC-30) |
---
## 4. Matriks Cakupan
Total **45 test case** mencakup **48 aturan bisnis** yang diberi penanda uji. Aturan tanpa test case (BR-06, BR-16, BR-22, BR-31, BR-34a, BR-37, BR-47, BR-50, BR-55) bersifat kebijakan atau tidak dapat diuji lewat antarmuka — diverifikasi dengan inspeksi kode.
| Modul | Jumlah TC |
|---|---|
| Validasi | 6 |
| Perhitungan | 5 |
| Soft Delete | 5 |
| Penomoran | 4 |
| RBAC | 4 |
| Sinkronisasi | 4 |
| Konkurensi | 3 |
| Sequence | 3 |
| Status | 3 |
| Activity | 2 |
| Audit | 2 |
| Master Data | 1 |
| Multi-PIC | 1 |
| Pengesahan | 1 |
| **Total** | **45** |
---
## 5. Test Case
Kolom **Status** diisi saat eksekusi: `Belum` → `Lulus` / `Gagal` / `Diblokir`.
| ID | BR | Modul | Jenis | Skenario | Prasyarat | Langkah | Hasil yang diharapkan | Status |
|---|---|---|---|---|---|---|---|---|
| **TC-01** | BR-01, BR-02 | Penomoran | Positif | Kode assignment dibuat otomatis saat simpan | Login sebagai Admin; tabel assignments kosong | 1) Buka modal Tambah Penugasan<br>2) Isi field wajib<br>3) Simpan<br>4) Buka detail | Kode tampil `ASG-00001` (5 digit); nilainya sama dengan `id` yang di-padStart; field kode tidak dapat diedit | Belum |
| **TC-02** | BR-03 | Penomoran | Negatif | Kode tidak dapat diubah lewat API | Satu assignment sudah ada | 1) `PATCH /api/assignments/{id}` dengan body `{assignment_code:"ASG-99999"}`<br>2) Cek DB | Respons 422 `FIELD_NOT_ALLOWED` (atau field diabaikan); `assignment_code` di DB tidak berubah | Belum |
| **TC-03** | BR-04 | Penomoran | Negatif | Kode duplikat ditolak | Akses langsung ke DB | 1) Paksa insert kode yang sudah dipakai<br>2) Cek jumlah baris | 409 `DUPLICATE_CODE`; transaksi rollback; tidak ada baris kedua | Belum |
| **TC-04** | BR-05 | Penomoran | Positif | Field kode hanya-baca di form | Login sebagai Admin | 1) Buka modal Tambah Penugasan<br>2) Periksa field kode<br>3) Simpan lalu periksa lagi | Sebelum simpan: field kode tidak ada atau disabled; sesudah simpan: tampil dan read-only | Belum |
| **TC-05** | BR-07 | Sequence | Positif | Nomor langkah otomatis berurutan | Assignment aktif tanpa activity | 1) Tambah 3 activity berturut-turut<br>2) Buka panel timeline | `sequence_number` = 1, 2, 3 dan tampil berurutan di timeline | Belum |
| **TC-06** | BR-08 | Sequence | Positif | Nomor tidak dipakai ulang setelah soft delete | Assignment dengan 3 activity | 1) Nonaktifkan activity nomor 2<br>2) Tambah activity baru | Activity baru mendapat nomor 4, bukan 2 | Belum |
| **TC-07** | BR-09 | Konkurensi | Negatif | Dua penyimpanan paralel tidak menghasilkan nomor kembar | Satu assignment; dua tab/dua runner | 1) Kirim 2 `POST /api/activities` untuk assignment yang sama secara bersamaan<br>2) Cek DB | Kedua baris tersimpan dengan nomor berbeda, ATAU satu mendapat 409 `SEQUENCE_CONFLICT`; tidak pernah ada nomor kembar | Belum |
| **TC-08** | BR-10 | Sequence | Positif | Activity baru selalu di akhir urutan | Assignment dengan 3 activity | 1) Tambah activity ke-4<br>2) Periksa posisi di timeline | Activity baru muncul sebagai langkah terakhir; tidak ada penyisipan di tengah | Belum |
| **TC-09** | BR-11 | Validasi | Negatif | Activity tidak dapat ditambah pada assignment nonaktif | Assignment yang sudah di-soft delete | 1) `POST /api/activities` dengan `assignment_id` tersebut | 422 `ASSIGNMENT_INACTIVE`; tidak ada baris tersimpan | Belum |
| **TC-10** | BR-12 | Status | Positif | Hanya delapan status tersedia | Login sebagai Manager | 1) Buka dropdown status pada detail assignment | Tepat 8 opsi (NST, INT, PLN, WTG, IPR, HLD, DON, CAN); tidak ada input bebas | Belum |
| **TC-11** | BR-13 | Status | Positif | Status awal adalah NST | — | 1) Buat assignment baru<br>2) Buat activity baru | Keduanya berstatus `NST` | Belum |
| **TC-12** | BR-14 | Status | Negatif | Transisi ilegal ditolak | Assignment berstatus NST | 1) `PATCH` status menjadi `DON` | 422 `ILLEGAL_TRANSITION` disertai status asal dan tujuan; status di DB tetap NST | Belum |
| **TC-13** | BR-15 | Audit | Positif | Setiap perubahan status tercatat | Assignment berstatus NST | 1) Ubah status NST→INT→PLN→IPR<br>2) Periksa tabel `status_history` | Tiga baris riwayat dengan `from`, `to`, `by`, `at` yang benar dan berurutan | Belum |
| **TC-14** | BR-17 | Activity | Negatif | Langkah tidak boleh DON sebelum pendahulu selesai | Assignment dengan 2 activity; activity 1 = IPR | 1) Ubah activity 2 menjadi DON | 422 `PREDECESSOR_INCOMPLETE`; activity 2 tetap IPR | Belum |
| **TC-15** | BR-18 | Activity | Positif | Langkah berikutnya boleh mulai saat pendahulu WTG | Activity 1 = WTG | 1) Ubah activity 2 menjadi IPR<br>2) Lalu coba ubah activity 2 menjadi DON | Langkah 1 berhasil (IPR diterima); langkah 2 ditolak karena pendahulu belum DON | Belum |
| **TC-16** | BR-19 | Sinkronisasi | Positif | Assignment tanpa activity dikelola manual | Assignment baru tanpa activity | 1) Ubah status assignment menjadi IPR | Status berubah menjadi IPR dan tidak ditimpa otomatis oleh sistem | Belum |
| **TC-17** | BR-20 | Sinkronisasi | Positif | Assignment otomatis masuk `VRF` saat semua activity `DON` | Assignment dengan 2 activity, keduanya IPR | 1) Selesaikan activity 1<br>2) Selesaikan activity 2 | Setelah langkah 1 assignment tetap IPR; setelah langkah 2 assignment otomatis `VRF` — **bukan** `DON` | Belum |
| **TC-18** | BR-21 | Sinkronisasi | Positif | Assignment kembali IPR saat activity dibuka ulang | Assignment `DON` dengan 2 activity `DON` | 1) Login Admin<br>2) Ubah satu activity `DON`→`IPR` dengan catatan alasan | Assignment otomatis kembali ke `IPR`; `verified_by`/`verified_at` dikosongkan dan perubahannya tercatat di `status_history` | Belum |
| **TC-19** | BR-23 | Sinkronisasi | Positif | Semua activity CAN tidak membatalkan assignment otomatis | Assignment IPR dengan 2 activity | 1) Batalkan kedua activity | Status assignment tetap seperti sebelumnya; tidak otomatis menjadi CAN | Belum |
| **TC-20** | BR-24 | Audit | Positif | Perubahan otomatis ditandai SYSTEM | Assignment dengan 1 activity IPR | 1) Selesaikan activity sehingga assignment otomatis DON<br>2) Periksa `status_history` | Baris riwayat assignment memiliki `by = SYSTEM`, berbeda dari tindakan pengguna | Belum |
| **TC-21** | BR-25 | Soft Delete | Positif | Hapus berarti menonaktifkan, bukan menghapus | Satu assignment | 1) Klik Hapus<br>2) Periksa tabel `assignments` | Baris masih ada; `is_active = 0`; tidak ada baris yang hilang dari DB | Belum |
| **TC-22** | BR-26 | Soft Delete | Positif | Daftar menyembunyikan data nonaktif secara default | Satu assignment sudah nonaktif | 1) Buka daftar sebagai Manager<br>2) Buka sebagai Admin dengan filter Nonaktif | Manager tidak melihat data nonaktif; Admin melihatnya hanya saat filter Nonaktif dipilih | Belum |
| **TC-23** | BR-27 | Soft Delete | Positif | Nonaktifkan induk menonaktifkan anak | Assignment dengan 3 activity aktif | 1) Nonaktifkan assignment<br>2) Periksa ketiga activity | Ketiganya `is_active = 0` dengan `inactive_reason = 'PARENT'` | Belum |
| **TC-24** | BR-28 | Soft Delete | Positif | Reaktivasi induk tidak menghidupkan anak yang dihapus manual | Assignment dengan 2 activity; activity 2 dinonaktifkan manual; assignment lalu dinonaktifkan | 1) Aktifkan kembali assignment<br>2) Periksa kedua activity | Activity 1 aktif kembali; activity 2 (`MANUAL`) tetap nonaktif | Belum |
| **TC-25** | BR-29 | Soft Delete | Positif | Kode dan nomor tidak dilepas setelah reaktivasi | Activity nomor 2 pernah dinonaktifkan | 1) Aktifkan kembali activity tersebut | `activity_code` dan `sequence_number` tetap sama seperti sebelumnya | Belum |
| **TC-26** | BR-30 | Master Data | Positif | Entitas nonaktif tidak muncul di dropdown | Satu pengguna sudah nonaktif | 1) Buka modal Tambah Penugasan<br>2) Buka dropdown PIC | Pengguna nonaktif tidak muncul; hanya pengguna aktif | Belum |
| **TC-27** | BR-32 | Validasi | Negatif | Field wajib kosong ditolak | — | 1) Submit form tanpa `title` dan `division` | 422 dengan daftar field yang kurang; tidak ada baris tersimpan | Belum |
| **TC-28** | BR-33 | Validasi | Negatif | Batas panjang teks ditegakkan | — | 1) Isi `title` 4 karakter lalu simpan<br>2) Ulangi dengan 151 karakter<br>3) Ulangi dengan 5 dan 150 | Percobaan 1 dan 2 ditolak 422; percobaan 3 diterima | Belum |
| **TC-29** | BR-34 | Validasi | Negatif | Deadline lampau ditolak saat membuat, diizinkan saat mengubah | — | 1) Buat assignment dengan deadline kemarin<br>2) Ubah assignment yang ada menjadi deadline kemarin | Pembuatan ditolak 422; pengubahan diterima | Belum |
| **TC-30** | BR-35 | Validasi | Negatif | PIC harus pengguna aktif | Satu pengguna nonaktif | 1) `POST /api/assignments` dengan `pic_id` pengguna nonaktif | 422 `PIC_INACTIVE` | Belum |
| **TC-31** | BR-36 | RBAC | Negatif | Manager tidak dapat menetapkan PIC dari divisi lain | Manager divisi A; PIC di divisi B | 1) Buat assignment untuk divisinya dengan `pic_id` dari divisi B | 403 `PIC_OUT_OF_DIVISION`; assignment tidak tersimpan | Belum |
| **TC-32** | BR-38 | Validasi | Positif | Validasi server berjalan tanpa UI | Token sesi valid | 1) Kirim `POST` langsung ke API dengan body tidak valid (melewati form) | 422 dari server; validasi tidak hanya di klien | Belum |
| **TC-33** | BR-39 | Perhitungan | Positif | Overdue dihitung dari deadline dan status | Assignment A deadline kemarin status IPR; assignment B deadline kemarin status DON | 1) Buka daftar<br>2) Buka dashboard | A ditandai overdue di daftar dan dihitung di KPI; B tidak dihitung | Belum |
| **TC-34** | BR-40 | Perhitungan | Positif | Cycle time dihitung dari created_at sampai DON | Assignment dibuat 5 hari lalu, kini DON | 1) Buka dashboard bagian cycle time | Nilai 5 hari; assignment non-DON tidak masuk perhitungan | Belum |
| **TC-35** | BR-41 | Perhitungan | Positif | Progress = activity DON / total activity aktif | Assignment dengan 4 activity, 1 sudah DON | 1) Periksa progress di daftar<br>2) Buat assignment tanpa activity dan periksa | Assignment pertama 25%; assignment kedua 0% | Belum |
| **TC-36** | BR-42 | Perhitungan | Positif | Throughput per bulan dan per divisi | Data seed | 1) Hitung manual jumlah assignment DON bulan ini dari DB<br>2) Bandingkan dengan dashboard | Angka dashboard sama dengan hitungan manual | Belum |
| **TC-37** | BR-43 | Perhitungan | Positif | Beban PIC dihitung dari activity aktif | Data seed | 1) Hitung manual activity aktif non-DON/CAN per PIC<br>2) Bandingkan dengan dashboard | Angka sama; activity nonaktif tidak dihitung | Belum |
| **TC-38** | BR-44 | RBAC | Negatif | Endpoint terlindungi tanpa UI | Login sebagai PIC | 1) `GET /api/users` langsung dari klien HTTP | 403; bukan hanya menu yang disembunyikan | Belum |
| **TC-39** | BR-45 | RBAC | Negatif | Cakupan divisi tidak dapat dimanipulasi lewat parameter | Login sebagai Manager divisi A | 1) `GET /api/assignments?division_id=<divisi B>` | 403, atau hasil tetap terfilter ke divisi A — tidak pernah menampilkan data divisi B | Belum |
| **TC-40** | BR-46, BR-53 | RBAC | Negatif | PIC tidak dapat mengubah activity milik orang lain, tetapi boleh mengubah miliknya sebagai anggota | PIC A; activity milik PIC B di assignment yang sama | 1) `PATCH /api/activities/{id}` milik PIC B sebagai PIC A<br>2) Ulangi untuk activity miliknya sendiri | Langkah 1 → 403 `NOT_OWNER`; langkah 2 → berhasil | Belum |
| **TC-41** | BR-48 | Konkurensi | Positif | Transaksi rollback penuh saat gagal di tengah | Akses ke API | 1) Kirim `POST /api/assignments` dengan `pic_id` valid tetapi memicu error setelah insert (mis. paksa error di server)<br>2) Cek DB | Tidak ada baris assignment tersimpan; tidak ada kode yang terpakai | Belum |
| **TC-42** | BR-49 | Konkurensi | Negatif | Bentrok kode ditangani dengan retry atau pesan jelas | Dua request pembuatan bersamaan | 1) Kirim 2 `POST /api/assignments` serentak<br>2) Periksa kode yang dihasilkan | Kedua request berhasil dengan kode berbeda, atau satu mendapat 409 dengan pesan yang bisa dibaca pengguna | Belum |
| **TC-43** | BR-51 | Pengesahan | Positif | Assignment hanya menjadi `DON` lewat pengesahan | Assignment berstatus `VRF` | 1) Login Manager<br>2) Set status `DON` dengan catatan<br>3) Periksa kolom `verified_by`, `verified_at` | Status menjadi `DON`; kedua kolom terisi; percobaan oleh PIC ditolak 403 | Belum |
| **TC-44** | BR-52, BR-35 | Multi-PIC | Positif | Menambah dan melepas anggota assignment | Assignment dengan PIC utama; 2 pengguna aktif lain | 1) Tambah 2 anggota<br>2) Tambah anggota yang sama dua kali<br>3) Lepas satu anggota | Langkah 1 berhasil; langkah 2 ditolak 409 (unique); langkah 3 berhasil; PIC utama tidak dapat didaftarkan sebagai anggota | Belum |
| **TC-45** | BR-54 | RBAC | Positif | Anggota proyek dari divisi lain dapat melihat, tetapi tidak mengubah | Manager divisi A menjadi anggota assignment divisi B | 1) Buka daftar sebagai Manager A<br>2) Coba ubah metadata assignment divisi B tersebut | Langkah 1: assignment divisi B tampil; langkah 2: 403 | Belum |
| **TC-46** | NFR-34 | Autentikasi | Negatif | Login tanpa jawaban captcha yang benar ditolak | Halaman login terbuka | 1) Isi e-mail dan kata sandi benar<br>2) Isi jawaban captcha salah<br>3) Kirim | Respons 400 `CAPTCHA_INVALID`; tidak ada cookie sesi yang diterbitkan | Lulus (16 Des 2026) |
| **TC-47** | NFR-34 | Autentikasi | Negatif | Captcha sekali pakai tidak dapat dipakai ulang | Satu tantangan captcha yang sudah dijawab benar | 1) Login dengan captcha yang sama untuk kedua kalinya | Respons 400 `CAPTCHA_INVALID`; tantangan ditandai `used_at` | Lulus (16 Des 2026) |
| **TC-48** | NFR-08 | Sesi | Positif | Sesi idle diperpanjang tanpa melewati batas absolut | Pengguna sudah login | 1) Panggil `POST /api/auth/refresh`<br>2) Periksa `expires_in` dan cookie baru | Respons 200; cookie baru berumur ≤ 8 jam dan tidak melewati `sessions.expires_at` (24 jam sejak login) | Lulus (16 Des 2026) |
| **TC-49** | NFR-08 | Sesi | Positif | Logout mencabut sesi; token lama langsung ditolak | Pengguna sudah login, token tersimpan | 1) `POST /api/auth/logout`<br>2) Pakai token lama ke `GET /api/auth/me` | Langkah 1: 200 dan `sessions.revoked_at` terisi; langkah 2: 401 `UNAUTHENTICATED` | Lulus (16 Des 2026) |
| **TC-50** | BR-15, BR-54 | Aktivitas | Positif | Drawer detail aktivitas menampilkan data dan riwayat | Aktivitas dengan ≥ 2 perubahan status | 1) Buka penugasan, klik satu baris linimasa<br>2) Periksa isi drawer<br>3) Tutup dengan `Esc` | Drawer memuat `ACT-xxxxx`, PIC, catatan, tanggal, riwayat `from → to` dengan pelaku dan waktu; URL memuat `?activity=`; fokus kembali ke baris asal | Belum |
| **TC-51** | BR-54 | Daftar | Positif | Tab cepat menyaring daftar sesuai peran | Login sebagai Manager dan sebagai PIC | 1) Klik `Tugas Saya`<br>2) Klik `Terlambat`<br>3) Klik `Perlu Verifikasi` | `Tugas Saya` hanya penugasan milik/anggota; `Terlambat` hanya lewat tenggat dan belum `DON`/`CAN`; `Perlu Verifikasi` hanya `VRF`; URL memuat `?tab=` | Belum |
| **TC-52** | BR-57 | Ekspor | Positif | Ekspor CSV mengikuti filter dan cakupan baca | Login Manager dengan filter divisi aktif | 1) Terapkan filter<br>2) Klik `Ekspor CSV`<br>3) Buka berkas di Excel | Berkas UTF-8 (dengan BOM) berisi kolom yang disepakati dan hanya baris dalam cakupan; jumlah baris = jumlah di tabel | Belum |
| **TC-53** | FR-36 | Dashboard | Positif | Chart 3 dan Chart 5 cocok dengan hitungan manual | Data seed; login Admin | 1) Buka dashboard<br>2) Hitung manual status per divisi dan sebaran jenis<br>3) Bandingkan dengan grafik | Angka grafik sama dengan hitungan manual; PIC tidak melihat grafik lintas divisi (`403`) | Belum |
| **TC-54** | FR-37 | Dashboard | Positif | Filter periode membatasi KPI dan grafik | Data dengan tanggal tersebar di beberapa bulan | 1) Pilih `Bulan ini`<br>2) Pilih `Minggu ini`<br>3) Pilih `Semua` | Angka berubah sesuai periode (WIB); `Semua` sama dengan angka tanpa filter; pilihan tersimpan di `?period=` | Belum |
| **TC-55** | BR-56 | Notifikasi | Positif | Lonceng "Perlu tindakan" sesuai peran | Ada penugasan `VRF` dan aktivitas terlambat | 1) Login Manager<br>2) Login PIC<br>3) Kosongkan kondisi (semua selesai) | Manager melihat jumlah `VRF` + aktivitas terlambat miliknya; PIC hanya aktivitas miliknya; angka 0 tidak menampilkan badge | Belum |
| **TC-56** | FR-39 | Panduan | Positif | Halaman panduan dapat dibuka semua peran | Login sebagai Admin, Manager, PIC | 1) Buka `/panduan` dari navigasi | Halaman memuat alur 9 status, siapa yang boleh memindahkan, dan FAQ; isi sama untuk semua peran | Belum |

---
## 6. Kriteria Lulus
1. Seluruh test case berjenis **Negatif** lulus (sistem menolak input tidak sah) — ini yang paling menentukan integritas data.
2. Seluruh test case bertanda **W** pada NFR terkait lulus.
3. Tidak ada defect berkategori **Kritis** atau **Tinggi** yang terbuka.
4. Regresi dijalankan ulang setelah setiap perbaikan defect.
---
## 7. Format Laporan Defect
```markdown
### DEF-001 — <judul singkat>
- **TC terkait:** TC-07
- **Severity:** Kritis / Tinggi / Sedang / Rendah
- **Langkah reproduksi:** 1) … 2) … 3) …
- **Hasil aktual:** …
- **Hasil diharapkan:** …
- **Bukti:** screenshot / respons API
- **Status:** Terbuka / Diperbaiki / Terverifikasi
```
---
## 8. UAT per Peran (Gate 5, belum disusun)
UAT berbeda dari test case di atas: UAT menguji **kegunaan** untuk peran tertentu, bukan kepatuhan aturan. Disusun setelah aplikasi berjalan, dengan 3 skenario per peran.
---
## 9. Status
| Item | Status |
|---|---|
| Test plan | Selesai |
| Test case (56) | Selesai disusun |
| Eksekusi | Belum — mulai Sprint 1 |
| UAT | Belum — Gate 5 |
