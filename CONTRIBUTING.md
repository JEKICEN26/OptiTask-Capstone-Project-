# Panduan Kontribusi & Branching — OptiTask

## Strategi Branch
- `main`: branch stabil siap demo/sidang. Hanya menerima perubahan terverifikasi (`lint`, `typecheck`, `build`).
- `develop`: branch integrasi fitur antar sprint (opsional untuk pengembangan paralel).
- `feat/<nama-modul>`, `fix/<isu>`, `docs/<topik>`, `design/<topik>`: branch kerja sementara dari `main`/`develop`.

## Konvensi Commit (Conventional Commits)
Gunakan format: `<type>(<scope>): <ringkasan singkat>`

- `feat(sprintX): ...` — fitur baru
- `fix(...): ...` — perbaikan bug
- `docs(...): ...` — pembaruan dokumentasi
- `design(...): ...` — desain FigCraft / aset visual
- `chore(...): ...` — konfigurasi, tooling, atau sinkronisasi

## Pemeriksaan Sebelum Commit / Push
```bash
npm run lint
npm run typecheck
npm run build
```
Pastikan tidak ada file `.env` atau data instansi nyata yang ikut ter-commit (*Clean-Room Statement* di `README.md`).
