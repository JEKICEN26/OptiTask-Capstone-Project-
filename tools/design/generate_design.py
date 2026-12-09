#!/usr/bin/env python3
"""
Membangun file desain Gate 3 OptiTask untuk FigCraft.

Jalankan dari akar repo:
    python tools/design/generate_design.py

Menghasilkan docs/design/gate3-optitask.figcraft lewat figcraft-cli (dua tahap:
frame dulu untuk mendapat id, lalu isi tiap frame).
"""
from __future__ import annotations

import json
import os
import shutil
import subprocess
import sys

CLI = r"C:\Program Files\ArtCraft\FigCraft\figcraft-cli.exe"
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
OUT = os.path.join(ROOT, "docs", "design", "gate3-optitask.figcraft")
TMP = os.path.join(ROOT, "docs", "design", ".build")

# ---------------------------------------------------------------- palet v2
C = {
    # merek
    "brand": "#0F766E", "brandDeep": "#115E59", "brandTint": "#ECFDF5", "brandSoft": "#99F6E4",
    # tinta & permukaan
    "ink": "#0F172A", "ink2": "#334155", "muted": "#64748B", "faint": "#94A3B8",
    "surface": "#FFFFFF", "canvas": "#F6F8FA", "line": "#E4E9F0", "hover": "#F1F5F9",
    # status (teal sengaja tidak dipakai di status agar tidak bertabrakan dengan merek)
    "NST": "#94A3B8", "INT": "#64748B", "PLN": "#6366F1", "WTG": "#F59E0B", "IPR": "#2563EB",
    "HLD": "#EA580C", "VRF": "#7C3AED", "DON": "#16A34A", "CAN": "#DC2626",
}

STATUS = [
    ("NST", "Belum mulai"), ("INT", "Diinisiasi"), ("PLN", "Direncanakan"),
    ("WTG", "Menunggu"), ("IPR", "Dikerjakan"), ("HLD", "Ditahan"),
    ("VRF", "Menunggu verifikasi"), ("DON", "Selesai"), ("CAN", "Dibatalkan"),
]

cmds: list[dict] = []


def rect(p, x, y, w, h, fill=None, r=0, stroke=None, opacity=None, name=None):
    props: dict = {"cornerRadius": r}
    if fill:
        props["fill"] = fill
    if stroke:
        props["stroke"] = stroke
        props["strokeWeight"] = 1
    if opacity is not None:
        props["opacity"] = opacity
    node = {"type": "rectangle", "x": x, "y": y, "width": w, "height": h, "parent": p, "props": props}
    if name:
        node["name"] = name
    cmds.append({"command": "node.create", "params": node})


def txt(p, x, y, s, size=14, color=None, w=None, bold=False, name=None):
    props: dict = {"fontSize": size, "fill": color or C["ink"]}
    if bold:
        props["fontStyle"] = "Bold"
    node = {"type": "text", "x": x, "y": y, "text": s, "parent": p, "props": props}
    if w:
        node["width"] = w
    if name:
        node["name"] = name
    cmds.append({"command": "node.create", "params": node})


def hr(p, x, y, w, color=None):
    rect(p, x, y, w, 1, fill=color or C["line"])


def badge(p, x, y, code, label=None, dot=True):
    """Badge status: titik + kode + label (WCAG 1.4.1)."""
    label = label or dict(STATUS)[code]
    w = 26 + (len(code) * 7) + 8 + (len(label) * 6)
    rect(p, x, y, w, 24, C["surface"], r=12, stroke=C["line"])
    if dot:
        rect(p, x + 10, y + 8, 8, 8, C[code], r=4)
    txt(p, x + 24, y + 5, code, 10, C["ink"], bold=True)
    txt(p, x + 24 + len(code) * 7 + 6, y + 5, label, 10, C["muted"])
    return w


def navbar(p, active="", w=1440):
    rect(p, 0, 0, w, 64, C["surface"])
    hr(p, 0, 63, w)
    rect(p, 28, 20, 24, 24, C["brand"], r=7)
    txt(p, 60, 22, "OptiTask", 15, C["ink"], bold=True)
    for i, (nm, key) in enumerate([("Penugasan", "penugasan"), ("Data Referensi", "master"), ("Dashboard", "dash")]):
        x = 160 + i * 128
        on = active == key
        txt(p, x, 24, nm, 13, C["brand"] if on else C["muted"], bold=on)
        if on:
            rect(p, x, 58, len(nm) * 7, 3, C["brand"], r=2)
    rect(p, w - 132, 16, 104, 32, C["canvas"], r=16)
    rect(p, w - 124, 22, 20, 20, C["brandSoft"], r=10)
    txt(p, w - 118, 25, "A", 11, C["brandDeep"], bold=True)
    txt(p, w - 98, 25, "Ayu P.", 12, C["ink2"])


def annotation(p, s, w=1440, y=852):
    rect(p, 0, y - 10, w, 48, C["brandTint"])
    rect(p, 0, y - 10, 3, 48, C["brand"])
    txt(p, 20, y + 2, s, 12, C["brandDeep"], w=w - 40)


# ================================================================ FRAME 00 — tokens
def frame_tokens(F):
    cmds.append({"command": "node.set", "params": {"id": F, "fill": C["surface"]}})
    txt(F, 48, 40, "OptiTask", 30, C["ink"], bold=True)
    txt(F, 48, 82, "Design System · Gate 3 — token warna, tipografi, spasi, komponen", 13, C["muted"])

    # merek
    txt(F, 48, 132, "WARNA MEREK", 11, C["muted"], bold=True)
    for i, (nm, hexv, use) in enumerate([
        ("brand", C["brand"], "Aksi utama, tautan, navigasi aktif"),
        ("brandDeep", C["brandDeep"], "Hover & teks di atas tint"),
        ("brandTint", C["brandTint"], "Latar anotasi & highlight"),
        ("brandSoft", C["brandSoft"], "Avatar, chip lembut"),
    ]):
        x = 48 + i * 336
        rect(F, x, 156, 320, 56, hexv, r=10, stroke=C["line"])
        txt(F, x, 222, nm.upper(), 11, C["ink"], bold=True)
        txt(F, x, 238, hexv, 10, C["muted"])
        txt(F, x, 254, use, 10, C["faint"], w=320)

    # status
    txt(F, 48, 292, "WARNA STATUS (9) — tidak memakai teal agar tidak bertabrakan dengan merek", 11, C["muted"], bold=True)
    for i, (code, label) in enumerate(STATUS):
        cx = 48 + (i % 3) * 216
        cy = 316 + (i // 3) * 84
        rect(F, cx, cy, 200, 44, C[code], r=8)
        txt(F, cx, cy + 50, code, 11, C["ink"], bold=True)
        txt(F, cx + 40, cy + 50, label, 11, C["muted"])

    # netral
    txt(F, 48, 588, "NETRAL & PERMUKAAN", 11, C["muted"], bold=True)
    for i, (nm, hexv, use) in enumerate([
        ("ink", C["ink"], "Teks utama"), ("ink2", C["ink2"], "Teks kuat"),
        ("muted", C["muted"], "Teks sekunder"), ("faint", C["faint"], "Placeholder"),
        ("line", C["line"], "Garis"), ("canvas", C["canvas"], "Latar aplikasi"),
        ("hover", C["hover"], "Baris hover"), ("surface", C["surface"], "Kartu"),
    ]):
        x = 48 + (i % 4) * 164
        y = 612 + (i // 4) * 78
        rect(F, x, y, 148, 42, hexv, r=8, stroke=C["line"])
        txt(F, x, y + 48, nm.upper(), 10, C["ink"], bold=True)
        txt(F, x, y + 62, use, 9, C["faint"])

    # tipografi
    txt(F, 748, 132, "TIPOGRAFI", 11, C["muted"], bold=True)
    for i, (nm, spec, use) in enumerate([
        ("Display", "28 / 600", "Judul halaman"), ("H1", "20 / 600", "Judul panel"),
        ("H2", "16 / 600", "Sub-bagian"), ("Body", "14 / 400", "Isi & tabel"),
        ("Small", "12 / 400", "Metadata"), ("Mono", "12 / 400", "Kode ASG / ACT"),
    ]):
        y = 156 + i * 44
        txt(F, 748, y, nm, 15 if i < 3 else 13, C["ink"], bold=i < 3)
        txt(F, 848, y + 2, spec, 11, C["ink2"], bold=True)
        txt(F, 930, y + 2, use, 11, C["faint"])

    # spasi
    txt(F, 748, 440, "SPASI — SKALA 4 PX", 11, C["muted"], bold=True)
    for i, sp in enumerate([4, 8, 12, 16, 24, 32, 48]):
        bx = 748 + i * 86
        rect(F, bx, 464, sp * 2, 22, C["brand"], r=3)
        txt(F, bx, 492, str(sp), 10, C["faint"])

    # radius
    txt(F, 748, 528, "RADIUS", 11, C["muted"], bold=True)
    for i, r in enumerate([4, 6, 8, 12]):
        rx = 748 + i * 88
        rect(F, rx, 552, 60, 60, C["brandTint"], r=r, stroke=C["brandSoft"])
        txt(F, rx, 618, str(r), 10, C["faint"])

    # komponen
    txt(F, 748, 660, "KOMPONEN", 11, C["muted"], bold=True)
    rect(F, 748, 684, 156, 40, C["brand"], r=8)
    txt(F, 748, 696, "Penugasan baru", 13, "#FFFFFF", w=156, bold=True)
    rect(F, 918, 684, 96, 40, C["surface"], r=8, stroke=C["line"])
    txt(F, 918, 696, "Batal", 13, C["ink2"], w=96)
    rect(F, 748, 738, 266, 40, C["surface"], r=8, stroke=C["line"])
    txt(F, 762, 750, "Cari kode, judul, catatan", 13, C["faint"])
    badge(F, 748, 794, "IPR")
    badge(F, 872, 794, "VRF")
    badge(F, 1010, 794, "DON")

    # aturan
    rect(F, 48, 700, 632, 132, C["brandTint"], r=10)
    txt(F, 68, 716, "ATURAN PEMAKAIAN", 11, C["brandDeep"], bold=True)
    for i, s in enumerate([
        "Status selalu teks + warna, tidak pernah warna saja (WCAG 1.4.1 / NFR-22).",
        "Kontras teks minimal 4.5:1 (WCAG 1.4.3 / NFR-21).",
        "Teal = merek. Warna status tidak boleh dipakai untuk tombol atau tautan.",
        "Merah hanya untuk terlambat / dibatalkan.",
    ]):
        txt(F, 68, 738 + i * 22, "· " + s, 11, C["ink2"], w=600)


# ================================================================ FRAME 01 — login
def frame_login(F):
    cmds.append({"command": "node.set", "params": {"id": F, "fill": C["canvas"]}})
    rect(F, 0, 0, 1440, 8, C["brand"])
    rect(F, 510, 196, 420, 420, C["surface"], r=16, stroke=C["line"])
    rect(F, 550, 236, 32, 32, C["brand"], r=9)
    txt(F, 594, 240, "OptiTask", 18, C["ink"], bold=True)
    txt(F, 550, 292, "Masuk ke akun Anda", 22, C["ink"], bold=True)
    txt(F, 550, 324, "Gunakan akun yang diberikan Admin divisi.", 13, C["muted"])

    txt(F, 550, 366, "E-mail", 11, C["ink"], bold=True)
    rect(F, 550, 388, 340, 44, C["surface"], r=8, stroke=C["line"])
    txt(F, 564, 400, "nama@example.com", 13, C["faint"])
    txt(F, 550, 450, "Kata sandi", 11, C["ink"], bold=True)
    rect(F, 550, 472, 340, 44, C["surface"], r=8, stroke=C["line"])
    txt(F, 564, 484, "••••••••••", 13, C["faint"])

    rect(F, 550, 540, 340, 46, C["brand"], r=8)
    txt(F, 550, 553, "Masuk", 14, "#FFFFFF", w=340, bold=True)
    txt(F, 550, 600, "Lupa kata sandi? Hubungi Admin divisi.", 12, C["muted"])
    annotation(F, "Galat memakai pesan umum; 5 percobaan/menit per IP (NFR-13). Sesi 8 jam idle, 24 jam absolut.")


# ================================================================ FRAME 02 — daftar
def frame_list(F):
    cmds.append({"command": "node.set", "params": {"id": F, "fill": C["canvas"]}})
    navbar(F, "penugasan")
    txt(F, 32, 92, "Penugasan", 24, C["ink"], bold=True)
    txt(F, 32, 126, "40 penugasan · masuk sebagai Ayu Prameswari (ADMIN)", 13, C["muted"])
    rect(F, 1232, 92, 176, 42, C["brand"], r=8)
    txt(F, 1232, 105, "Penugasan baru", 13, "#FFFFFF", w=176, bold=True)

    rect(F, 32, 164, 1376, 66, C["surface"], r=10, stroke=C["line"])
    rect(F, 46, 181, 452, 34, C["canvas"], r=8)
    txt(F, 60, 190, "Cari kode, judul, catatan", 12, C["faint"])
    rect(F, 510, 181, 212, 34, C["surface"], r=8, stroke=C["line"])
    txt(F, 524, 190, "Semua divisi", 12, C["ink2"])
    rect(F, 734, 181, 212, 34, C["surface"], r=8, stroke=C["line"])
    txt(F, 748, 190, "Semua status", 12, C["ink2"])
    rect(F, 958, 181, 112, 34, C["brand"], r=8)
    txt(F, 958, 190, "Terapkan", 12, "#FFFFFF", w=112, bold=True)
    rect(F, 1082, 181, 84, 34, C["surface"], r=8, stroke=C["line"])
    txt(F, 1082, 190, "Reset", 12, C["ink2"], w=84)

    # tabel
    rect(F, 32, 246, 932, 592, C["surface"], r=10, stroke=C["line"])
    rect(F, 32, 246, 932, 40, C["hover"], r=10)
    for nm, x, w in [("KODE", 48, 110), ("JUDUL", 172, 280), ("DIVISI", 468, 150), ("PIC", 628, 130), ("STATUS", 772, 130)]:
        txt(F, x, 258, nm, 10, C["muted"], w=w, bold=True)
    for i in range(7):
        ry = 286 + i * 72
        hr(F, 32, ry + 72, 932)
        txt(F, 48, ry + 16, f"ASG-000{i + 1:02d}", 11, C["ink2"])
        txt(F, 172, ry + 12, ["Migrasi layanan berkas", "Penyusunan prosedur pencadangan",
                              "Perbaikan integrasi antrean", "Penyusunan katalog layanan",
                              "Peninjauan hak akses", "Pembaruan sertifikat", "Penataan jaringan"][i], 12, C["ink"], w=280)
        txt(F, 172, ry + 32, "Proyek · 3 aktivitas", 10, C["faint"])
        txt(F, 468, ry + 16, ["IT Infra", "App Dev", "IT Gov", "IT Security", "Service Desk", "IT Infra", "App Dev"][i], 11, C["muted"])
        txt(F, 628, ry + 16, ["Damar P.", "Farah N.", "Gita L.", "Hendra W.", "Elang S.", "Damar P.", "Citra H."][i], 11, C["muted"])
        badge(F, 772, ry + 14, ["IPR", "VRF", "PLN", "NST", "WTG", "DON", "CAN"][i])
    txt(F, 48, 800, "Halaman 1 dari 2", 11, C["faint"])
    rect(F, 860, 794, 92, 28, C["surface"], r=6, stroke=C["line"])
    txt(F, 860, 800, "Berikutnya", 11, C["ink2"], w=92)

    # panel detail kosong
    rect(F, 984, 246, 424, 592, C["surface"], r=10, stroke=C["line"])
    rect(F, 1004, 266, 384, 92, C["brandTint"], r=8)
    txt(F, 1024, 296, "Pilih satu penugasan", 13, C["brandDeep"], bold=True)
    txt(F, 1024, 318, "Detail dan linimasa muncul di sini.", 11, C["brandDeep"])
    annotation(F, "Cakupan baris mengikuti peran (BR-54). Filter memakai GET sehingga bisa dibagikan lewat URL.")


# ================================================================ FRAME 03 — detail
def frame_detail(F):
    cmds.append({"command": "node.set", "params": {"id": F, "fill": C["canvas"]}})
    navbar(F, "penugasan")
    rect(F, 32, 92, 660, 748, C["surface"], r=10, stroke=C["line"])
    rect(F, 32, 92, 660, 40, C["hover"], r=10)
    for nm, x, w in [("KODE", 48, 110), ("JUDUL", 172, 200), ("STATUS", 400, 120), ("TENGGAT", 540, 110)]:
        txt(F, x, 104, nm, 10, C["muted"], w=w, bold=True)
    for i in range(7):
        ry = 132 + i * 70
        hr(F, 32, ry + 70, 660)
        txt(F, 48, ry + 14, f"ASG-000{i + 12:02d}", 11, C["ink2"])
        txt(F, 172, ry + 12, "Migrasi layanan berkas", 12, C["ink"], w=200)
        badge(F, 400, ry + 10, ["VRF", "IPR", "DON", "PLN", "WTG", "NST", "CAN"][i])
        txt(F, 540, ry + 14, "2026-12-08", 11, C["muted"])

    rect(F, 716, 92, 692, 748, C["surface"], r=10, stroke=C["line"])
    txt(F, 740, 116, "ASG-00012", 11, C["muted"])
    txt(F, 740, 136, "Migrasi layanan berkas ke penyimpanan terpusat", 18, C["ink"], w=620, bold=True)
    badge(F, 740, 184, "VRF")
    rect(F, 884, 184, 92, 24, C["surface"], r=12, stroke="#FCA5A5")
    txt(F, 896, 189, "TERLAMBAT", 9, C["CAN"], bold=True)

    for i, (k, v) in enumerate([("Divisi", "IT Infrastructure"), ("Jenis", "Proyek"),
                                ("PIC utama", "Damar Prakoso"), ("Tenggat", "2026-12-08")]):
        txt(F, 740 + (i % 2) * 300, 228 + (i // 2) * 42, k, 10, C["faint"])
        txt(F, 740 + (i % 2) * 300, 244 + (i // 2) * 42, v, 13, C["ink"])

    txt(F, 740, 320, "AKTIVITAS (4) · LINIMASA", 10, C["muted"], bold=True)
    steps = [("1", "Penyiapan dokumen teknis", "DON", "Damar Prakoso"),
             ("2", "Koordinasi dengan unit terkait", "DON", "Elang Saputra"),
             ("3", "Pelaksanaan pemindahan data", "IPR", "Farah Nadhira"),
             ("4", "Pengujian hasil", "NST", "Damar Prakoso")]
    for i, (seq, label, st, pic) in enumerate(steps):
        sy = 348 + i * 88
        if i < len(steps) - 1:
            rect(F, 751, sy + 26, 2, 66, C["line"])
        rect(F, 742, sy + 8, 24, 24, C["surface"], r=12, stroke=C[st])
        txt(F, 748, sy + 13, seq, 11, C[st], bold=True)
        txt(F, 782, sy + 8, label, 13, C["ink"], w=380)
        txt(F, 782, sy + 28, pic, 11, C["faint"])
        badge(F, 1168, sy + 8, st)

    rect(F, 740, 742, 620, 44, C["brand"], r=8)
    txt(F, 740, 755, "Sahkan penyelesaian (VRF → DON)", 13, "#FFFFFF", w=620, bold=True)
    annotation(F, "Pengesahan hanya Manager/Admin (BR-51). Langkah berikutnya boleh IPR walau pendahulu WTG, tetapi tidak boleh DON (BR-17/18).")


# ================================================================ FRAME 04 — modal form
def frame_form(F):
    cmds.append({"command": "node.set", "params": {"id": F, "fill": C["canvas"]}})
    navbar(F, "penugasan")
    txt(F, 32, 92, "Penugasan", 24, C["ink"], bold=True)
    rect(F, 0, 64, 1440, 836, C["ink"], opacity=0.4, name="overlay")
    rect(F, 360, 110, 720, 660, C["surface"], r=14)
    txt(F, 392, 138, "Penugasan baru", 20, C["ink"], bold=True)
    txt(F, 392, 168, "Kode ASG dibuat otomatis setelah tersimpan.", 12, C["muted"])
    hr(F, 392, 198, 656)

    fields = [("Judul", 0, 0, 656, 40), ("Divisi", 0, 1, 318, 40), ("Jenis", 338, 1, 318, 40),
              ("PIC utama", 0, 2, 318, 40), ("Tenggat", 338, 2, 318, 40),
              ("Anggota (opsional)", 0, 3, 656, 64), ("Catatan", 0, 4, 656, 56)]
    for label, col, row, w, h in fields:
        fy = 216 + row * 92
        txt(F, 392 + col * 338, fy, label, 11, C["ink"], bold=True)
        rect(F, 392 + col * 338, fy + 20, w, h, C["surface"], r=8, stroke=C["line"])
        if label == "Judul":
            txt(F, 404, fy + 32, "Migrasi layanan berkas ke penyimpanan terpusat", 12, C["ink"])
        elif label == "Anggota (opsional)":
            txt(F, 404, fy + 32, "Tahan Ctrl untuk memilih lebih dari satu", 11, C["faint"])
        elif label == "Tenggat":
            txt(F, 404, fy + 32, "2026-12-31", 12, C["ink"])

    rect(F, 872, 706, 84, 38, C["surface"], r=8, stroke=C["line"])
    txt(F, 872, 717, "Batal", 12, C["ink2"], w=84)
    rect(F, 968, 706, 100, 38, C["brand"], r=8)
    txt(F, 968, 717, "Simpan", 12, "#FFFFFF", w=100, bold=True)
    annotation(F, "Dua kolom di atas daftar, tanpa pindah halaman. Galat tampil per field; tenggat tidak boleh lampau saat membuat (BR-34).")


# ================================================================ FRAME 05 — master
def frame_master(F):
    cmds.append({"command": "node.set", "params": {"id": F, "fill": C["canvas"]}})
    navbar(F, "master")
    txt(F, 32, 92, "Data Referensi", 24, C["ink"], bold=True)
    txt(F, 32, 126, "Divisi, jenis penugasan, dan pengguna. Hanya Admin yang dapat menambah data.", 13, C["muted"])

    for i, (title, rows) in enumerate([("DIVISI (5)", 5), ("JENIS PENUGASAN (3)", 3)]):
        x = 32 + i * 700
        rect(F, x, 164, 676, 316, C["surface"], r=10, stroke=C["line"])
        txt(F, x + 20, 182, title, 10, C["muted"], bold=True)
        for r in range(rows):
            ry = 210 + r * 44
            hr(F, x, ry + 40, 676)
            txt(F, x + 20, ry + 12, ["IT Infrastructure", "Application Development", "IT Governance",
                                     "IT Security", "Service Desk"][r] if i == 0 else
                ["Proyek", "Operasional", "Permintaan Layanan"][r], 12, C["ink"])
            txt(F, x + 460, ry + 13, "3 pengguna · 12 penugasan" if i == 0 else "18 penugasan", 10, C["faint"])
        rect(F, x + 20, 424, 500, 36, C["surface"], r=8, stroke=C["line"])
        txt(F, x + 34, 434, "Nama baru", 12, C["faint"])
        rect(F, x + 532, 424, 124, 36, C["brand"], r=8)
        txt(F, x + 532, 434, "Tambah", 12, "#FFFFFF", w=124, bold=True)

    rect(F, 32, 500, 1376, 340, C["surface"], r=10, stroke=C["line"])
    txt(F, 52, 518, "PENGGUNA (8)", 10, C["muted"], bold=True)
    rect(F, 32, 542, 1376, 36, C["hover"])
    for nm, x in [("NAMA", 52), ("E-MAIL", 300), ("PERAN", 620), ("DIVISI", 780), ("STATUS", 1060)]:
        txt(F, x, 552, nm, 10, C["muted"], bold=True)
    people = [("Ayu Prameswari", "ADMIN", "Application Development"), ("Bagas Nurwanto", "MANAGER", "IT Infrastructure"),
              ("Citra Halimah", "MANAGER", "Application Development"), ("Damar Prakoso", "PIC", "IT Infrastructure"),
              ("Elang Saputra", "PIC", "IT Infrastructure"), ("Farah Nadhira", "PIC", "Application Development")]
    for r, (nm, role, div) in enumerate(people):
        ry = 578 + r * 40
        hr(F, 32, ry + 36, 1376)
        txt(F, 52, ry + 12, nm, 12, C["ink"])
        txt(F, 300, ry + 12, nm.split()[0].lower() + "@example.com", 11, C["muted"])
        txt(F, 620, ry + 12, role, 11, C["ink2"])
        txt(F, 780, ry + 12, div, 11, C["muted"])
        rect(F, 1060, ry + 10, 64, 20, C["brandTint"], r=10)
        txt(F, 1070, ry + 13, "aktif", 10, C["brandDeep"])
    annotation(F, "Tanpa hapus permanen: nonaktifkan (BR-25). Data nonaktif hilang dari dropdown pembuatan baru (BR-30).")


# ================================================================ FRAME 06 — dashboard
def frame_dash(F):
    cmds.append({"command": "node.set", "params": {"id": F, "fill": C["canvas"]}})
    navbar(F, "dash")
    txt(F, 32, 92, "Dashboard", 24, C["ink"], bold=True)
    txt(F, 32, 126, "Ringkasan progres · data sintetis · per 9 Desember 2026", 13, C["muted"])

    kpis = [("TOTAL AKTIF", "32", C["ink"]), ("DIKERJAKAN", "18", C["IPR"]), ("TERLAMBAT", "6", C["CAN"]),
            ("MENUNGGU VERIFIKASI", "3", C["VRF"]), ("SELESAI BULAN INI", "7", C["DON"])]
    for i, (label, val, col) in enumerate(kpis):
        x = 32 + i * 276
        rect(F, x, 164, 260, 108, C["surface"], r=12, stroke=C["line"])
        rect(F, x, 164, 4, 108, col, r=2)
        txt(F, x + 20, 184, label, 9, C["muted"], bold=True)
        txt(F, x + 20, 204, val, 32, col, bold=True)
        txt(F, x + 20, 244, "klik untuk memfilter daftar", 10, C["faint"])

    rect(F, 32, 296, 900, 268, C["surface"], r=12, stroke=C["line"])
    txt(F, 52, 314, "Tren penyelesaian per bulan", 13, C["ink"], bold=True)
    txt(F, 52, 334, "jumlah penugasan berstatus DON", 10, C["faint"])
    heights = [40, 62, 48, 84, 70, 96]
    for i, h in enumerate(heights):
        bx = 72 + i * 92
        rect(F, bx, 520 - h, 56, h, C["brand"], r=6)
        txt(F, bx, 528, ["Jul", "Agu", "Sep", "Okt", "Nov", "Des"][i], 10, C["faint"])

    rect(F, 956, 296, 452, 268, C["surface"], r=12, stroke=C["line"])
    txt(F, 976, 314, "Sebaran status", 13, C["ink"], bold=True)
    dist = [("IPR", 18), ("DON", 7), ("VRF", 3), ("CAN", 3), ("PLN", 2), ("NST", 2), ("HLD", 2), ("WTG", 1)]
    for i, (code, n) in enumerate(dist):
        y = 344 + i * 26
        txt(F, 976, y, code, 10, C["ink2"], bold=True)
        rect(F, 1016, y + 3, n * 18, 12, C[code], r=3)
        txt(F, 1016 + n * 18 + 8, y, str(n), 10, C["faint"])

    rect(F, 32, 584, 660, 256, C["surface"], r=12, stroke=C["line"])
    txt(F, 52, 602, "Beban per PIC", 13, C["ink"], bold=True)
    txt(F, 52, 622, "aktivitas aktif yang belum selesai", 10, C["faint"])
    for i, (nm, n) in enumerate([("Farah N.", 9), ("Damar P.", 7), ("Elang S.", 6), ("Gita L.", 4), ("Hendra W.", 3)]):
        y = 650 + i * 36
        txt(F, 52, y, nm, 11, C["ink2"])
        rect(F, 150, y + 2, n * 44, 14, C["brandSoft"], r=7)
        txt(F, 158 + n * 44, y, str(n), 10, C["faint"])

    rect(F, 716, 584, 692, 256, C["surface"], r=12, stroke=C["line"])
    txt(F, 736, 602, "Terlambat per divisi", 13, C["ink"], bold=True)
    txt(F, 736, 622, "penugasan lewat tenggat dan belum selesai", 10, C["faint"])
    for i, (nm, n) in enumerate([("IT Infrastructure", 3), ("Service Desk", 2), ("Application Dev", 1)]):
        y = 656 + i * 46
        txt(F, 736, y, nm, 11, C["ink2"])
        rect(F, 900, y + 2, n * 70, 16, C["CAN"], r=8)
        txt(F, 908 + n * 70, y, str(n), 10, C["faint"])
    annotation(F, "5 kartu KPI + 4 chart (batas v1: 6–8). Semua angka dihitung saat query, bukan kolom tersimpan (BR-39…BR-43).")


# ================================================================ FRAME 07 — ubah status
def frame_status(F):
    cmds.append({"command": "node.set", "params": {"id": F, "fill": C["canvas"]}})
    navbar(F, "penugasan")
    rect(F, 0, 64, 1440, 836, C["ink"], opacity=0.4, name="overlay")
    rect(F, 420, 150, 600, 560, C["surface"], r=14)
    txt(F, 452, 178, "Ubah status aktivitas", 19, C["ink"], bold=True)
    txt(F, 452, 206, "Langkah 3 · Pelaksanaan pemindahan data", 12, C["muted"])
    hr(F, 452, 234, 536)

    txt(F, 452, 252, "Status saat ini", 10, C["faint"])
    badge(F, 452, 272, "IPR")

    txt(F, 452, 316, "Pindah ke", 11, C["ink"], bold=True)
    opts = [("DON", "Selesai", False), ("WTG", "Menunggu pihak lain", True),
            ("HLD", "Ditahan", True), ("CAN", "Dibatalkan", True)]
    for i, (code, label, need_note) in enumerate(opts):
        y = 340 + i * 52
        on = code == "DON"
        rect(F, 452, y, 536, 44, C["brandTint"] if on else C["surface"], r=8,
             stroke=C["brand"] if on else C["line"])
        rect(F, 466, y + 13, 18, 18, C["surface"], r=9, stroke=C["brand"] if on else C["line"])
        if on:
            rect(F, 471, y + 18, 8, 8, C["brand"], r=4)
        txt(F, 496, y + 13, label, 13, C["ink"], bold=on)
        badge(F, 880, y + 10, code)
        if need_note:
            txt(F, 496, y + 29, "wajib mengisi catatan alasan", 9, C["faint"])

    txt(F, 452, 556, "Catatan", 11, C["ink"], bold=True)
    rect(F, 452, 576, 536, 56, C["surface"], r=8, stroke=C["line"])
    txt(F, 466, 588, "Pekerjaan selesai diuji pada lingkungan staging.", 11, C["ink2"])

    rect(F, 872, 650, 84, 38, C["surface"], r=8, stroke=C["line"])
    txt(F, 872, 661, "Batal", 12, C["ink2"], w=84)
    rect(F, 968, 650, 116, 38, C["brand"], r=8)
    txt(F, 968, 661, "Simpan", 12, "#FFFFFF", w=116, bold=True)
    annotation(F, "Transisi di luar tabel C.2 ditolak 422 (BR-14). DON diblokir bila pendahulu belum DON (BR-17).")


# ================================================================ FRAME 08 — states
def frame_states(F):
    cmds.append({"command": "node.set", "params": {"id": F, "fill": C["canvas"]}})
    txt(F, 32, 40, "Keadaan Antarmuka", 24, C["ink"], bold=True)
    txt(F, 32, 74, "Empty · Loading · Error — dirancang, bukan diimprovisasi", 13, C["muted"])

    # empty
    rect(F, 32, 116, 440, 660, C["surface"], r=12, stroke=C["line"])
    txt(F, 52, 136, "KOSONG", 10, C["muted"], bold=True)
    rect(F, 176, 260, 152, 104, C["canvas"], r=12)
    rect(F, 216, 296, 72, 10, C["line"], r=5)
    rect(F, 216, 316, 52, 10, C["line"], r=5)
    txt(F, 152, 392, "Belum ada penugasan", 15, C["ink"], bold=True)
    txt(F, 120, 418, "Mulai dengan membuat penugasan pertama.", 11, C["muted"], w=280)
    rect(F, 168, 452, 168, 40, C["brand"], r=8)
    txt(F, 168, 464, "Penugasan baru", 12, "#FFFFFF", w=168, bold=True)

    # loading
    rect(F, 500, 116, 440, 660, C["surface"], r=12, stroke=C["line"])
    txt(F, 520, 136, "MEMUAT", 10, C["muted"], bold=True)
    for i in range(6):
        y = 200 + i * 60
        rect(F, 520, y, 88, 12, C["hover"], r=4)
        rect(F, 628, y, 240, 12, C["hover"], r=4)
        rect(F, 888, y, 32, 12, C["hover"], r=4)
    rect(F, 520, 600, 400, 3, C["line"], r=2)
    rect(F, 520, 600, 160, 3, C["brand"], r=2)
    txt(F, 520, 616, "Memuat penugasan…", 11, C["muted"])
    txt(F, 520, 700, "Skeleton bar, bukan spinner: tata letak tidak melompat.", 10, C["faint"], w=400)

    # error
    rect(F, 968, 116, 440, 660, C["surface"], r=12, stroke=C["line"])
    txt(F, 988, 136, "GALAT", 10, C["muted"], bold=True)
    rect(F, 1148, 260, 80, 80, "#FEF2F2", r=40)
    txt(F, 1178, 286, "!", 30, C["CAN"], bold=True)
    txt(F, 1088, 372, "Gagal memuat data", 15, C["ink"], bold=True)
    txt(F, 1036, 398, "Koneksi ke server terputus. Periksa jaringan lalu coba lagi.", 11, C["muted"], w=320)
    txt(F, 1036, 436, "Kode: INTERNAL · req 01HQ8…", 10, C["faint"])
    rect(F, 1132, 468, 152, 40, C["surface"], r=8, stroke=C["line"])
    txt(F, 1132, 480, "Coba lagi", 12, C["ink2"], w=152)
    txt(F, 1036, 700, "Pesan tidak membocorkan detail teknis (NFR-14).", 10, C["faint"], w=340)
    annotation(F, "Tiga keadaan wajib untuk setiap layar berdata. Kegagalan menampilkan request_id agar bisa dilacak di log.")


# ================================================================ FRAME 09/10 — mobile
def frame_mobile_list(F):
    cmds.append({"command": "node.set", "params": {"id": F, "fill": C["canvas"]}})
    rect(F, 0, 0, 390, 60, C["surface"])
    hr(F, 0, 59, 390)
    rect(F, 16, 18, 22, 22, C["brand"], r=7)
    txt(F, 44, 20, "OptiTask", 14, C["ink"], bold=True)
    txt(F, 330, 22, "≡", 16, C["ink2"])
    txt(F, 16, 78, "Penugasan", 20, C["ink"], bold=True)
    txt(F, 16, 106, "40 penugasan", 11, C["muted"])
    rect(F, 290, 76, 84, 34, C["brand"], r=8)
    txt(F, 290, 86, "+ Baru", 12, "#FFFFFF", w=84, bold=True)
    rect(F, 16, 130, 358, 38, C["surface"], r=8, stroke=C["line"])
    txt(F, 28, 140, "Cari penugasan", 11, C["faint"])

    for i in range(6):
        y = 182 + i * 96
        rect(F, 16, y, 358, 84, C["surface"], r=10, stroke=C["line"])
        txt(F, 30, y + 12, f"ASG-000{i + 1:02d}", 10, C["muted"])
        badge(F, 268, y + 10, ["IPR", "VRF", "PLN", "NST", "WTG", "DON"][i])
        txt(F, 30, y + 30, "Migrasi layanan berkas", 12, C["ink"], w=230, bold=True)
        txt(F, 30, y + 52, "IT Infra · Damar P.", 10, C["faint"])
        txt(F, 30, y + 66, "Tenggat 2026-12-08", 10, C["muted"])
    annotation(F, "< 768px: daftar satu kolom, detail dibuka sebagai halaman penuh (NFR-20).", w=390, y=800)


def frame_mobile_detail(F):
    cmds.append({"command": "node.set", "params": {"id": F, "fill": C["canvas"]}})
    rect(F, 0, 0, 390, 60, C["surface"])
    hr(F, 0, 59, 390)
    txt(F, 16, 20, "← Penugasan", 12, C["brand"], bold=True)
    txt(F, 16, 78, "ASG-00012", 10, C["muted"])
    txt(F, 16, 96, "Migrasi layanan berkas ke penyimpanan terpusat", 16, C["ink"], w=350, bold=True)
    badge(F, 16, 160, "VRF")
    rect(F, 132, 160, 92, 24, C["surface"], r=12, stroke="#FCA5A5")
    txt(F, 144, 165, "TERLAMBAT", 9, C["CAN"], bold=True)

    for i, (k, v) in enumerate([("Divisi", "IT Infrastructure"), ("Jenis", "Proyek"),
                                ("PIC utama", "Damar Prakoso"), ("Tenggat", "2026-12-08")]):
        txt(F, 16, 208 + i * 40, k, 10, C["faint"])
        txt(F, 16, 222 + i * 40, v, 12, C["ink"])

    txt(F, 16, 388, "AKTIVITAS (4)", 10, C["muted"], bold=True)
    for i, (seq, label, st) in enumerate([("1", "Penyiapan dokumen", "DON"), ("2", "Koordinasi unit", "DON"),
                                          ("3", "Pemindahan data", "IPR"), ("4", "Pengujian hasil", "NST")]):
        y = 412 + i * 78
        if i < 3:
            rect(F, 27, y + 24, 2, 54, C["line"])
        rect(F, 18, y + 8, 20, 20, C["surface"], r=10, stroke=C[st])
        txt(F, 23, y + 12, seq, 9, C[st], bold=True)
        txt(F, 50, y + 8, label, 12, C["ink"], w=220)
        badge(F, 280, y + 6, st)

    rect(F, 16, 760, 358, 44, C["brand"], r=10)
    txt(F, 16, 773, "Sahkan penyelesaian", 13, "#FFFFFF", w=358, bold=True)
    annotation(F, "Aksi utama menempel di bawah, tetap satu tangan (NFR-23).", w=390, y=830)


# ================================================================ build
FRAMES = [
    ("00 · Design System", 1440, 900, frame_tokens),
    ("01 · Login", 1440, 900, frame_login),
    ("02 · Daftar Penugasan", 1440, 900, frame_list),
    ("03 · Detail + Linimasa", 1440, 900, frame_detail),
    ("04 · Modal Form", 1440, 900, frame_form),
    ("05 · Data Referensi", 1440, 900, frame_master),
    ("06 · Dashboard", 1440, 900, frame_dash),
    ("07 · Ubah Status", 1440, 900, frame_status),
    ("08 · Empty / Loading / Error", 1440, 900, frame_states),
    ("09 · Mobile · Daftar", 390, 860, frame_mobile_list),
    ("10 · Mobile · Detail", 390, 860, frame_mobile_detail),
]


def run(script, path_in, path_out):
    sp = os.path.join(TMP, "script.json")
    with open(sp, "w", encoding="utf-8") as f:
        json.dump(script, f)
    args = [CLI, "run", sp, "--out", path_out]
    if path_in:
        args = [CLI, "run", sp, "--in", path_in, "--out", path_out]
    res = subprocess.run(args, capture_output=True, text=True)
    if res.returncode != 0:
        print(res.stdout[-2000:], res.stderr[-2000:])
        sys.exit(1)
    fails = [ln for ln in res.stdout.splitlines() if '"ok":false' in ln]
    return len(res.stdout.splitlines()), fails


def main():
    os.makedirs(TMP, exist_ok=True)
    os.makedirs(os.path.dirname(OUT), exist_ok=True)

    # tahap 1 — frame
    stage1 = []
    x = 0
    for name, w, h, _ in FRAMES:
        stage1.append({"command": "frame.create", "params": {"name": name, "x": x, "y": 0, "width": w, "height": h}})
        x += w + 120
    p1 = os.path.join(TMP, "p1.figcraft")
    n1, f1 = run(stage1, None, p1)
    print(f"tahap 1: {n1} perintah, gagal {len(f1)}")

    # id frame mengikuti urutan pembuatan, dimulai dari 2
    ids = [2 + i for i in range(len(FRAMES))]

    # tahap 2 — isi
    cmds.clear()
    for (name, w, h, fn), fid in zip(FRAMES, ids):
        fn(fid)
    p2 = os.path.join(TMP, "p2.figcraft")
    n2, f2 = run(cmds, p1, p2)
    print(f"tahap 2: {n2} perintah, gagal {len(f2)}")
    for ln in f2[:5]:
        print("  ", ln)

    shutil.copy2(p2, OUT)
    print("selesai:", OUT, os.path.getsize(OUT), "bytes")


if __name__ == "__main__":
    main()
