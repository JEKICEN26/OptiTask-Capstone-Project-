# Business Rule Specification — OptiTask

Aturan bisnis yang mengikat implementasi. Setiap aturan punya ID dan bisa diuji; bila
sebuah aturan tidak tercantum di sini, AI atau pengembang **tidak boleh mengarangnya**.

Rujukan istilah: [`glossary.md`](glossary.md). Keputusan fitur: [`feature-matrix.md`](feature-matrix.md).
Validasi ke pengguna: [`validation-sheet.md`](validation-sheet.md) — 22 pernyataan awam yang menguji aturan di bawah.

**Legenda:** `WAJIB` = harus ditegakkan di backend, bukan hanya di UI.
Kolom **Uji** menunjuk ke ID test case yang akan dibuat di Gate 5.

---

## A. Penomoran dan Identitas

| ID | Aturan | Uji |
|---|---|---|
| **BR-01** | Kode assignment berformat `ASG-` + 5 digit (zero-padded, `ASG-00001`). Kode activity `ACT-` + 5 digit. Sequence **global**, tidak reset per tahun, tidak per divisi. | TC-01 |
| **BR-02** | `WAJIB` Kode diturunkan dari primary key: `ASG-` + `padStart(id, 5, '0')`, dibuat di dalam transaksi yang sama dengan insert. Tidak ada tabel counter, tidak ada `MAX+1` pada kolom kode. | TC-01 |
| **BR-03** | `WAJIB` Kode bersifat **immutable** — tidak dapat diubah lewat API maupun UI setelah dibuat. | TC-02 |
| **BR-04** | `WAJIB` Kolom `assignment_code` dan `activity_code` memiliki UNIQUE index. Bentrok → `409 DUPLICATE_CODE`. | TC-03 |
| **BR-05** | Kode tidak dapat diisi pengguna. Field kode di form bersifat read-only dan hanya tampil setelah data tersimpan. | TC-04 |
| **BR-06** | Celah nomor akibat transaksi yang di-rollback **dapat diterima** dan tidak boleh diperbaiki dengan renumbering. | — |

**Catatan desain (untuk sidang):** kode diturunkan dari primary key, bukan dari
`MAX(code)+1`, karena `MAX+1` pada kolom string rapuh (harus parsing angka), dan pada
kondisi dua penyimpanan bersamaan menghasilkan kode kembar. Konsekuensinya: nomor yang
terpakai transaksi gagal tidak dipakai ulang — ini justru sesuai BR-08.

---

## B. Sequence Aktivitas

| ID | Aturan | Uji |
|---|---|---|
| **BR-07** | `WAJIB` `sequence_number` = `MAX(sequence_number) + 1` untuk `assignment_id` yang sama, dihitung **di dalam transaksi** yang sama dengan insert activity. | TC-05 |
| **BR-08** | Nomor langkah tidak pernah dipakai ulang. Activity yang di-soft delete tetap memakan nomornya. | TC-06 |
| **BR-09** | `WAJIB` Unique index gabungan `(assignment_id, sequence_number)`. Pelanggaran → transaksi diulang sekali, lalu `409 SEQUENCE_CONFLICT`. | TC-07 |
| **BR-10** | Activity baru selalu ditempatkan di **akhir** urutan. Penyisipan di tengah tidak didukung v1 (roadmap v2). | TC-08 |
| **BR-11** | Activity hanya dapat ditambahkan pada assignment yang aktif (`is_active = true`). | TC-09 |

**Catatan desain:** dua pengguna menambah activity pada assignment yang sama secara
bersamaan akan menghasilkan nomor yang sama bila tidak ada transaksi + unique index.
Ini kegagalan yang **tidak terlihat saat demo** (satu pengguna), jadi harus diuji dengan
dua request paralel.

---

## C. Status dan Transisi

### C.1 Aturan umum

| ID | Aturan | Uji |
|---|---|---|
| **BR-12** | Sembilan status tetap: `NST, INT, PLN, WTG, IPR, HLD, VRF, DON, CAN`. Tidak ada status kustom. `VRF` (Menunggu Verifikasi) ditambahkan 8 Des 2026 atas hasil wawancara N1/N2 — pekerjaan tidak tuntas hanya karena langkahnya habis. | TC-10 |
| **BR-13** | Status awal setiap assignment dan activity baru = `NST`. | TC-11 |
| **BR-14** | `WAJIB` Transisi di luar tabel C.2 ditolak `422 ILLEGAL_TRANSITION` beserta status asal dan tujuan. | TC-12 |
| **BR-15** | `WAJIB` Setiap perubahan status menulis satu baris `status_history` (entity, entity_id, from, to, by, at, note). Tidak ada perubahan status tanpa jejak. | TC-13 |
| **BR-16** | Perubahan status tidak boleh mengubah `updated_at` data lain di luar transaksi yang sama — semua dalam satu transaksi. | — |

### C.2 Tabel transisi legal

| Dari | Ke | Siapa | Syarat |
|---|---|---|---|
| `NST` | `INT` | Manager, Admin, PIC (activity-nya) | — |
| `INT` | `PLN` | Manager, Admin | — |
| `PLN` | `IPR` | Manager, Admin, PIC (activity-nya) | Assignment harus punya ≥ 1 activity |
| `WTG` | `IPR` | Manager, Admin, PIC (activity-nya) | — |
| `IPR` | `WTG` | Manager, Admin, PIC (activity-nya) | `note` wajib diisi (alasan menunggu) |
| `IPR` | `HLD` | Manager, Admin | `note` wajib diisi |
| `HLD` | `IPR` | Manager, Admin | — |
| `IPR` | `DON` | Manager, Admin, PIC (activity-nya) | **Activity saja.** Untuk assignment gunakan `VRF` |
| `IPR` | `VRF` | Sistem (otomatis, BR-20) atau Manager/Admin | Assignment dengan ≥ 1 activity aktif dan **seluruh** activity aktifnya `DON` |
| `VRF` | `DON` | Manager, Admin | Pengesahan. Mengisi `verified_by`, `verified_at`; `verification_note` opsional; `document_url` opsional (berita acara) |
| `VRF` | `IPR` | Manager, Admin | Ada activity baru atau activity dibuka ulang |
| `DON` | `IPR` | **Admin saja** | `note` wajib diisi (alasan dibuka ulang) |
| `NST`,`INT`,`PLN`,`WTG`,`IPR`,`HLD`,`VRF` | `CAN` | Manager, Admin | `note` wajib diisi |
| `DON` | `CAN` | — | **Dilarang.** Assignment yang sudah selesai tidak boleh dibatalkan |
| `CAN` | * | — | **Final.** Tidak ada transisi keluar dari `CAN` |

**Aturan tambahan:** PIC tidak boleh memindahkan status **assignment** — hanya status
activity yang ditugaskan kepadanya (lihat D.1).

```mermaid
stateDiagram-v2
    [*] --> NST
    NST --> INT
    INT --> PLN
    PLN --> IPR
    WTG --> IPR
    IPR --> WTG
    IPR --> HLD
    HLD --> IPR
    IPR --> VRF : semua activity DON
    VRF --> DON : pengesahan atasan
    VRF --> IPR : activity dibuka ulang
    DON --> IPR : reopen (Admin, wajib note)
    NST --> CAN
    INT --> CAN
    PLN --> CAN
    WTG --> CAN
    IPR --> CAN
    HLD --> CAN
    VRF --> CAN
    DON --> [*]
    CAN --> [*]
```

### C.3 Aturan khusus activity

| ID | Aturan | Uji |
|---|---|---|
| **BR-17** | Activity tidak boleh `DON` bila ada activity lain dengan `sequence_number` lebih kecil yang belum `DON`. Pelanggaran → `422 PREDECESSOR_INCOMPLETE`. | TC-14 |
| **BR-18** | Activity boleh `WTG` atau `HLD` tanpa memblokir langkah berikutnya **kecuali** langkah tersebut masih `NST` — langkah berikutnya boleh `IPR` walaupun pendahulunya `WTG`, asalkan pendahulu tidak `NST`. | TC-15 |

**Konsekuensi yang disengaja:** langkah yang tertahan di `WTG`/`HLD` **tidak** memblokir
dimulainya langkah berikutnya (`IPR`), tetapi **memblokir penyelesaiannya** (`DON`), karena
BR-17 mensyaratkan semua pendahulu sudah `DON`. Ini memodelkan pekerjaan nyata: langkah
berikutnya bisa berjalan sambil menunggu, tetapi penugasan tidak bisa ditutup sebelum
semua langkah tuntas.

---

## D. Sinkronisasi Status Induk

| ID | Aturan | Uji |
|---|---|---|
| **BR-19** | Assignment **tanpa activity aktif** → status dikelola manual oleh Manager/Admin. Sinkronisasi tidak berjalan. | TC-16 |
| **BR-20** | `WAJIB` Assignment dengan ≥ 1 activity aktif otomatis menjadi **`VRF`** (bukan `DON`) ketika **seluruh** activity aktifnya berstatus `DON`. Penetapan `DON` hanya lewat pengesahan (BR-51). | TC-17 |
| **BR-21** | `WAJIB` Bila satu activity berubah dari `DON` ke status lain, assignment otomatis kembali ke `IPR` — baik dari `VRF` maupun dari `DON`. Bila dari `DON`, `verified_by`/`verified_at` dikosongkan dan dicatat di `status_history`. | TC-18 |
| **BR-22** | Sinkronisasi berjalan **di dalam transaksi** perubahan activity — bukan cron, bukan trigger database. | — |
| **BR-23** | Semua activity `CAN` **tidak** membuat assignment otomatis `CAN`; status assignment harus diputuskan manual. Alasan: pembatalan adalah keputusan bisnis, bukan turunan aritmetika. | TC-19 |
| **BR-24** | Sinkronisasi menulis `status_history` dengan `by = SYSTEM` agar jejaknya bisa dibedakan dari tindakan manusia. | TC-20 |

---

## E. Soft Delete

| ID | Aturan | Uji |
|---|---|---|
| **BR-25** | Penghapusan berarti `is_active = false`. Tidak ada `DELETE` dari tabel melalui aplikasi. | TC-21 |
| **BR-26** | `WAJIB` Semua query daftar memfilter `is_active = true` secara default. Data nonaktif hanya tampil bila filter "Nonaktif" dipilih Admin. | TC-22 |
| **BR-27** | Menonaktifkan assignment ikut menonaktifkan seluruh activity-nya, dengan `inactive_reason = 'PARENT'`. | TC-23 |
| **BR-28** | Mengaktifkan kembali assignment hanya mengaktifkan activity dengan `inactive_reason = 'PARENT'`. Activity yang dinonaktifkan manual (`MANUAL`) tetap nonaktif. | TC-24 |
| **BR-29** | Soft delete tidak melepas kode maupun nomor urut (lihat BR-06, BR-08). | TC-25 |
| **BR-30** | Entitas nonaktif tidak muncul di dropdown pilihan (PIC, divisi, assignment induk) untuk data baru. | TC-26 |
| **BR-31** | Hard delete hanya boleh dilakukan Admin langsung di database, di luar aplikasi, dan wajib dicatat di `docs/ops/` (v2). | — |

---

## F. Validasi dan Integritas Data

| ID | Aturan | Uji |
|---|---|---|
| **BR-32** | Wajib isi assignment: `title`, `division_id`, `pic_id` (penanggung jawab **utama**), `type_id`, `deadline`. Wajib isi activity: `detail`, `pic_id`. Anggota tambahan bersifat opsional (BR-52). | TC-27 |
| **BR-33** | `title` 5–150 karakter; `detail` activity 5–500 karakter; `notes` maks 1000 karakter. | TC-28 |
| **BR-34** | `deadline` saat **pembuatan** tidak boleh lebih awal dari hari ini (zona waktu Asia/Jakarta). Saat **pengubahan**, tanggal lampau diizinkan (untuk koreksi). | TC-29 |
| **BR-34a** | Pengecualian BR-34: data yang dimuat lewat `prisma/seed.ts` (data sintetis historis) tidak melewati validasi ini. | — |
| **BR-35** | `pic_id` dan setiap `member_id` harus merujuk pengguna dengan `is_active = true`. | TC-30 |
| **BR-36** | Manager hanya boleh menetapkan PIC dari divisinya sendiri; Admin bebas. Pelanggaran → `403 PIC_OUT_OF_DIVISION`. | TC-31 |
| **BR-37** | **Ditunda ke v2.** Kolom `recurrence_id` tidak dibuat di v1. Yang berulang di lapangan adalah *laporan* berkala, bukan pekerjaan (wawancara N2). Diganti laporan mingguan/bulanan di `docs/kpi.md`. | — |
| **BR-38** | Semua input divalidasi di server dengan skema Zod yang sama dengan tipe TypeScript. Validasi klien hanya untuk UX. | TC-32 |

---

## G. Perhitungan Turunan

| ID | Aturan | Uji |
|---|---|---|
| **BR-39** | **Overdue** = `deadline < hari ini` **dan** status ∉ {`DON`, `CAN`}. Dihitung saat query, tidak disimpan sebagai kolom. | TC-33 |
| **BR-40** | **Cycle time** = `tanggal_masuk_DON` − `created_at`, dalam hari (dibulatkan ke bawah). Hanya untuk assignment berstatus `DON`. | TC-34 |
| **BR-41** | **Progress assignment** = activity `DON` ÷ total activity aktif × 100%. Bila tidak ada activity aktif → `0%`. | TC-35 |
| **BR-42** | **Throughput** = jumlah assignment yang masuk `DON` pada rentang tanggal, dikelompokkan per divisi atau per bulan. | TC-36 |
| **BR-43** | **Beban PIC** = jumlah activity aktif berstatus ∉ {`DON`, `CAN`} yang ditugaskan kepadanya. | TC-37 |

Rumus lengkap dan definisi chart ada di `docs/kpi.md` (Gate 3). Rumus di atas adalah
sumber kebenaran; `kpi.md` hanya menyajikan.

---

## H. Hak Akses (RBAC)

### H.1 Matriks izin

| Aksi | Admin | Manager | PIC |
|---|---|---|---|
| Melihat daftar assignment | Semua | Divisi sendiri **+ assignment tempat ia PIC/anggota** | Assignment tempat ia PIC utama atau anggota |
| Membuat assignment | ✔ | ✔ (divisi sendiri) | ✘ |
| Mengubah metadata assignment | ✔ | ✔ (divisi sendiri) | ✘ |
| Mengubah status **assignment** | ✔ | ✔ (divisi sendiri) | ✘ |
| Membuat activity | ✔ | ✔ (assignment divisinya) | ✘ |
| Mengubah activity | ✔ | ✔ (divisi sendiri) | ✔ (miliknya, field terbatas) |
| Mengubah status activity | ✔ | ✔ (divisi sendiri) | ✔ (miliknya, sesuai C.2) |
| Menonaktifkan assignment/activity | ✔ | ✔ (divisi sendiri) | ✘ |
| Mengelola data referensi (divisi, jenis, recurrence, status) | ✔ | ✘ | ✘ |
| Mengelola pengguna & peran | ✔ | ✘ | ✘ |
| Melihat dashboard | Semua divisi | Divisi sendiri + proyek yang diikuti | Miliknya |
| Melihat data nonaktif | ✔ | ✘ | ✘ |

### H.2 Aturan penegakan

| ID | Aturan | Uji |
|---|---|---|
| **BR-44** | `WAJIB` Otorisasi diperiksa di setiap endpoint, bukan hanya dengan menyembunyikan menu. Endpoint tanpa pemeriksaan peran → `401`/`403`. | TC-38 |
| **BR-45** | Dua cakupan berbeda: **baca** ditentukan dari keanggotaan (`pic_id` atau `assignment_members`); **ubah** ditentukan dari `users.division_id` pada sesi. Keduanya diambil dari sesi, tidak pernah dari parameter request. | TC-39, TC-45 |
| **BR-46** | PIC yang mencoba mengubah activity milik orang lain → `403 NOT_OWNER`. | TC-40 |
| **BR-47** | Satu pengguna memiliki tepat satu peran di v1. Multi-peran tidak didukung. | — |

---

## I. Konkurensi dan Konsistensi

| ID | Aturan | Uji |
|---|---|---|
| **BR-48** | Operasi yang menyentuh kode, sequence, atau status induk **wajib** berada dalam satu `prisma.$transaction`. | TC-41 |
| **BR-49** | Bentrok unique (kode/sequence) ditangani dengan retry maksimal 1 kali, lalu `409` dengan pesan yang bisa dibaca pengguna. | TC-42 |
| **BR-50** | Tidak ada optimistic locking di v1 (tidak ada kolom `version`). Perubahan terakhir menang; dicatat sebagai keterbatasan yang diketahui. | — |

---

## J. Keputusan yang Menunggu Persetujuan Pembimbing

Empat aturan di bawah ini adalah pilihan desain, bukan keharusan. Bawa ke bimbingan
sebelum dikunci di kode:

| # | Pertanyaan | Usulan saya | Alasan |
|---|---|---|---|
| 1 | Apakah assignment `DON` boleh dibuka kembali? | Boleh, **hanya Admin**, wajib `note` (BR-16) | Tanpa jalur koreksi, satu kesalahan input memaksa data dibiarkan salah selamanya |
| 2 | Apakah semua activity `CAN` membuat assignment otomatis `CAN`? | **Tidak** (BR-23) | Pembatalan adalah keputusan manajerial, bukan aritmetika |
| 3 | Apakah PIC boleh memindahkan status assignment? | **Tidak**, hanya activity miliknya (H.1) | Menjaga agar status induk mencerminkan keputusan manajer |
| 4 | Apakah langkah berikutnya boleh dimulai saat pendahulunya `WTG`? | **Boleh**, selama pendahulu bukan `NST` (BR-18) | Menunggu pihak ketiga sering tidak memblokir pekerjaan lain |

### J.1 Keputusan yang sudah diambil (8 Desember 2026)

| # | Keputusan | Pilihan | Alasan |
|---|---|---|---|
| 1 | Model multi-penanggung jawab | **PIC utama + tabel anggota** (bukan tabel penghubung penuh) | Sesuai kenyataan: satu orang bertanggung jawab, sisanya anggota; lebih murah 1 hari |
| 2 | Pengesahan penyelesaian | **Status ke-9 `VRF`** (bukan kolom tersembunyi) | Status eksplisit lebih mudah dijelaskan saat sidang dan diuji |
| 3 | Cakupan visibilitas | **Seluruh anggota proyek**, bukan seluruh perusahaan | "Tim" di lapangan berarti orang yang terlibat, bukan satu perusahaan |
| 4 | Pekerjaan berulang | **Ditunda ke v2** | Yang berulang adalah laporan, bukan pekerjaan |

Empat keputusan ini membatalkan asumsi awal dan sudah diterapkan pada BR-20, BR-21, BR-32,
BR-37, BR-45, H.1, dan BR-51 sampai BR-55.

---

## K. Aturan Tambahan Hasil Validasi (8 Desember 2026)

Ditambahkan setelah wawancara N1/N2 dan lembar validasi N1. Sumber setiap aturan dicatat
agar dapat ditelusuri.

| ID | Aturan | Sumber | Uji |
|---|---|---|---|
| **BR-51** | `WAJIB` Perpindahan `VRF` → `DON` hanya lewat pengesahan oleh Manager atau Admin. Sistem mengisi `verified_by` dan `verified_at`; `verification_note` dan `document_url` opsional. Tidak ada jalur lain menuju `DON` untuk assignment. | N1 #10, N2 (berita acara) | TC-43 |
| **BR-52** | Assignment punya **satu penanggung jawab utama** (`pic_id`, wajib) dan **nol atau lebih anggota** lewat tabel `assignment_members` (`assignment_id`, `user_id`, `added_by`, `added_at`). Unique gabungan `(assignment_id, user_id)`; PIC utama tidak boleh didaftarkan ganda sebagai anggota. | N1 #2–#3, N2 Q9 | TC-44 |
| **BR-53** | Anggota assignment mendapat **akses baca** dan boleh mengubah status **activity** yang ditugaskan kepadanya, tetapi tidak boleh mengubah metadata assignment atau status assignment. Activity tetap punya **satu** PIC, dan PIC activity wajib berasal dari PIC utama atau anggota penugasan terkait. | N1 #18, kesederhanaan v1 | TC-40 |
| **BR-54** | Cakupan baca = keanggotaan proyek, bukan divisi. Manager dapat melihat assignment divisi lain bila ia terdaftar sebagai anggota, tetapi tetap tidak dapat mengubahnya. | N1 #20, N1/N2 Q5 | TC-45 |
| **BR-55** | Dokumen penyelesaian disimpan sebagai **tautan** (`document_url`, maks 500 karakter), bukan unggahan berkas. Unggahan berkas masuk roadmap v2. | N1 (dokumen diunggah ke proyek) | — |
| **BR-56** | **"Perlu tindakan"** (lonceng navigasi) dihitung saat permintaan, tanpa tabel notifikasi: (a) untuk Manager/Admin — penugasan berstatus `VRF` dalam cakupan baca yang menunggu pengesahan; (b) untuk semua peran — aktivitas aktif miliknya yang berstatus `WTG` atau berada pada penugasan yang sudah lewat tenggat dan belum `DON`/`CAN`. Angka 0 tidak ditampilkan sebagai badge. | Keputusan desain v1.1 (17 Des 2026) | TC-55 |
| **BR-57** | Ekspor CSV mengikuti **cakupan baca** (BR-54) dan filter yang sedang aktif; berkas tidak boleh memuat baris di luar cakupan pengguna yang meminta. Berkas memakai UTF-8 dengan BOM agar terbaca Excel. | Keputusan desain v1.1 (17 Des 2026) | TC-52 |

**Catatan urutan status:** N1 mempertanyakan pembedaan `INT` dan `PLN`; N2 menerima
keduanya. **Urutan tetap** `NST → INT → PLN`; yang dipertajam adalah definisinya
(`glossary.md`). Bila kelak keduanya digabung, yang terdampak: BR-12, tabel C.2, TC-10,
dan seed data — bukan arsitektur.

---

## Status

| Item | Status |
|---|---|
| Aturan penomoran & sequence | Selesai |
| State machine & transisi | Selesai |
| Sinkronisasi status induk | Selesai |
| Soft delete | Selesai |
| Validasi & perhitungan | Selesai |
| RBAC | Selesai |
| Konkurensi | Selesai |
| Persetujuan pembimbing (bagian J) | **Belum** |
