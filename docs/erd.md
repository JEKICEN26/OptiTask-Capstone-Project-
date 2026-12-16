# ERD dan Kamus Data — OptiTask

Struktur basis data MySQL. Sumber kebenaran adalah [`prisma/schema.prisma`](../prisma/schema.prisma);
dokumen ini menjelaskan **mengapa** strukturnya demikian.

Status validasi: `npx prisma validate` → **valid** (Prisma 6.19.3, 8 Des 2026).

## 1. Ringkasan

| Tabel | Jenis | Keterangan |
|---|---|---|
| `divisions` | master | Unit organisasi |
| `users` | master | Pengguna + peran + kredensial |
| `assignment_types` | master | Jenis pekerjaan |
| `assignments` | transaksi | Penugasan (induk) |
| `activities` | transaksi | Langkah berurutan di dalam penugasan |
| `assignment_members` | transaksi | Anggota tambahan (BR-52) |
| `status_history` | jejak | Riwayat perubahan status (BR-15) |
| `sessions` | keamanan | Sesi login aktif/dicabut (NFR-08) |
| `captcha_challenges` | keamanan | Tantangan captcha sekali pakai (NFR-34) |

Enum: `StatusCode` (9 nilai), `UserRole` (3), `InactiveReason` (2), `EntityType` (2), `ActorType` (2).

**Tidak dibuat di v1:** `recurrences` (BR-37 ditunda), `attachments` (BR-55 memakai tautan),
`comments` (di luar cakupan), `code_counters` (BR-02 menurunkan kode dari primary key).

## 2. ERD

```mermaid
erDiagram
    DIVISIONS ||--o{ USERS : "menaungi"
    DIVISIONS ||--o{ ASSIGNMENTS : "memiliki"
    DIVISIONS ||--o{ ACTIVITIES : "denormalisasi"

    USERS ||--o{ ASSIGNMENTS : "PIC utama"
    USERS ||--o{ ASSIGNMENTS : "verifikator"
    USERS ||--o{ ACTIVITIES : "PIC langkah"
    USERS ||--o{ ASSIGNMENT_MEMBERS : "anggota"
    USERS ||--o{ SESSIONS : "login"

    ASSIGNMENT_TYPES ||--o{ ASSIGNMENTS : "mengklasifikasi"

    ASSIGNMENTS ||--o{ ACTIVITIES : "terdiri dari"
    ASSIGNMENTS ||--o{ ASSIGNMENT_MEMBERS : "diikuti oleh"

    ASSIGNMENTS ||--o{ STATUS_HISTORY : "jejak (polimorfik)"
    ACTIVITIES ||--o{ STATUS_HISTORY : "jejak (polimorfik)"

    DIVISIONS {
        int id PK
        varchar name UK
        varchar code UK
        boolean is_active
        enum inactive_reason
    }
    USERS {
        int id PK
        varchar name
        varchar email UK
        varchar password_hash
        enum role
        int division_id FK
        boolean is_active
    }
    ASSIGNMENT_TYPES {
        int id PK
        varchar name UK
        varchar description
        boolean is_active
    }
    ASSIGNMENTS {
        int id PK
        varchar assignment_code UK
        varchar title
        int division_id FK
        int pic_id FK
        int type_id FK
        enum status
        date deadline
        varchar notes
        varchar document_url
        int verified_by FK
        datetime verified_at
        varchar verification_note
        boolean is_active
        enum inactive_reason
        int created_by
        int updated_by
    }
    ACTIVITIES {
        int id PK
        varchar activity_code UK
        int assignment_id FK
        int division_id FK
        int pic_id FK
        int sequence_number
        varchar detail
        enum status
        boolean is_active
        enum inactive_reason
    }
    ASSIGNMENT_MEMBERS {
        int id PK
        int assignment_id FK
        int user_id FK
        int added_by
        datetime added_at
    }
    STATUS_HISTORY {
        int id PK
        enum entity_type
        int entity_id
        enum from_status
        enum to_status
        enum actor_type
        int actor_id FK
        varchar note
        datetime created_at
    }
    SESSIONS {
        varchar id PK
        int user_id FK
        datetime created_at
        datetime last_seen_at
        datetime expires_at
        datetime revoked_at
    }
    CAPTCHA_CHALLENGES {
        varchar id PK
        varchar answer_hash
        datetime expires_at
        datetime used_at
    }
```

## 3. Kamus Data

### 3.1 `divisions`

| Kolom | Tipe | Null | Default | Keterangan |
|---|---|---|---|---|
| `id` | INT AUTO_INCREMENT | tidak | — | PK |
| `name` | VARCHAR(100) | tidak | — | Unik (FR-05) |
| `code` | VARCHAR(20) | ya | — | Unik bila diisi; untuk tampilan singkat |
| `is_active` | BOOLEAN | tidak | `true` | Soft delete (BR-25) |
| `inactive_reason` | ENUM(MANUAL,PARENT) | ya | — | BR-27 |
| `created_at` | DATETIME | tidak | now() | |
| `updated_at` | DATETIME | tidak | auto | |

### 3.2 `users`

| Kolom | Tipe | Null | Default | Keterangan |
|---|---|---|---|---|
| `id` | INT AUTO_INCREMENT | tidak | — | PK |
| `name` | VARCHAR(100) | tidak | — | |
| `email` | VARCHAR(150) | tidak | — | Unik; dipakai untuk masuk |
| `password_hash` | VARCHAR(255) | tidak | — | Argon2id/bcrypt (NFR-07) |
| `role` | ENUM(ADMIN,MANAGER,PIC) | tidak | — | Satu peran per pengguna (BR-47) |
| `division_id` | INT | tidak | — | FK → `divisions.id`, `ON DELETE RESTRICT` |
| `is_active` | BOOLEAN | tidak | `true` | Pengguna nonaktif tidak dapat masuk |
| `inactive_reason` | ENUM | ya | — | |
| `created_at`, `updated_at` | DATETIME | tidak | | |

### 3.3 `assignment_types`

| Kolom | Tipe | Null | Default | Keterangan |
|---|---|---|---|---|
| `id` | INT | tidak | — | PK |
| `name` | VARCHAR(100) | tidak | — | Unik |
| `description` | VARCHAR(255) | ya | — | |
| `is_active` | BOOLEAN | tidak | `true` | |

### 3.4 `assignments`

| Kolom | Tipe | Null | Default | Keterangan |
|---|---|---|---|---|
| `id` | INT AUTO_INCREMENT | tidak | — | PK |
| `assignment_code` | VARCHAR(12) | **ya** | — | Unik. Diisi setelah insert: `ASG-` + `padStart(id,5,'0')` (BR-01/BR-02) |
| `title` | VARCHAR(150) | tidak | — | 5–150 karakter (BR-33) |
| `division_id` | INT | tidak | — | FK → `divisions.id`, RESTRICT |
| `pic_id` | INT | tidak | — | FK → `users.id`, RESTRICT. Penanggung jawab **utama** (BR-52) |
| `type_id` | INT | tidak | — | FK → `assignment_types.id`, RESTRICT |
| `status` | ENUM(StatusCode) | tidak | `NST` | BR-13 |
| `deadline` | DATE | tidak | — | Wajib (BR-32); ≥ hari ini saat dibuat (BR-34) |
| `notes` | VARCHAR(1000) | ya | — | |
| `document_url` | VARCHAR(500) | ya | — | Tautan berita acara (BR-55) |
| `verified_by` | INT | ya | — | FK → `users.id`, SET NULL. Diisi saat pengesahan (BR-51) |
| `verified_at` | DATETIME | ya | — | Diisi sistem saat pengesahan |
| `verification_note` | VARCHAR(500) | ya | — | Opsional |
| `is_active` | BOOLEAN | tidak | `true` | Soft delete (BR-25) |
| `inactive_reason` | ENUM | ya | — | `PARENT` bila ikut induk, `MANUAL` bila dihapus sendiri |
| `created_by`, `updated_by` | INT | ya | — | FK → `users.id`, SET NULL |
| `created_at`, `updated_at` | DATETIME | tidak | | |

### 3.5 `activities`

| Kolom | Tipe | Null | Default | Keterangan |
|---|---|---|---|---|
| `id` | INT AUTO_INCREMENT | tidak | — | PK |
| `activity_code` | VARCHAR(12) | **ya** | — | Unik. `ACT-` + `padStart(id,5,'0')` |
| `assignment_id` | INT | tidak | — | FK → `assignments.id`, **CASCADE** |
| `division_id` | INT | tidak | — | FK → `divisions.id`. **Denormalisasi** agar filter divisi tidak perlu join |
| `pic_id` | INT | tidak | — | FK → `users.id`. Satu PIC per langkah (BR-53) |
| `sequence_number` | INT | tidak | — | BR-07. Unik bersama `assignment_id` (BR-09) |
| `detail` | VARCHAR(500) | tidak | — | 5–500 karakter |
| `status` | ENUM(StatusCode) | tidak | `NST` | |
| `notes` | VARCHAR(1000) | ya | — | |
| `is_active` | BOOLEAN | tidak | `true` | Nomor tidak dipakai ulang (BR-08) |
| `inactive_reason` | ENUM | ya | — | |

### 3.6 `assignment_members`

| Kolom | Tipe | Null | Default | Keterangan |
|---|---|---|---|---|
| `id` | INT AUTO_INCREMENT | tidak | — | PK |
| `assignment_id` | INT | tidak | — | FK → `assignments.id`, CASCADE |
| `user_id` | INT | tidak | — | FK → `users.id`, CASCADE |
| `added_by` | INT | ya | — | Pengguna yang menambahkan |
| `added_at` | DATETIME | tidak | now() | |

Unik `(assignment_id, user_id)`. PIC utama tidak boleh didaftarkan di sini (BR-52) — ditegakkan di lapisan API.

### 3.7 `status_history`

| Kolom | Tipe | Null | Default | Keterangan |
|---|---|---|---|---|
| `id` | INT AUTO_INCREMENT | tidak | — | PK |
| `entity_type` | ENUM(ASSIGNMENT,ACTIVITY) | tidak | — | Polimorfik |
| `entity_id` | INT | tidak | — | Tidak memakai FK (lihat §5) |
| `from_status` | ENUM(StatusCode) | tidak | — | |
| `to_status` | ENUM(StatusCode) | tidak | — | |
| `actor_type` | ENUM(USER,SYSTEM) | tidak | `USER` | BR-24 |
| `actor_id` | INT | ya | — | FK → `users.id`, SET NULL. NULL bila SYSTEM |
| `note` | VARCHAR(500) | ya | — | Alasan, wajib untuk `WTG`, `HLD`, `CAN`, reopen |
| `created_at` | DATETIME | tidak | now() | |

### 3.8 `sessions`

| Kolom | Tipe | Keterangan |
|---|---|---|
| `id` | `cuid` (PK) | Dipakai sebagai klaim `jti` pada JWT |
| `user_id` | `Int` (FK → `users.id`, cascade) | Pemilik sesi |
| `created_at` | `DateTime` | Waktu login |
| `last_seen_at` | `DateTime` | Diperbarui paling sering sekali per menit |
| `expires_at` | `DateTime` | Batas absolut 24 jam sejak login (NFR-08) |
| `revoked_at` | `DateTime?` | Terisi saat logout; token langsung ditolak |

Index: `(user_id)`, `(expires_at)` untuk pembersihan berkala.

### 3.9 `captcha_challenges`

| Kolom | Tipe | Keterangan |
|---|---|---|
| `id` | `cuid` (PK) | Dikirim ke klien bersama gambar |
| `answer_hash` | `VarChar(64)` | SHA-256 dari `id:jawaban:pepper`; jawaban asli tidak disimpan |
| `expires_at` | `DateTime` | Berlaku 5 menit |
| `used_at` | `DateTime?` | Diisi pada percobaan pertama, benar maupun salah |

Index: `(expires_at)` untuk pembersihan tantangan kedaluwarsa.

## 4. Rencana Index

| Index | Tabel | Alasan |
|---|---|---|
| `(division_id, status, is_active)` | assignments | Kombinasi filter paling sering (FR-10) |
| `(pic_id, is_active)` | assignments | Daftar "milik saya" untuk peran PIC |
| `(status, deadline)` | assignments | Kartu KPI terlambat & menunggu verifikasi |
| `(deadline, is_active)` | assignments | Urutan tenggat terdekat |
| `UNIQUE (assignment_id, sequence_number)` | activities | Anti-kembar penomoran (BR-09) |
| `(assignment_id, is_active, sequence_number)` | activities | Linimasa (FR-26) |
| `(pic_id, status, is_active)` | activities | Beban PIC (BR-43) |
| `(entity_type, entity_id, created_at)` | status_history | Riwayat per entitas (FR-25) |
| `UNIQUE (assignment_id, user_id)` | assignment_members | Cegah anggota ganda (BR-52) |

Index untuk `email` dan seluruh kolom `*_code` dibuat otomatis oleh constraint UNIQUE.

## 5. Keputusan Desain

**Kode diturunkan dari PK, kolomnya nullable.** `id` belum ada saat `INSERT`, jadi kode diisi
pada `UPDATE` di dalam transaksi yang sama. MySQL mengizinkan banyak `NULL` pada kolom
UNIQUE, sehingga tidak bentrok. Alternatif (tabel counter) ditolak karena menambah satu
tabel dan satu titik kontensi tanpa manfaat.

**Status memakai ENUM, bukan tabel.** BR-12 melarang status kustom. Enum membuat
"status ke-10" mustahil bahkan lewat SQL manual. Warna dan urutan tampilan disimpan sebagai
konstanta di kode (`lib/status.ts`), bukan di basis data.

**`activities.division_id` didenormalisasi.** Secara normalisasi kolom ini berlebih (bisa
diambil dari `assignments`). Disimpan karena hampir setiap query daftar memfilter divisi;
menghindari join pada tabel terbesar lebih berharga daripada menghilangkan satu kolom.

**`status_history` polimorfik tanpa FK.** Satu tabel melayani dua entitas. Konsekuensinya
integritas referensial tidak ditegakkan basis data — ditegakkan oleh transaksi di API, dan
diuji lewat TC-13/TC-20.

**Keanggotaan dihapus keras.** `assignment_members` adalah relasi, bukan catatan historis.
Menghapus anggota tidak menghapus jejak kerjanya karena aktivitas dan riwayat status
tersimpan terpisah.

## 6. Titik Transaksi Wajib

Operasi berikut **harus** berada dalam satu `prisma.$transaction` (BR-48, NFR-17):

| Operasi | Isi transaksi |
|---|---|
| Buat penugasan | `create` (kode null) → `update` kode dari `id` → tulis `status_history` awal |
| Buat aktivitas | `MAX(sequence_number)+1` → `create` (kode null) → `update` kode |
| Ubah status aktivitas | update status → tulis riwayat → **sinkronisasi status induk** (VRF/IPR) |
| Pengesahan | update status → isi `verified_by`/`verified_at` → tulis riwayat |
| Nonaktifkan penugasan | update induk → update seluruh aktivitas (`inactive_reason = PARENT`) |

## 7. Strategi Seed (`prisma/seed.ts`)

| Entitas | Jumlah | Catatan |
|---|---|---|
| Divisi | 5 | IT Infrastructure, Application Development, IT Governance, IT Security, Service Desk |
| Pengguna | 8 | 1 Admin, 2 Manager (divisi berbeda), 5 PIC — nama fiktif, e-mail `@example.com` |
| Jenis penugasan | 3 | Proyek, Operasional, Permintaan Layanan |
| Penugasan | 40 | Tersebar di 9 status, termasuk 6 terlambat dan 3 `VRF` |
| Aktivitas | ±120 | 2–4 per penugasan; beberapa berstatus `WTG` untuk menguji penjagaan pendahulu |
| Anggota | ±15 | Sebagian penugasan punya 2 anggota, termasuk satu dari divisi lain (uji BR-54) |
| Riwayat status | ±200 | Dibuat agar linimasa dan KPI punya isi saat demo |

Seed harus **idempoten**: dijalankan ulang mengosongkan tabel transaksi lebih dulu
(`deleteMany` berurutan sesuai FK), lalu mengisi ulang. Data 100% sintetis (README §Kebijakan Data).

## Status

| Item | Status |
|---|---|
| `schema.prisma` | Selesai — tervalidasi |
| ERD | Selesai |
| Kamus data | Selesai |
| Rencana index | Selesai |
| Titik transaksi | Selesai |
| Strategi seed | Selesai |
| Migrasi dijalankan | **Belum** — setelah kontrak API disetujui |
