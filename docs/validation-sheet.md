# Lembar Validasi Kebutuhan — OptiTask

Lembar ini menggantikan 20+ pertanyaan lisan. Narasumber membaca tiap pernyataan, lalu
menandai **Benar / Salah / Tidak tahu**. Satu lembar ≈ 10 menit dan memvalidasi 22 aturan
sekaligus.

**Cara pakai:**

1. Cetak atau buka di layar; isi bersama narasumber, jangan dikirim untuk diisi sendiri.
2. Bacakan pernyataannya apa adanya — kalimat di sini sengaja dibuat awam, tanpa istilah
   teknis. Jangan menjelaskan lebih dulu; penjelasan awal mengarahkan jawaban.
3. **"Tidak tahu" adalah jawaban yang sah dan berharga.** Jangan mendesak. Jawaban itu
   menandai aturan yang belum terverifikasi, bukan kegagalan wawancara.
4. Bila jawabannya **Salah**, tanyakan: *"Kalau begitu, yang benar bagaimana?"* dan catat
   di kolom terakhir.
5. Jangan menyebut nama sistem yang dipakai narasumber, dan jangan mencatat nama
   organisasi (lihat `interview-guide.md` §5).

---

## Bagian A — Struktur Pekerjaan

| # | Pernyataan | Aturan terkait | Dampak jika salah | Jawaban | Catatan / koreksi |
|---|---|---|---|---|---|
| 1 | Sebuah pekerjaan biasanya terdiri dari beberapa langkah yang dicatat terpisah. | Hierarki 2 tingkat | Skema, UI, timeline (4–5 hari) | ☐ B ☐ S ☐ T | |
| 2 | Sebuah pekerjaan biasanya punya **satu** penanggung jawab. | BR-32, BR-35 | Tabel pivot, API, filter, KPI (2–3 hari) | ☐ B ☐ S ☐ T | |
| 3 | Sebuah pekerjaan bisa punya **lebih dari satu** penanggung jawab pada saat bersamaan. | BR-32 | Sama seperti #2 | ☐ B ☐ S ☐ T | |
| 4 | Langkah-langkah dikerjakan berurutan: langkah berikutnya baru dimulai setelah yang sebelumnya selesai. | BR-17, BR-18 | Validasi API, state machine (4–6 jam) | ☐ B ☐ S ☐ T | |
| 5 | Langkah berikutnya **boleh** dimulai walaupun langkah sebelumnya masih menunggu pihak lain. | BR-18 | Aturan pemblokiran (2 jam) | ☐ B ☐ S ☐ T | |
| 6 | Sebuah langkah tidak boleh dinyatakan selesai kalau langkah sebelumnya belum selesai. | BR-17 | Validasi penyelesaian (4 jam) | ☐ B ☐ S ☐ T | |

## Bagian B — Status dan Penyelesaian

| # | Pernyataan | Aturan terkait | Dampak jika salah | Jawaban | Catatan / koreksi |
|---|---|---|---|---|---|
| 7 | Tahapan yang dipakai: belum mulai, diinisiasi, direncanakan, menunggu, dikerjakan, ditahan, selesai, dibatalkan. | BR-12 | Daftar status, warna, KPI (4 jam) | ☐ B ☐ S ☐ T | |
| 8 | Ada tahapan lain yang belum disebut di #7. | BR-12 | Status kesembilan (4 jam) | ☐ B ☐ S ☐ T | |
| 9 | Kalau semua langkah sudah selesai, pekerjaan induknya **otomatis** dianggap selesai. | BR-20 | Alur penutupan (4 jam) | ☐ B ☐ S ☐ T | |
| 10 | Pekerjaan induk harus **ditutup secara formal** oleh atasan, tidak otomatis. | BR-20 | Status tambahan "menunggu verifikasi" (1 hari) | ☐ B ☐ S ☐ T | |
| 11 | Pekerjaan yang sudah selesai **boleh dibuka kembali** bila ada koreksi. | BR-16 | Jalur koreksi (4 jam) | ☐ B ☐ S ☐ T | |
| 12 | Pekerjaan yang dibatalkan tetap tersimpan sebagai riwayat, tidak dihapus. | BR-23, BR-25 | Semantik pembatalan (1 hari) | ☐ B ☐ S ☐ T | |

## Bagian C — Data yang Disimpan

| # | Pernyataan | Aturan terkait | Dampak jika salah | Jawaban | Catatan / koreksi |
|---|---|---|---|---|---|
| 13 | Setiap pekerjaan **wajib** punya tenggat waktu. | BR-32, BR-34 | Kolom nullable, filter (3 jam) | ☐ B ☐ S ☐ T | |
| 14 | Ada pekerjaan yang **tidak** punya tenggat waktu. | BR-32 | Sama seperti #13 | ☐ B ☐ S ☐ T | |
| 15 | Data yang dihapus tidak boleh hilang permanen — cukup disembunyikan dari daftar. | BR-25, BR-26 | Semantik penghapusan (1 hari) | ☐ B ☐ S ☐ T | |
| 16 | Ada pekerjaan yang **berulang rutin** (harian / mingguan / bulanan). | BR-37 | Master recurrence (1 hari) | ☐ B ☐ S ☐ T | |
| 17 | Jenis pekerjaan perlu dibedakan (mis. proyek, operasional, permintaan layanan). | Assignment Type | Master data, filter (4 jam) | ☐ B ☐ S ☐ T | |

## Bagian D — Hak Akses

| # | Pernyataan | Aturan terkait | Dampak jika salah | Jawaban | Catatan / koreksi |
|---|---|---|---|---|---|
| 18 | Orang yang ditugaskan boleh mengubah status **langkahnya sendiri**. | RBAC H.1 | Matriks izin, middleware (1 hari) | ☐ B ☐ S ☐ T | |
| 19 | Hanya atasan/koordinator yang boleh mengubah status **pekerjaan induk**. | RBAC H.1 | Sama seperti #18 | ☐ B ☐ S ☐ T | |
| 20 | Staf biasa **tidak boleh** melihat pekerjaan divisi lain. | RBAC H.1, BR-45 | Cakupan query (1 hari) | ☐ B ☐ S ☐ T | |

## Bagian E — Yang Ingin Dilaporkan

| # | Pernyataan | Aturan terkait | Dampak jika salah | Jawaban | Catatan / koreksi |
|---|---|---|---|---|---|
| 21 | Yang paling sering ditanyakan: berapa yang terlambat, berapa yang selesai, siapa yang paling banyak bebannya. | BR-39, BR-42, BR-43 | Pilihan KPI dashboard (1 hari) | ☐ B ☐ S ☐ T | |
| 22 | Perlu diketahui berapa lama rata-rata sebuah pekerjaan selesai, dari dibuat sampai selesai. | BR-40 | Definisi cycle time (3 jam) | ☐ B ☐ S ☐ T | |

---

## Rekap Hasil

| Hasil | Arti | Tindakan |
|---|---|---|
| **Benar** | Aturan terkonfirmasi | Tidak ada perubahan; aturan tetap di `business-rules.md` |
| **Salah** | Aturan tidak sesuai kenyataan | Revisi baris aturan terkait, lalu perbarui test case yang merujuknya |
| **Tidak tahu** | Narasumber tidak berwenang atau belum pernah mengalami | Tandai aturan sebagai asumsi belum terverifikasi; cari sumber lain atau nyatakan di TOR bagian Asumsi |
| **Kosong** | Belum ditanyakan | Jangan dianggap benar |

| Ringkasan | Jumlah |
|---|---|
| Pernyataan | 22 |
| Benar | |
| Salah | |
| Tidak tahu | |
| Kosong | |

## Catatan Sesi

- Tanggal:
- Narasumber: **N___** (samarkan — lihat §5 `interview-guide.md`)
- Jenis organisasi:
- Peran:
- Durasi:
- Hal paling mengejutkan dari sesi ini:

## Setelah Sesi

1. Setiap jawaban **Salah** → buka `business-rules.md`, revisi aturannya, dan periksa apakah ada test case di `testing/test-plan.md` yang merujuk aturan itu.
2. Setiap jawaban **Tidak tahu** → tambahkan ke daftar asumsi di `business-rules.md` bagian J.
3. Isi tabel pelacakan temuan di `interview-guide.md` §7.
4. Commit dengan pesan yang menyebut lembar ini, mis. `docs(gate1): validate business rules against N-1 interview`.
