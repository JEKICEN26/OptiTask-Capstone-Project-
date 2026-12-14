# Desain Gate 3 — OptiTask

Sumber kebenaran tampilan. Semua layar di Sprint 2–4 harus mengikuti berkas di
folder ini; kalau implementasi butuh elemen yang belum ada, tambahkan di sini
dulu, baru di kode.

## Isi folder

| Berkas | Kegunaan |
|---|---|
| `optitask-gate3.figcraft` | Berkas desain FigCraft, 11 frame |
| `prototype.html` | Prototipe interaktif, satu berkas, tanpa dependensi |
| `preview/*.png` | Render tiap frame untuk lampiran laporan / TOR |
| `../../tools/design/generate_design.py` | Skrip pembangun berkas FigCraft (bisa dijalankan ulang) |

## Cara membuka

Desain (butuh FigCraft):

```powershell
& "C:\Program Files\ArtCraft\FigCraft\figcraft.exe" `
  "C:\Users\Acer\optitask\docs\design\optitask-gate3.figcraft" --control 7979
```

Prototipe (cukup peramban, klik dua kali berkasnya):

```
docs/design/prototype.html
```

Membangun ulang berkas desain setelah mengubah `generate_design.py`:

```powershell
python tools/design/generate_design.py
```

## Daftar layar

| # | Frame | Ukuran | Catatan |
|---|---|---|---|
| 00 | Design System | 1440×900 | token warna, tipografi, spasi, radius, komponen |
| 01 | Login | 1440×900 | autentikasi, pesan galat umum |
| 02 | Daftar Penugasan | 1440×900 | filter, tabel, panel detail kosong |
| 03 | Detail + Linimasa | 1440×900 | split-screen, linimasa aktivitas, aksi pengesahan |
| 04 | Modal Form | 1440×900 | buat penugasan, dua kolom |
| 05 | Data Referensi | 1440×900 | divisi, jenis, pengguna |
| 06 | Dashboard | 1440×900 | 5 KPI + 4 grafik |
| 07 | Ubah Status | 1440×900 | pemilih status + catatan wajib |
| 08 | Empty / Loading / Error | 1440×900 | tiga keadaan wajib |
| 09 | Mobile · Daftar | 390×860 | satu kolom |
| 10 | Mobile · Detail | 390×860 | aksi menempel di bawah |

## Palet

Warna merek **Indigo** dipakai untuk aksi, tautan, dan navigasi aktif dengan
layout **Modern SaaS Sidebar**. Warna status `PLN` digeser ke Sky (`#0284C7`)
supaya tidak bertabrakan dengan warna merek Indigo.

| Peran | Nilai |
|---|---|
| Merek | `#4F46E5` (hover `#4338CA`, tint `#EEF2FF`, soft `#C7D2FE`) |
| Tinta | `#0F172A` · sekunder `#334155` · redup `#64748B` · samar `#94A3B8` |
| Permukaan | kartu `#FFFFFF` · kanvas `#F8FAFC` · garis `#E2E8F0` · hover `#F1F5F9` |

Status: `NST #94A3B8` · `INT #64748B` · `PLN #0284C7` · `WTG #D97706` ·
`IPR #2563EB` · `HLD #EA580C` · `VRF #7C3AED` · `DON #16A34A` · `CAN #DC2626`.

Token ini juga sudah tertanam di `src/app/globals.css` sebagai CSS variable dan
`--color-*` Tailwind, serta di `src/lib/status.ts` untuk badge. Kalau salah satu
berubah, ubah ketiganya (FigCraft, `globals.css`, `status.ts`) dalam satu commit.

## Prototipe di FigCraft

Alur klik terpasang **di dalam berkas desain**: **17 frame** (11 layar + 6
overlay interaktif search bar & dropdown) dengan **102 hotspot** dan tiga titik
mulai alur (`Alur Utama (Login)`, `Alur Penugasan`, `Alur Mobile`).

| Frame asal | Area klik | Menuju |
|---|---|---|
| 01 Login | tombol `Masuk ke Workspace` | 02 Daftar |
| 02 Daftar | `Penugasan baru` / baris pertama | 04 Modal Form / 03 Detail |
| 02 Daftar | filter search / `Semua divisi` / `Semua status` | Overlay Search / Dropdown |
| 02–06 (Topbar) | `Cari cepat ... ⌘K` | Overlay Quick Search |
| 03 Detail | `Sahkan / Ubah Status` / `Edit Metadata` | 07 Ubah Status / 04 Modal Form |
| 04 Modal Form | `Divisi` / `Jenis` / `PIC` | Overlay Dropdown Divisi / Jenis / PIC |
| 06 Dashboard | 5 Kartu KPI | 02 Daftar / 03 Detail (drill-down) |
| 07 Ubah Status | `Sahkan` / `Batal` | 03 Detail |
| 09 Mobile Daftar | kartu pertama / `+ Baru` / search | 10 Mobile Detail / 04 / Overlay |
| 10 Mobile Detail | `← Penugasan` / `Ubah Status / Sahkan` | 09 / 07 |

Frame **08 Empty / Loading / Error** memiliki tombol `Kembali ke Daftar` dan
berisi 5 rujukan keadaan (Empty, Skeleton, Error, Toast/Banner, Validasi Zod).

Cara menjalankan:

1. Buka `optitask-gate3.figcraft` di FigCraft.
2. `Alt+9` membuka panel Prototype, `Shift+Space` pratinjau mengambang,
   `Alt+Cmd+Enter` presentasi layar penuh.
3. Pilih titik mulai: **Alur Utama (Login)**, **Alur Penugasan**, atau
   **Alur Mobile**.

> `tools/design/generate_design.py` membangun ulang seluruh 17 frame, ikon SVG,
> dan 102 hotspot prototype secara otomatis melalui `figcraft-cli.exe`.

## Prototipe HTML

`prototype.html` memuat data sintetis di dalam berkas (tidak memanggil API),
tujuannya untuk menyepakati perilaku sebelum menulis kode.

Alur yang bisa dicoba:

1. **Masuk** → tombol `Masuk` membuka daftar (40 penugasan sintetis).
2. **Pilih baris** → panel kanan terisi detail + linimasa 4 aktivitas.
3. **Penugasan baru** → modal, simpan menghasilkan kode `ASG-00041`, status `NST`.
4. **Sahkan penyelesaian** (muncul hanya saat status `VRF`) → pilihan dibatasi
   `DON` atau `CAN`, sesuai BR-51.
5. **Ubah status** untuk status lain → `WTG`, `HLD`, `CAN` mewajibkan catatan.
6. **Dashboard** dan **Data Referensi** lewat navigasi atas.
7. **Tombol kanan bawah** mengganti daftar ke keadaan Kosong, Memuat, atau Galat.

Catatan: data di prototipe **tidak** tersimpan dan **tidak** terhubung ke basis
data. Ini tiruan perilaku, bukan aplikasi.

## Referensi Analitik

Butir analitik Gate 3 telah dikunci di [`docs/kpi.md`](../kpi.md) (5 kartu KPI +
rumus eksplisit, 5 dimensi aktif + recurrence → v2, daftar chart, dan laporan periodik).
