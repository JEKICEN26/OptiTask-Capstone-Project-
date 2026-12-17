# Sprint Plan & Aturan Kerja — OptiTask

Dokumen pengunci urutan build per sprint (Gate 5 #52) dan aturan kerja (*vibe coding rules*, Gate 5 #54).

## 1. Urutan Build Sprint 0–3

| Sprint | Fokus | Ruang Lingkup Terkunci | Status |
|---|---|---|---|
| **Sprint 0** | Fondasi & DB | Next.js 16 + Prisma 6 + MySQL Docker, migrasi awal, `seed.ts`, `validators.ts`, `status.ts` | **Selesai** |
| **Sprint 1** | Master & Assignment | CRUD `divisions` & `assignment_types`, daftar & buat Assignment (`ASG-xxxxx` dalam transaksi), filter multi-kriteria | **Selesai** |
| **Sprint 2** | Activity & Workflow | CRUD Activity (`MAX+1` sequence), state machine 9 status, `PREDECESSOR_INCOMPLETE`, auto-sync induk (`VRF`, `SYSTEM`), `/verify`, `/reopen`, soft delete berantai, `AssignmentMember`, UI Linimasa | **Selesai** |
| **Sprint 3** | Auth, Dashboard & QA | JWT HS256 (`jose`) + `bcryptjs` + `/login`, User CRUD (`/master`), Dashboard KPI & 4 chart (`docs/kpi.md`), **QA (`test-plan.md`, `uat.md`), User Manual & HaKI** | **Coding Selesai; QA/HaKI Berjalan** |
| **Sprint 4** | UX v1.1 (tanpa ubah DB) | Drawer detail aktivitas (FR-33), tab cepat (FR-34), ekspor CSV (FR-35), Chart 3 & 5 (FR-36), filter periode (FR-37), lonceng perlu tindakan (FR-38), halaman panduan (FR-39) | **Dokumen selesai; kode belum** |

## 2. Aturan Kerja (*Vibe Coding Rules*)

1. **Satu modul per sesi/prompt:** Fokus pada satu modul/endpoint per iterasi agar perubahan mudah ditinjau.
2. **Schema & kontrak sebagai konteks wajib:** Setiap perubahan wajib merujuk `prisma/schema.prisma`, `docs/business-rules.md`, dan `docs/api-contract.md`.
3. **API divalidasi sebelum UI:** Validasi Zod (`src/lib/validators.ts`) dan penegakan RBAC selalu dijalankan di server, bukan hanya disembunyikan di UI (`BR-38`, `BR-44`).
4. **Verifikasi otomatis setiap perubahan:** Jalankan `npm run lint`, `npm run typecheck`, dan `npm run build` sebelum commit.
5. **Wajib paham kode:** Setiap keputusan arsitektur (mis. `jose` HS256 di `api-contract.md` §1.3, rumus KPI di `docs/kpi.md`) didokumentasikan agar dapat dipertanggungjawabkan saat sidang.
