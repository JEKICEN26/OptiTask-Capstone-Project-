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

Warna merek **teal** dipakai untuk aksi, tautan, dan navigasi aktif. Warna
status sengaja **tidak memakai teal** supaya tombol tidak tertukar dengan
penanda status.

| Peran | Nilai |
|---|---|
| Merek | `#0F766E` (hover `#115E59`, tint `#ECFDF5`, soft `#99F6E4`) |
| Tinta | `#0F172A` · sekunder `#334155` · redup `#64748B` · samar `#94A3B8` |
| Permukaan | kartu `#FFFFFF` · kanvas `#F6F8FA` · garis `#E4E9F0` · hover `#F1F5F9` |

Status: `NST #94A3B8` · `INT #64748B` · `PLN #6366F1` · `WTG #F59E0B` ·
`IPR #2563EB` · `HLD #EA580C` · `VRF #7C3AED` · `DON #16A34A` · `CAN #DC2626`.

Token ini juga sudah tertanam di `src/app/globals.css` sebagai CSS variable dan
`--color-*` Tailwind, serta di `src/lib/status.ts` untuk badge. Kalau salah satu
berubah, ubah ketiganya (FigCraft, `globals.css`, `status.ts`) dalam satu commit.

## Prototipe di FigCraft

Alur klik terpasang **di dalam berkas desain**, bukan hanya di HTML: 22 hotspot
transparan dengan interaksi `onClick → Navigate` dan tiga titik mulai alur.

| Frame asal | Area klik | Menuju |
|---|---|---|
| 01 Login | tombol `Masuk` | 02 Daftar |
| 02 Daftar | `Penugasan baru` | 04 Modal Form |
| 02 Daftar | baris tabel pertama | 03 Detail |
| 02 Daftar | nav `Data Referensi` / `Dashboard` | 05 / 06 |
| 03 Detail | `Sahkan penyelesaian (VRF → DON)` | 07 Ubah Status |
| 03 Detail | nav `Penugasan` / `Data Referensi` / `Dashboard` | 02 / 05 / 06 |
| 04 Modal Form | `Simpan` / `Batal` | 02 Daftar |
| 05 Data Referensi | nav `Penugasan` / `Dashboard` | 02 / 06 |
| 06 Dashboard | nav `Penugasan` / `Data Referensi` | 02 / 05 |
| 07 Ubah Status | `Simpan` / `Batal` | 03 Detail |
| 09 Mobile Daftar | kartu pertama / `+ Baru` | 10 Mobile Detail / 04 |
| 10 Mobile Detail | `← Penugasan` / `Sahkan penyelesaian` | 09 / 07 |

Frame **08 Empty / Loading / Error** sengaja tanpa tautan: ia rujukan keadaan,
bukan layar yang dicapai lewat klik.

Cara menjalankan:

1. Buka `optitask-gate3.figcraft` di FigCraft.
2. `Alt+9` membuka panel Prototype, `Shift+Space` pratinjau mengambang,
   `Alt+Cmd+Enter` presentasi layar penuh.
3. Pilih titik mulai: **Alur utama** (Login), **Alur penugasan** (Daftar),
   **Alur mobile** (Mobile Daftar).

> Hotspot dinamai `hotspot · …` dengan opasitas 0. Jangan dihapus saat merapikan
> kanvas — tautan prototipe ikut hilang.

`tools/design/generate_design.py` hanya membangun frame dan isinya. Menjalankan
ulang skrip itu menimpa berkas dan **menghapus seluruh tautan prototipe**;
pasang ulang lewat panel Prototype mengikuti tabel di atas.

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

## Yang belum diputuskan

Lima butir Gate 3 masih terbuka dan sengaja tidak dikarang di sini:

- rumus eksplisit tiap KPI (butuh kesepakatan definisi "terlambat");
- dimensi analitik yang boleh difilter (divisi, PIC, jenis, status, periode);
- daftar final grafik beserta query-nya;
- ambang jumlah baris sebelum paginasi server-side;
- keputusan cetak / ekspor (belum masuk v1).
