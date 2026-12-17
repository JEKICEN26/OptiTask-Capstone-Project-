# Kontrak API — OptiTask

Spesifikasi endpoint Next.js Route Handlers. Ditulis **sebelum** implementasi; route
dibangun mengikuti dokumen ini, bukan sebaliknya.

Rujukan: [`frs.md`](frs.md) · [`business-rules.md`](business-rules.md) · [`erd.md`](erd.md)

## 1. Konvensi Umum

| Aspek | Keputusan |
|---|---|
| Basis URL | `/api` |
| Format | JSON, `Content-Type: application/json` |
| Autentikasi | Cookie `session` (`httpOnly`, `SameSite=Lax`, `Secure` di produksi) berisi JWT HS256 (`jose`) |
| Tanggal | ISO 8601 UTC di payload; `deadline` dikirim `YYYY-MM-DD` |
| Paginasi | `?page=1&pageSize=25` — default 25, maksimum 100 (NFR-05) |
| Pengurutan | `?sort=created_at:desc` (default terbaru dibuat) — hanya kolom yang diizinkan (daftar putih) |
| ID | Integer pada URL, bukan kode bisnis |

### 1.1 Envelope respons

```json
// sukses dengan daftar
{ "data": [ ... ], "meta": { "page": 1, "pageSize": 25, "total": 137 } }

// sukses tunggal
{ "data": { ... } }

// gagal
{ "error": { "code": "PREDECESSOR_INCOMPLETE", "message": "Langkah 2 belum dapat diselesaikan.",
             "fields": { "status": "Langkah sebelumnya masih In Progress" },
             "request_id": "01HQ8..." } }
```

`fields` hanya ada pada kesalahan validasi. `request_id` selalu ada dan juga dicatat di log
(NFR-14, NFR-28).

### 1.2 Kode kesalahan

| HTTP | `code` | Kapan |
|---|---|---|
| 400 | `VALIDATION_ERROR` | Skema Zod gagal |
| 400 | `CAPTCHA_INVALID` | Jawaban captcha salah, sudah dipakai, atau kedaluwarsa (NFR-34) |
| 401 | `UNAUTHENTICATED` | Tidak ada / sesi kedaluwarsa |
| 403 | `FORBIDDEN` | Peran tidak berwenang |
| 403 | `NOT_OWNER` | PIC mengubah data milik orang lain (BR-46) |
| 403 | `PIC_OUT_OF_DIVISION` | Manager memilih PIC di luar divisinya (BR-36) |
| 404 | `NOT_FOUND` | ID tidak ada |
| 409 | `DUPLICATE_CODE` | Kode bentrok (BR-04) |
| 409 | `SEQUENCE_CONFLICT` | Nomor langkah bentrok setelah retry (BR-09) |
| 409 | `DUPLICATE_MEMBER` | Anggota sudah terdaftar (BR-52) |
| 422 | `ILLEGAL_TRANSITION` | Transisi status di luar tabel (BR-14) |
| 422 | `PREDECESSOR_INCOMPLETE` | Menutup langkah sebelum pendahulunya (BR-17) |
| 422 | `ASSIGNMENT_INACTIVE` | Menambah aktivitas pada penugasan nonaktif (BR-11) |
| 422 | `PIC_INACTIVE` | PIC/anggota nonaktif (BR-35) |
| 422 | `VERIFICATION_REQUIRED` | Menyetel `DON` tanpa melewati `VRF` (BR-51) |
| 429 | `RATE_LIMITED` | Percobaan login berlebih (NFR-13) |
| 500 | `INTERNAL` | Kesalahan tak terduga (tanpa stack trace) |

### 1.3 Keputusan Implementasi Autentikasi

Autentikasi memakai **`bcryptjs`** (verifikasi kata sandi) dan **`jose`** (JWT HS256 standar RFC 7519 di dalam cookie `session` `httpOnly`), bukan *framework* seperti Auth.js atau implementasi HMAC manual:

1. **Sesuai kontrak endpoint eksplisit:** Aplikasi mendefinisikan `POST /api/auth/login`, `POST /api/auth/logout`, dan `GET /api/auth/me` dengan envelope `{ data } / { error }`, sedangkan Auth.js memaksakan pola `/api/auth/[...nextauth]` beserta alur callback/adapter yang tidak dibutuhkan.
2. **Tanpa OAuth/SSO di v1:** Sesuai `docs/feature-matrix.md` (§2.6), SSO/SAML di-drop untuk v1; hanya login email + kata sandi yang digunakan.
3. **Standar & portabel:** `jose` mengikuti spesifikasi JWT standar (`alg: HS256`, klaim `sub`, `jti`, `iat`, `exp`) dan berjalan di Node.js maupun Edge runtime Next.js. Klaim `jti` menunjuk baris `sessions`, sehingga token dapat dicabut saat logout dan dibatasi 24 jam absolut (NFR-08).
4. **Tetap tervalidasi aktif:** Setiap pembacaan sesi di `src/lib/session.ts` memeriksa baris `sessions` (belum dicabut, belum lewat `expires_at`) dan `is_active = true` di tabel `users`, sehingga pengguna yang dinonaktifkan Admin langsung kehilangan akses.
5. **Captcha (NFR-34):** `GET /api/auth/captcha` menerbitkan tantangan aritmetika berumur 5 menit; jawabannya disimpan sebagai hash di `captcha_challenges` dan hangus setelah satu percobaan. `POST /api/auth/login` mewajibkan `captcha_id` + `captcha_answer` sebelum kata sandi dibandingkan.

## 2. Daftar Endpoint

| Method | Path | Peran | FR |
|---|---|---|---|
| GET | `/api/auth/captcha` | publik | FR-01 |
| POST | `/api/auth/login` | publik | FR-01 |
| POST | `/api/auth/refresh` | semua | FR-02 |
| POST | `/api/auth/logout` | semua | FR-02 |
| GET | `/api/auth/me` | semua | FR-02 |
| GET | `/api/divisions` | semua | FR-05 |
| POST | `/api/divisions` | A | FR-05 |
| PATCH | `/api/divisions/:id` | A | FR-05 |
| GET | `/api/users` | A, M | FR-06 |
| POST | `/api/users` | A | FR-06 |
| PATCH | `/api/users/:id` | A | FR-06 |
| GET | `/api/assignment-types` | semua | FR-07 |
| POST | `/api/assignment-types` | A | FR-07 |
| PATCH | `/api/assignment-types/:id` | A | FR-07 |
| GET | `/api/statuses` | semua | FR-08 |
| GET | `/api/assignments` | semua | FR-09, FR-10, FR-34 |
| POST | `/api/assignments` | A, M | FR-11 |
| GET | `/api/assignments/:id` | semua | FR-15 |
| GET | `/api/assignments/export` | A, M | FR-35 |
| PATCH | `/api/assignments/:id` | A, M | FR-12 |
| POST | `/api/assignments/:id/status` | A, M | FR-21, FR-22 |
| POST | `/api/assignments/:id/verify` | A, M | FR-23 |
| POST | `/api/assignments/:id/reopen` | A | FR-24 |
| POST | `/api/assignments/:id/deactivate` | A, M | FR-14 |
| POST | `/api/assignments/:id/reactivate` | A, M | FR-14 |
| GET | `/api/assignments/:id/history` | semua | FR-25 |
| POST | `/api/assignments/:id/members` | A, M | FR-13 |
| DELETE | `/api/assignments/:id/members/:userId` | A, M | FR-13 |
| GET | `/api/assignments/:id/activities` | semua | FR-26 |
| POST | `/api/assignments/:id/activities` | A, M | FR-16 |
| GET | `/api/activities/:id` | semua | FR-33 |
| PATCH | `/api/activities/:id` | A, M, P | FR-17 |
| POST | `/api/activities/:id/status` | A, M, P | FR-18, FR-19 |
| POST | `/api/activities/:id/deactivate` | A, M | FR-20 |
| GET | `/api/dashboard/kpis` | semua | FR-29, FR-37 |
| GET | `/api/dashboard/trend` | A, M | FR-31, FR-37 |
| GET | `/api/dashboard/division-status` | A, M | FR-36 |
| GET | `/api/dashboard/type-mix` | A, M | FR-36 |
| GET | `/api/notifications/summary` | semua | FR-38 |

## 3. Detail Endpoint Kunci

### 2.1 Ketentuan v1.1 (17 Desember 2026)

Endpoint baru dan parameter berikut **tidak mengubah skema basis data**:

| Endpoint / parameter | Perilaku |
|---|---|
| `GET /api/assignments?tab=mine\|overdue\|verify` | Tab cepat (FR-34). `mine` = PIC utama, anggota, atau PIC aktivitas; `overdue` = belum `DON`/`CAN` dan `deadline` < hari ini (WIB); `verify` = status `VRF`. Dapat digabung dengan filter yang sudah ada. |
| `GET /api/assignments/export` | CSV UTF-8 + BOM sesuai filter aktif dan cakupan baca (BR-57). Kolom: kode, judul, divisi, jenis, PIC utama, status, tenggat, terlambat. `Content-Type: text/csv; charset=utf-8`. |
| `GET /api/activities/:id` | Detail aktivitas untuk drawer (FR-33): data aktivitas + `history` (baris `status_history` dengan `entity_type = ACTIVITY`). `403`/`404` bila di luar cakupan baca (BR-54). |
| `GET /api/dashboard/kpis?period=week\|month\|all`, `GET /api/dashboard/trend?period=…` | Filter periode (FR-37), dihitung dalam `Asia/Jakarta`. Tanpa `period` sama dengan `all`. |
| `GET /api/dashboard/division-status`, `GET /api/dashboard/type-mix` | Data Chart 3 dan Chart 5 (FR-36); menerima `division_id` dan `period`. Peran `PIC` ditolak `403`. |
| `GET /api/notifications/summary` | Angka lonceng "Perlu tindakan" (FR-38, BR-56): `{ assignment_vrf: n, my_overdue_activities: n, total: n }`. Dihitung saat permintaan. |

### 3.1 `POST /api/assignments` — buat penugasan

**Body**

```json
{
  "title": "Migrasi layanan berkas ke penyimpanan terpusat",
  "division_id": 2,
  "pic_id": 5,
  "type_id": 1,
  "deadline": "2026-12-31",
  "notes": "Prioritas kuartal ini",
  "member_ids": [6, 7]
}
```

**Aturan**

1. Validasi Zod (BR-32, BR-33, BR-34).
2. `pic_id` harus aktif (BR-35); Manager hanya boleh memilih PIC dari divisinya (BR-36).
3. Setiap `member_ids` harus aktif, tidak boleh sama dengan `pic_id` (BR-52).
4. Dalam **satu transaksi**: `create` dengan `assignment_code = null` → `update` kode
   `ASG-` + `padStart(id,5,'0')` → tulis `status_history` (`from = NST`, `to = NST`,
   `actor_type = USER`) sebagai penanda pembuatan.
5. Bila gagal di langkah mana pun, tidak ada baris tersimpan dan tidak ada kode terpakai (BR-48).

**Respons 201**

```json
{ "data": { "id": 41, "assignment_code": "ASG-00041", "status": "NST", "is_active": true,
            "pic": { "id": 5, "name": "..." }, "members": [ { "id": 6, "name": "..." } ] } }
```

**Kesalahan:** `VALIDATION_ERROR`, `PIC_INACTIVE`, `PIC_OUT_OF_DIVISION`, `FORBIDDEN`.

### 3.2 `GET /api/assignments` — daftar

**Query:** `page`, `pageSize`, `q`, `division_id`, `pic_id`, `status` (boleh berulang),
`type_id`, `deadline_from`, `deadline_to`, `overdue` (boolean), `include_inactive` (khusus Admin), `sort`.

**Aturan**

- Cakupan mengikuti sesi, bukan parameter (BR-45, BR-54): Admin semua; Manager divisinya
  **plus** penugasan tempat ia anggota; PIC penugasan tempat ia PIC atau anggota.
- Default `is_active = true` (BR-26).
- Jumlah query **konstan** terhadap `pageSize` (NFR-02): satu query data dengan `include`
  relasi, satu query hitung total.

**Respons 200**

```json
{ "data": [ { "id": 41, "assignment_code": "ASG-00041", "title": "...", "status": "IPR",
              "deadline": "2026-12-31", "is_overdue": true, "progress": 40,
              "pic": { "id": 5, "name": "..." }, "division": { "id": 2, "name": "..." } } ],
  "meta": { "page": 1, "pageSize": 25, "total": 137 } }
```

`is_overdue` dan `progress` dihitung saat query, bukan kolom tersimpan (BR-39, BR-41).

### 3.3 `POST /api/activities/:id/status` — ubah status langkah

**Body:** `{ "to": "DON", "note": "Pekerjaan selesai diuji" }`

**Aturan**

1. Transisi harus ada di tabel C.2 (BR-14) → jika tidak, `ILLEGAL_TRANSITION`.
2. `WTG`, `HLD`, `CAN` mewajibkan `note` (BR-16).
3. `DON` ditolak bila ada aktivitas aktif dengan `sequence_number` lebih kecil yang belum
   `DON` → `PREDECESSOR_INCOMPLETE` (BR-17).
4. PIC hanya boleh untuk aktivitas miliknya → `NOT_OWNER` (BR-46).
5. Dalam satu transaksi: update status → tulis `status_history` → **sinkronisasi induk**
   (BR-22): bila seluruh aktivitas aktif `DON` → penugasan menjadi `VRF`, riwayat induk
   ditulis dengan `actor_type = SYSTEM` (BR-24).

**Respons 200**

```json
{ "data": { "activity": { "id": 12, "status": "DON" },
            "assignment": { "id": 41, "status": "VRF", "status_changed": true } } }
```

### 3.4 `POST /api/assignments/:id/verify` — pengesahan

**Body:** `{ "note": "Sesuai berita acara BA-2026-014", "document_url": "https://…" }`

**Aturan**

1. Hanya dari status `VRF`; dari status lain → `VERIFICATION_REQUIRED` (BR-51).
2. Peran Admin atau Manager divisi terkait.
3. Mengisi `verified_by` (dari sesi), `verified_at` (waktu server), `verification_note`,
   `document_url` bila ada.
4. Tulis `status_history` (`VRF → DON`, `actor_type = USER`).
5. Tidak ada jalur lain menuju `DON` untuk penugasan.

**Respons 200:** `{ "data": { "id": 41, "status": "DON", "verified_at": "2026-12-08T07:20:00Z" } }`

### 3.5 `POST /api/assignments/:id/members`

**Body:** `{ "user_id": 6 }`

**Aturan:** pengguna aktif (BR-35); bukan PIC utama (BR-52); belum terdaftar →
`DUPLICATE_MEMBER`. Hanya Admin/Manager divisi terkait.

**Respons 201:** `{ "data": { "assignment_id": 41, "user_id": 6, "added_at": "…" } }`

## 4. Matriks Otorisasi per Endpoint

| Endpoint | A | M | P |
|---|---|---|---|
| `GET /api/assignments` | semua | divisi + keanggotaan | PIC/anggota |
| `POST /api/assignments` | ✔ | ✔ divisi sendiri | ✘ |
| `PATCH /api/assignments/:id` | ✔ | ✔ divisi sendiri | ✘ |
| `POST .../status`, `.../verify` | ✔ | ✔ divisi sendiri | ✘ |
| `POST .../reopen` | ✔ | ✘ | ✘ |
| `POST .../members` | ✔ | ✔ divisi sendiri | ✘ |
| `PATCH /api/activities/:id` | ✔ | ✔ divisi sendiri | ✔ miliknya |
| `POST /api/activities/:id/status` | ✔ | ✔ divisi sendiri | ✔ miliknya |
| Master data & pengguna | ✔ | baca saja | ✘ |

## 5. Aturan Validasi (Zod)

| Field | Aturan | Rujukan |
|---|---|---|
| `title` | string, trim, 5–150 | BR-33 |
| `detail` (activity) | string, trim, 5–500 | BR-33 |
| `notes` | string, maks 1000, opsional | BR-33 |
| `deadline` | `YYYY-MM-DD`; saat create ≥ hari ini (Asia/Jakarta) | BR-34 |
| `document_url` | `url()`, maks 500, opsional | BR-55 |
| `division_id`, `pic_id`, `type_id` | integer positif, harus ada & aktif | BR-32, BR-35 |
| `member_ids` | array integer, unik, tanpa `pic_id` | BR-52 |
| `status` (transisi) | `z.enum(StatusCode)`, harus legal dari status saat ini | BR-14 |
| `note` | wajib untuk `WTG`, `HLD`, `CAN`, reopen | BR-16 |
| `page` / `pageSize` | integer ≥ 1 / 1–100 | NFR-05 |

Skema Zod ditulis di `src/lib/validators.ts` dan dipakai **bersama** oleh route handler dan
tipe TypeScript (`z.infer`), sehingga validasi klien dan server tidak pernah berbeda (BR-38).

## 6. Alur Contoh

```
1. POST /api/assignments            -> 201, ASG-00041, status NST
2. POST /api/assignments/41/activities  x3 -> ACT-00001..00003, seq 1..3
3. POST /api/activities/1/status    -> IPR
4. POST /api/activities/2/status    -> IPR
5. POST /api/activities/3/status    -> IPR
6. POST /api/activities/2/status    -> DON
7. POST /api/activities/3/status    -> DON  (ditolak: pendahulu seq 1 belum DON)
8. POST /api/activities/1/status    -> DON
9. POST /api/activities/3/status    -> DON  -> penugasan otomatis VRF
10. POST /api/assignments/41/verify -> 200, status DON, verified_by terisi
```

## Status

| Item | Status |
|---|---|
| Kontrak endpoint | Selesai (32 route) |
| Kode kesalahan | Selesai |
| Matriks otorisasi | Selesai |
| Aturan validasi | Selesai (spesifikasi; `validators.ts` ditulis di Sprint 1) |
| Implementasi | **Selesai** (Sprint 1–3: 32 endpoint aktif) |
