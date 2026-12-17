# Feature Adoption Matrix — OptiTask

Dokumen keputusan fitur. Setiap baris menjawab satu pertanyaan: **apakah fitur ini
diambil dari produk referensi, diadaptasi, atau dibuang — dan mengapa.**

Dokumen ini adalah jawaban tetap untuk pertanyaan penguji "kenapa fitur X tidak ada?".
Jangan hapus baris; ubah keputusan dan tulis alasannya bila berubah.

**Produk referensi:**

| Referensi | Peran yang diambil |
|---|---|
| **Jira** | Pelacakan pekerjaan berjenjang, workflow status, backlog, tampilan daftar, filter, RBAC |
| **eazyBI** | Analitik: dimensi, measure, dashboard KPI, drill-down |

## Kosakata Keputusan

| Keputusan | Arti |
|---|---|
| **Adopt** | Diambil dengan perilaku yang setara |
| **Adapt** | Diambil idenya, disederhanakan atau diubah bentuknya untuk konteks OptiTask |
| **Drop** | Tidak dibangun di v1; alasannya dicatat, sebagian masuk roadmap v2 |

## 1. Ringkasan

| Keputusan | Jumlah |
|---|---|
| Adopt | 4 |
| Adapt | 18 |
| Drop | 18 |
| **Total** | **40** |

## 2. Matriks

### 2.1 Pelacakan Pekerjaan (Jira)

| Fitur | Di Jira | Keputusan | Wujud di OptiTask | Alasan | Sprint |
|---|---|---|---|---|---|
| Hierarki issue | Epic → Story → Sub-task (3+ tingkat) | **Adapt** | 2 tingkat: **Assignment → Activity**. Tidak ada Epic | Kebutuhan nyata hanya dua tingkat. Tiga tingkat menambah kompleksitas UI tanpa manfaat yang bisa ditunjukkan saat sidang | 1–2 |
| Kode issue | `PROJ-123`, per project | **Adapt** | `ASG-00001` / `ACT-00001`, sequence global | Satu instans, tidak multi-project. Lihat BR-01 | 1–2 |
| Issue type | Bug / Task / Story / Epic | **Adapt** | `Assignment Type` sebagai data referensi (Proyek, Operasional, Permintaan Layanan) | Jenis pekerjaan berbeda per organisasi → jadikan master data, bukan enum di kode | 1 |
| Prioritas | Blocker → Trivial (5 level) | **Drop** | — | Tidak dipakai di proses bisnis nyata. Deadline + status sudah cukup | — |
| Estimasi & time tracking | Original estimate, worklog | **Drop** | — | Bukan kebutuhan pemantauan penugasan; menambah 2 tabel dan 4 layar | — |
| Label / komponen | Taksonomi bebas | **Drop** | Divisi + Jenis Penugasan sebagai pengganti | Taksonomi bebas cenderung jadi sampah data | — |
| Subtask checklist | Checklist di dalam issue | **Adapt** | Activity sebagai entitas penuh (punya PIC, status, tanggal) | Checklist tidak bisa dilacak per penanggung jawab | 2 |

### 2.2 Workflow & Status (Jira)

| Fitur | Di Jira | Keputusan | Wujud di OptiTask | Alasan | Sprint |
|---|---|---|---|---|---|
| Workflow engine | Workflow builder: status, transisi, kondisi, validator | **Adapt** | State machine **tetap** 8 status, transisi di-hardcode di backend | Workflow builder butuh 3–4 tabel konfigurasi dan UI admin. Untuk satu proses bisnis, hardcode lebih aman dan bisa diuji | 2 |
| Status kustom | Bisa tambah status sendiri | **Drop** | 8 status tetap (NST…CAN) | Mencegah status liar yang merusak KPI | — |
| Transisi ilegal ditolak | Validator workflow | **Adopt** | Ditolak `422 ILLEGAL_TRANSITION` (BR-14) | Integritas data harus di backend, bukan hanya disembunyikan di UI | 2 |
| Resolusi | Resolution (Fixed, Won't Do, …) | **Drop** | Alasan pembatalan berupa teks bebas di `notes` | Cukup untuk v1 | — |
| Sinkronisasi status induk | Tidak otomatis (butuh Automation) | **Adopt** (fitur pembeda) | Otomatis: semua activity DON → assignment DON (BR-20) | Justru inti nilai sistem ini dibanding pencatatan manual | 2 |

### 2.3 Tampilan & Navigasi (Jira)

| Fitur | Di Jira | Keputusan | Wujud di OptiTask | Alasan | Sprint |
|---|---|---|---|---|---|
| Daftar + detail | Halaman terpisah, navigasi penuh | **Adapt** | **Split-screen**: daftar di kiri, detail + timeline di kanan | Mengurangi klik; pola ini sudah terbukti di versi sebelumnya | 1–2 |
| Kanban board | Board per kolom status, drag & drop | **Drop** v1 | — (roadmap v2: board read-only) | Drag & drop butuh library tambahan + 3 endpoint reorder; bukan kebutuhan pelaporan | v2 |
| Timeline / Gantt | Roadmap dengan dependensi | **Drop** v1 | — (roadmap v2) | Butuh perhitungan dependensi dan render kompleks; berisiko gagal waktu | v2 |
| Backlog & sprint | Product backlog, sprint | **Adapt** | Backlog dipakai **internal proyek** (bukan fitur aplikasi) | Berguna untuk disiplin pengembangan, tidak perlu jadi modul | — |
| Form tambah/ubah | Modal / halaman penuh | **Adapt** | Modal 2 kolom di atas daftar, tanpa pindah halaman | Konsisten dengan pola split-screen | 1–2 |
| Detail issue | Halaman issue penuh dengan tab | **Adapt** | **Drawer detail aktivitas** di samping linimasa (FR-33) | Data sudah tersimpan (`notes`, `status_history`), hanya belum tampil; tanpa tabel baru | 4 |
| Panduan bawaan | Halaman bantuan terpisah | **Adapt** | Halaman `/panduan`: alur 9 status + FAQ (FR-39) | Mengurangi pertanyaan berulang; isi diturunkan dari business-rules | 4 |

### 2.4 Pencarian & Filter (Jira)

| Fitur | Di Jira | Keputusan | Wujud di OptiTask | Alasan | Sprint |
|---|---|---|---|---|---|
| JQL | Query language | **Drop** | — | Pengguna bukan teknisi; JQL akan jadi sumber kesalahan input | — |
| Filter multi-kriteria | JQL / filter tersimpan | **Adapt** | Form filter: Divisi, PIC, Status, Jenis, rentang deadline, kata kunci | Setara fungsional untuk kebutuhan nyata, tanpa bahasa query | 1 |
| Filter tersimpan | Saved filter, dibagikan | **Drop** | — | Belum ada kebutuhan; menambah tabel + UI | — |
| Pencarian teks | Full-text | **Adapt** | `LIKE %q%` pada kode, judul, dan detail | Volume data < 10 ribu baris; full-text index belum perlu | 1 |
| Filter cepat | Quick filter / saved filter | **Adapt** | Tab cepat: Semua, Tugas Saya, Terlambat, Perlu Verifikasi (FR-34) | Tanpa tabel filter tersimpan; cukup query string | 4 |

### 2.5 Kolaborasi & Notifikasi (Jira)

| Fitur | Di Jira | Keputusan | Wujud di OptiTask | Alasan | Sprint |
|---|---|---|---|---|---|
| Komentar | Thread komentar per issue | **Drop** v1 | — (roadmap v2) | Bukan inti; menambah 1 tabel + moderasi + notifikasi | v2 |
| Lampiran | Attachment | **Adapt** | Kolom `document_url` (tautan berita acara / dokumen revisi), bukan unggah berkas | Wawancara N1: dokumen penyelesaian diunggah ke proyek. Unggah berkas penuh ditunda ke v2 karena butuh storage | 2 |
| @mention | Mention pengguna | **Drop** | — | Bergantung pada notifikasi dan komentar | — |
| Notifikasi email | Email / in-app | **Drop** v1 | Indikator visual overdue di daftar dan dashboard | Email butuh SMTP, template, dan antrean kirim | v2 |
| Notifikasi in-app | Lonceng notifikasi | **Adapt** | Lonceng "Perlu tindakan" dihitung dari data (FR-38, BR-56) | Tanpa tabel notifikasi; angka dihitung saat permintaan | 4 |
| Watcher | Ikuti issue | **Drop** | — | — | — |

### 2.6 Keamanan & Audit (Jira)

| Fitur | Di Jira | Keputusan | Wujud di OptiTask | Alasan | Sprint |
|---|---|---|---|---|---|
| Project roles | Role per project | **Adapt** | RBAC 3 peran global: Admin, Manager, PIC | Satu organisasi, tanpa multi-project | 3 |
| Permission scheme | Matriks izin granular | **Adapt** | Matriks izin per aksi (tabel 3.1) | Cukup 3 peran × 7 aksi | 3 |
| Riwayat perubahan | History lengkap per field | **Adapt** | `status_history` (from, to, by, at) + `created_by`/`updated_by` | Audit trail penuh terlalu besar; riwayat status adalah yang dipertanyakan | 2 |
| Login & sesi | SSO, 2FA, sesi | **Adapt** | Email + password (hash `bcryptjs`) + sesi JWT HS256 (`jose`) dalam cookie `httpOnly` | SSO perusahaan tidak relevan untuk aplikasi mandiri | 3 |
| SSO / SAML | — | **Drop** | — | Tidak ada identity provider untuk aplikasi akademik | — |

### 2.7 Analitik (eazyBI)

| Fitur | Di eazyBI | Keputusan | Wujud di OptiTask | Alasan | Sprint |
|---|---|---|---|---|---|
| OLAP cube | Kubus multidimensi hasil ETL | **Adapt** | Agregasi SQL langsung + view, dimensi: waktu, divisi, PIC, jenis, status, recurrence | Data < 10 ribu baris; cube butuh proses ETL terjadwal yang tidak sepadan | 3 |
| Calculated measure | Measure kustom berformula | **Adapt** | Rumus tetap di `docs/kpi.md`, dihitung di query | Rumus harus eksplisit dan bisa dipertanggungjawabkan, bukan dikarang pengguna | 3 |
| Report builder | Drag & drop dimensi/measure | **Drop** | — | Terlalu besar untuk v1; juga mengaburkan "apa yang sebenarnya dibangun" | — |
| Dashboard KPI | Kartu KPI + chart | **Adopt** | 5 kartu KPI + **5 chart** tetap (Chart 3 & 5 menyusul di Sprint 4, FR-36) | Fitur pembeda utama untuk bobot capstone | 3–4 |
| Drill-down | Klik chart → detail | **Adapt** | Klik kartu KPI → filter otomatis ke daftar assignment | Versi sederhana tanpa cube | 3 |
| Dimensi waktu | Periode, perbandingan | **Adopt** | Filter periode Semua / Bulan ini / Minggu ini + grouping per bulan (FR-37) | Dibutuhkan untuk tren | 3–4 |
| Export Excel/PDF | Export laporan | **Adapt** | **Ekspor CSV** daftar penugasan sesuai filter aktif (FR-35); Excel/PDF penuh tetap v2 | Cukup untuk lampiran laporan; tanpa dependensi pustaka | 4 |
| Scheduled report | Kirim laporan berkala | **Drop** | — | Bergantung pada email | v2 |
| Multi-dashboard | Banyak dashboard | **Drop** | Satu dashboard tetap | Cukup satu, fokus | — |

## 3. Out of Scope v1 (Roadmap v2)

Daftar ini wajib disebut saat sidang bila ditanya "kenapa tidak ada X":

1. Kanban board dengan drag & drop
2. Timeline / Gantt dengan dependensi
3. Komentar dan lampiran
4. Notifikasi email dan pengingat tenggat
5. Export laporan ke Excel/PDF — v1.1 hanya ekspor **CSV** daftar penugasan (FR-35)
6. Report builder kustom dan multi-dashboard
7. Reorder aktivitas (sisip di tengah)
8. Hard delete melalui UI
9. SSO / SAML / 2FA
10. Aplikasi mobile
11. Pekerjaan berulang otomatis (recurrence) — yang berulang di lapangan adalah laporan, bukan pekerjaan
12. Unggah berkas lampiran (v1 memakai tautan dokumen)

## 4. Fitur Pembeda (tidak ada padanannya di referensi)

Tiga hal yang membuat OptiTask bukan "Jira kecil":

1. **Sequence aktivitas otomatis (`MAX + 1`)** — langkah pekerjaan bernomor dan berurutan tanpa input manual, dijamin unik per assignment (BR-07).
2. **Sinkronisasi status induk** — assignment selesai sendiri ketika seluruh aktivitasnya selesai (BR-20), dan kembali aktif bila satu aktivitas dibuka ulang (BR-21).
3. **Split-screen daftar–timeline** — melihat progres langkah tanpa berpindah halaman.

## 5. Risalah Keputusan

**"Kenapa tidak ada Kanban/Gantt?"**
Keduanya visualisasi, bukan pencatatan. Nilai sistem ini ada pada integritas data (nomor urut, status induk, audit trail) yang sudah dibangun penuh; visualisasi tambahan masuk roadmap v2 dengan alasan waktu.

**"Kenapa filter bukan bahasa query seperti JQL?"**
Pengguna sistem adalah staf IT dan manajer, bukan pengembang. Form filter menghasilkan query yang sama untuk 95% kebutuhan, tanpa risiko salah sintaks.

**"Kenapa dashboard tidak bisa dikustom?"**
Rumus KPI harus eksplisit dan bisa dipertanggungjawabkan (lihat `docs/kpi.md`). Report builder membuat angka bergantung pada apa yang diklik pengguna, sehingga tidak bisa diverifikasi.

## 6. Status

| Item | Status |
|---|---|
| Matriks keputusan | Selesai |
| Out of scope v1 | Selesai | 
| Persetujuan dosen pembimbing | **Belum** |
| Revisi v1.1 (17 Des 2026) | FR-33…FR-39, tanpa perubahan skema |
