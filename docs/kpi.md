# Spesifikasi KPI, Dimensi Analitik & Chart — OptiTask

Dokumen kontrak analitik (Gate 3). Menjadi satu-satunya acuan rumus metrik, dimensi filter, dan sumber query untuk modul **Dashboard & Laporan (M7)** pada Sprint 3.

Rujukan: [`business-rules.md`](business-rules.md) (Bagian G) · [`frs.md`](frs.md) (FR-29..FR-32) · [`api-contract.md`](api-contract.md) · [`prisma/schema.prisma`](../prisma/schema.prisma)

---

## 1. Prinsip Umum & Cakupan Data

1. **Zona waktu acuan:** `Asia/Jakarta` (`UTC+07:00`). Penentuan "hari ini", "bulan ini", dan status terlambat (`overdue`) menggunakan tanggal kalender `Asia/Jakarta`.
2. **Hanya data aktif (`BR-26`):** Seluruh agregasi KPI dan chart hanya menghitung baris dengan `is_active = true` (baik `assignments` maupun `activities`), kecuali dinyatakan lain.
3. **Cakupan peran (`BR-45`, `BR-54`, `FR-04`):** Angka pada `/api/dashboard/kpis` dan `/api/dashboard/trend` **wajib** difilter berdasarkan sesi pengguna:
   - `ADMIN`: seluruh `assignments` aktif.
   - `MANAGER`: `division_id = session.division_id` **ATAU** `pic_id = session.user_id` **ATAU** terdaftar di `assignment_members`.
   - `PIC`: `pic_id = session.user_id` **ATAU** terdaftar di `assignment_members`.
4. **Dihitung saat query:** Tidak ada kolom `is_overdue`, `progress`, atau `cycle_time` yang disimpan di tabel (`BR-39`..`BR-41`).
5. **Penentuan `tanggal_masuk_DON`:** Berdasarkan `BR-51`, perpindahan `VRF → DON` mengisi `assignments.verified_at`. Untuk ketahanan terhadap data seed historis, `tanggal_masuk_DON` didefinisikan sebagai:
   ```sql
   COALESCE(
     a.verified_at,
     (SELECT MAX(sh.created_at)
      FROM status_history sh
      WHERE sh.entity_type = 'ASSIGNMENT'
        AND sh.entity_id = a.id
        AND sh.to_status = 'DON')
   )
   ```

---

## 2. Definisi KPI & Rumus Eksplisit

### 2.1 Lima Kartu KPI Utama (`FR-29`)

Ditampilkan di bagian atas Dashboard (`/`) melalui `GET /api/dashboard/kpis`.

| # | Nama Kartu (UI) | Rumus / Kriteria | Sumber Data | Filter Drill-Down (`FR-30`) |
|---|---|---|---|---|
| 1 | **Total Penugasan Aktif** | `COUNT(a.id)` dengan `a.is_active = true` | `assignments` | `/assignments` (tanpa filter status) |
| 2 | **Sedang Dikerjakan** | `COUNT(a.id)` dengan `a.is_active = true AND a.status = 'IPR'` | `assignments` | `/assignments?status=IPR` |
| 3 | **Terlambat (Overdue)** | `COUNT(a.id)` dengan `a.is_active = true AND a.deadline < TODAY_JKT AND a.status NOT IN ('DON', 'CAN')` (`BR-39`) | `assignments` | `/assignments?overdue=true` |
| 4 | **Menunggu Verifikasi** | `COUNT(a.id)` dengan `a.is_active = true AND a.status = 'VRF'` (`BR-51`) | `assignments` | `/assignments?status=VRF` |
| 5 | **Selesai Bulan Ini** | `COUNT(a.id)` dengan `a.is_active = true AND a.status = 'DON'` dan `tanggal_masuk_DON` berada pada bulan & tahun berjalan (`Asia/Jakarta`) | `assignments` (+ `status_history` fallback) | `/assignments?status=DON` |

> **Catatan `FR-30` (Drill-down):** Mengklik salah satu kartu membuka halaman `/assignments` dengan query parameter di atas yang langsung terlihat sebagai chip/filter aktif dan dapat dihapus pengguna.

### 2.2 Metrik Turunan Tambahan

| Metrik | Rumus Eksplisit | Satuan | Penanganan Pembagi Nol / Kosong | Rujukan |
|---|---|---|---|---|
| **Overdue Rate** | `(Jumlah Terlambat / Jumlah Belum Selesai) × 100%`, di mana *Belum Selesai* = `a.is_active = true AND a.status NOT IN ('DON', 'CAN')` | `%` (1 desimal) | Jika *Belum Selesai* = `0`, hasil = `0.0%` | `BR-39` |
| **Average Cycle Time** | `AVG(DATEDIFF(DATE(CONVERT_TZ(tanggal_masuk_DON, '+00:00', '+07:00')), DATE(CONVERT_TZ(a.created_at, '+00:00', '+07:00'))))` untuk `a.is_active = true AND a.status = 'DON'` | Hari (dibulatkan ke bawah / `FLOOR`, minimum `0`) | Jika belum ada assignment `DON`, tampilkan `0` atau `—` | `BR-40` |
| **Progress Assignment** | `(COUNT(act.id WHERE act.status = 'DON' AND act.is_active = true) / COUNT(act.id WHERE act.is_active = true)) × 100%` | `%` (integer) | Jika total aktivitas aktif = `0`, hasil = `0%` | `BR-41` |
| **Throughput** | `COUNT(a.id)` dengan `a.is_active = true AND a.status = 'DON'` dan `tanggal_masuk_DON` di dalam rentang `[from, to]`, dikelompokkan per bulan (`YYYY-MM`) atau per `division_id` | Penugasan | Periode tanpa penyelesaian bernilai `0` | `BR-42` |
| **Beban Kerja PIC** | `COUNT(act.id)` dengan `act.is_active = true AND act.status NOT IN ('DON', 'CAN')`, dikelompokkan per `act.pic_id` (user aktif) | Aktivitas aktif | PIC tanpa aktivitas terbuka bernilai `0` | `BR-43` |

> **Kenapa penyebut Overdue Rate adalah *Belum Selesai*, bukan *Total Aktif*?**
> Karena penugasan berstatus `DON` dan `CAN` tidak pernah dapat berstatus terlambat (`BR-39`). Memasukkan data historis `DON`/`CAN` ke penyebut akan mengecilkan persentase keterlambatan secara semu seiring bertambahnya arsip selesai.

---

## 3. Model Dimensi Analitik

Mengacu `docs/feature-matrix.md` (§2.7) tanpa membangun OLAP cube terpisah:

| Dimensi | Kolom / Tabel Sumber | Tipe / Granularitas | Status di v1 | Keterangan |
|---|---|---|---|---|
| **Waktu** | `assignments.deadline`, `tanggal_masuk_DON`, `assignments.created_at` | Rentang tanggal (`from`, `to`) & grouping bulanan (`YYYY-MM`) / mingguan (`YYYY-Www`) | **Aktif** | Mendukung `FR-31` & `FR-32` |
| **Divisi** | `assignments.division_id` → `divisions.name` | Diskrit (master aktif) | **Aktif** | Filter utama di dashboard & daftar |
| **PIC** | `assignments.pic_id`, `activities.pic_id` → `users.name` | Diskrit (user aktif) | **Aktif** | Dipakai di filter daftar & chart beban PIC |
| **Jenis Penugasan** | `assignments.type_id` → `assignment_types.name` | Diskrit (master aktif) | **Aktif** | Filter daftar & chart sebaran jenis |
| **Status** | `assignments.status`, `activities.status` (`StatusCode`) | 9 enum tetap (`NST`..`CAN`) | **Aktif** | Warna konsisten sesuai `glossary.md` |
| **Recurrence** | — | — | **Ditunda ke v2 (`BR-37`)** | Diganti oleh laporan periodik mingguan/bulanan (`FR-32`) |

---

## 4. Daftar Final Chart Dashboard v1

Maksimal 5 visualisasi tetap di halaman Dashboard (sesuai `feature-matrix.md` & desain Gate 3) agar fokus dan memenuhi target muat `< 3 detik` (`NFR-03`).

### Chart 1 — Distribusi Status Penugasan
- **Jenis:** Horizontal Bar / Donut Chart
- **Tujuan:** Menunjukkan komposisi penugasan aktif pada 9 tahap status (`NST` s.d. `CAN`).
- **Dimensi:** `assignments.status` (urut sesuai urutan tahapan `glossary.md`).
- **Measure:** `COUNT(id)`.
- **Query sumber (konseptual):**
  ```sql
  SELECT a.status, COUNT(*) AS total
  FROM assignments a
  WHERE a.is_active = true
    /* + filter cakupan peran & rentang tanggal opsional */
  GROUP BY a.status;
  ```

### Chart 2 — Tren Penyelesaian Bulanan (`FR-31`)
- **Jenis:** Bar / Line Chart
- **Tujuan:** Menampilkan throughput penyelesaian per bulan (`BR-42`) untuk memantau tren kinerja tim.
- **Endpoint khusus:** `GET /api/dashboard/trend?months=6&division_id=...` (Akses: `ADMIN`, `MANAGER`).
- **Dimensi:** Bulan `YYYY-MM` dari `tanggal_masuk_DON` (default 6 bulan terakhir), filter opsional `division_id`.
- **Measure:** `COUNT(id)` berstatus `DON`.
- **Query sumber (konseptual):**
  ```sql
  SELECT DATE_FORMAT(CONVERT_TZ(COALESCE(a.verified_at, sh.don_at), '+00:00', '+07:00'), '%Y-%m') AS period,
         COUNT(*) AS completed_count
  FROM assignments a
  LEFT JOIN (
    SELECT entity_id, MAX(created_at) AS don_at
    FROM status_history
    WHERE entity_type = 'ASSIGNMENT' AND to_status = 'DON'
    GROUP BY entity_id
  ) sh ON sh.entity_id = a.id
  WHERE a.is_active = true
    AND a.status = 'DON'
    AND COALESCE(a.verified_at, sh.don_at) >= :start_utc
  GROUP BY period
  ORDER BY period ASC;
  ```

### Chart 3 — Ringkasan Beban & Status per Divisi
- **Jenis:** Grouped / Stacked Bar Chart
- **Tujuan:** Membandingkan volume penugasan selesai, berjalan, dan terlambat antar divisi.
- **Dimensi:** `divisions.name` (`is_active = true`).
- **Measure:**
  - `done_count`: `status = 'DON'`
  - `active_count`: `status NOT IN ('DON', 'CAN')` dan `deadline >= TODAY_JKT`
  - `overdue_count`: `status NOT IN ('DON', 'CAN')` dan `deadline < TODAY_JKT`
- **Query sumber (konseptual):**
  ```sql
  SELECT d.id, d.name,
         SUM(CASE WHEN a.status = 'DON' THEN 1 ELSE 0 END) AS done_count,
         SUM(CASE WHEN a.status NOT IN ('DON', 'CAN') AND a.deadline >= :today_jkt THEN 1 ELSE 0 END) AS on_track_count,
         SUM(CASE WHEN a.status NOT IN ('DON', 'CAN') AND a.deadline < :today_jkt THEN 1 ELSE 0 END) AS overdue_count
  FROM divisions d
  LEFT JOIN assignments a
    ON a.division_id = d.id AND a.is_active = true /* + filter cakupan peran */
  WHERE d.is_active = true
  GROUP BY d.id, d.name
  ORDER BY d.name ASC;
  ```

### Chart 4 — Beban Kerja per PIC (`BR-43`)
- **Jenis:** Horizontal Bar Chart (diurutkan dari beban tertinggi)
- **Tujuan:** Mengidentifikasi PIC yang mengalami penumpukan aktivitas terbuka.
- **Dimensi:** `users.name` (`activities.pic_id`, user aktif).
- **Measure:** `COUNT(activities.id)` dengan `activities.is_active = true AND activities.status NOT IN ('DON', 'CAN')` serta induk `assignments.is_active = true`.
- **Query sumber (konseptual):**
  ```sql
  SELECT u.id, u.name, COUNT(act.id) AS open_activities
  FROM users u
  LEFT JOIN activities act
    ON act.pic_id = u.id
   AND act.is_active = true
   AND act.status NOT IN ('DON', 'CAN')
  LEFT JOIN assignments a
    ON a.id = act.assignment_id AND a.is_active = true
  WHERE u.is_active = true
    /* + filter cakupan peran */
  GROUP BY u.id, u.name
  ORDER BY open_activities DESC, u.name ASC;
  ```

### Chart 5 — Sebaran Jenis Penugasan
- **Jenis:** Donut / Bar Chart
- **Tujuan:** Memetakan porsi pekerjaan Proyek vs Operasional vs Permintaan Layanan (`assignment_types`).
- **Dimensi:** `assignment_types.name`.
- **Measure:** `COUNT(assignments.id)` (`is_active = true`).
- **Query sumber (konseptual):**
  ```sql
  SELECT t.id, t.name, COUNT(a.id) AS total
  FROM assignment_types t
  LEFT JOIN assignments a
    ON a.type_id = t.id AND a.is_active = true /* + filter cakupan peran */
  WHERE t.is_active = true
  GROUP BY t.id, t.name
  ORDER BY total DESC;
  ```

---

## 4.1 Filter Periode Dashboard (`FR-37`, v1.1)

Filter periode membatasi **kartu KPI dan seluruh chart** pada dashboard. Semua batas tanggal dihitung di zona `Asia/Jakarta`.

| Pilihan | Definisi |
|---|---|
| `Semua` (default) | Tanpa batas tanggal — sama dengan angka sebelum fitur ini ada |
| `Bulan ini` | `created_at` pada bulan kalender berjalan (tanggal 1 00:00 → sekarang) |
| `Minggu ini` | `created_at` pada minggu berjalan, mulai Senin 00:00 |

Catatan: Chart 2 (Tren Penyelesaian Bulanan) tetap menampilkan 6 bulan terakhir; filter periode hanya mempersempit rentang yang ditampilkan bila `Bulan ini`/`Minggu ini` dipilih.

## 5. Spesifikasi Laporan Periodik (`FR-32`, Pengganti Recurrence `BR-37`)

Menyajikan ringkasan untuk rentang tanggal `[from, to]` (preset UI: *Minggu Ini*, *Bulan Ini*, atau rentang kustom):

1. **Selesai pada periode:** `status = 'DON'` dengan `tanggal_masuk_DON ∈ [from, to]`.
2. **Melewati tenggat pada periode:** `deadline ∈ [from, to]` dan `status NOT IN ('DON', 'CAN')` (atau masih overdue hingga akhir periode).
3. **Sedang berjalan:** `status NOT IN ('DON', 'CAN')` dan `created_at <= to`.

---

## Status

| Item Checklist | Status |
|---|---|
| #33 Definisi KPI + rumus eksplisit (`docs/kpi.md`) | **Selesai** |
| #34 Model dimensi analitik (waktu, divisi, PIC, tipe, status; recurrence → v2) | **Selesai** |
| #35 Daftar final chart v1 + query sumber | **Selesai** |
