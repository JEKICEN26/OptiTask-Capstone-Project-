#!/usr/bin/env python3
"""
OptiTask — Soft UI (Neumorphism) + Monochromatic Teal, Gate 3 revamp.

Menghasilkan docs/design/optitask-softui.figcraft (11 frame) lewat figcraft-cli.
Jalankan dari akar repo:  python tools/design/generate_softui.py
"""
from __future__ import annotations

import json
import os
import shutil
import subprocess
import sys

CLI = r"C:\Program Files\ArtCraft\FigCraft\figcraft-cli.exe"
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
OUT = os.path.join(ROOT, "docs", "design", "optitask-softui.figcraft")
TMP = os.path.join(ROOT, "docs", "design", ".build-softui")

# ------------------------------------------------------------------ token
BASE = "#E6EEEC"          # kanvas & permukaan neumorfik (satu warna)
PANEL = "#EDF4F2"         # panel samping sedikit lebih terang
INK = "#0B2B28"
INK2 = "#2C4A46"
MUTED = "#5E7B77"
FAINT = "#8FA9A5"
LINE = "#C6D8D4"
BRAND = "#0F766E"
BRAND_DEEP = "#0B5A54"
BRAND_MID = "#2E9A90"
BRAND_TINT = "#D3EFEA"
BRAND_50 = "#ECF7F5"
WHITE = "#FFFFFF"

STATUS = [
    ("NST", "Belum mulai", "#94A3B8"),
    ("INT", "Diinisiasi", "#64748B"),
    ("PLN", "Direncanakan", "#6366F1"),
    ("WTG", "Menunggu", "#F59E0B"),
    ("IPR", "Dikerjakan", "#2563EB"),
    ("HLD", "Ditahan", "#EA580C"),
    ("VRF", "Menunggu verifikasi", "#7C3AED"),
    ("DON", "Selesai", "#16A34A"),
    ("CAN", "Dibatalkan", "#DC2626"),
]
ST = {c: (l, h) for c, l, h in STATUS}


def rgba(hexv: str, a: float) -> dict:
    hexv = hexv.lstrip("#")
    return {
        "r": int(hexv[0:2], 16) / 255,
        "g": int(hexv[2:4], 16) / 255,
        "b": int(hexv[4:6], 16) / 255,
        "a": a,
    }


def raised(d: int = 8, blur: int = 18, light: float = 0.9, dark: float = 0.8) -> list:
    return [
        {"type": "dropShadow", "color": rgba(WHITE, light), "offset": [-d, -d], "radius": blur, "spread": 0},
        {"type": "dropShadow", "color": rgba("#A9C0BC", dark), "offset": [d, d], "radius": blur, "spread": 0},
    ]


def pressed(d: int = 5, blur: int = 12) -> list:
    return [
        {"type": "innerShadow", "color": rgba("#A9C0BC", 0.85), "offset": [d, d], "radius": blur, "spread": 0},
        {"type": "innerShadow", "color": rgba(WHITE, 0.9), "offset": [-d, -d], "radius": blur, "spread": 0},
    ]


def lifted() -> list:
    return [
        {"type": "dropShadow", "color": rgba("#0B2B28", 0.16), "offset": [0, 18], "radius": 44, "spread": 0},
        {"type": "dropShadow", "color": rgba("#0B2B28", 0.08), "offset": [0, 4], "radius": 12, "spread": 0},
    ]


cmds: list[dict] = []


def rect(p, x, y, w, h, fill=None, r=0, eff=None, stroke=None, opacity=None, name=None):
    props: dict = {"cornerRadius": r, "fill": fill or BASE}
    if eff:
        props["effects"] = eff
    if stroke:
        props["stroke"] = stroke
        props["strokeWeight"] = 1
    if opacity is not None:
        props["opacity"] = opacity
    node = {"type": "rectangle", "x": x, "y": y, "width": w, "height": h, "parent": p, "props": props}
    if name:
        node["name"] = name
    cmds.append({"command": "node.create", "params": node})


def txt(p, x, y, s, size=14, color=None, w=None, bold=False):
    props = {"fontSize": size, "fill": color or INK}
    if bold:
        props["fontStyle"] = "Bold"
    node = {"type": "text", "x": x, "y": y, "text": s, "parent": p, "props": props}
    if w:
        node["width"] = w
    cmds.append({"command": "node.create", "params": node})


def pill(p, x, y, w, h, fill=None, r=None, eff=None, stroke=None):
    rect(p, x, y, w, h, fill or BASE, r if r is not None else h // 2, eff=eff, stroke=stroke)


def badge(p, x, y, code):
    label, hexv = ST[code]
    w = 30 + len(code) * 7 + len(label) * 6
    pill(p, x, y, w, 26, fill=BRAND_50, stroke=LINE)
    rect(p, x + 11, y + 9, 8, 8, hexv, 4)
    txt(p, x + 25, y + 6, code, 10, INK, bold=True)
    txt(p, x + 25 + len(code) * 7 + 6, y + 6, label, 10, MUTED)


def sidebar(p, active=""):
    rect(p, 0, 0, 232, 900, PANEL, 0, eff=raised(10, 26))
    rect(p, 28, 30, 34, 34, BRAND, 11, eff=raised(4, 10, dark=0.5))
    rect(p, 38, 40, 14, 14, WHITE, 5)
    txt(p, 72, 34, "OptiTask", 17, INK, bold=True)

    items = [("Dashboard", "dash"), ("Penugasan", "list"), ("Data Referensi", "db")]
    for i, (label, key) in enumerate(items):
        y = 116 + i * 56
        on = key == active
        if on:
            rect(p, 16, y, 200, 46, BASE, 14, eff=pressed())
            rect(p, 16, y + 14, 4, 18, BRAND, 2)
        txt(p, 44, y + 14, label, 14, BRAND_DEEP if on else MUTED, bold=on)

    rect(p, 20, 800, 192, 64, BASE, 16, eff=raised(6, 14))
    rect(p, 32, 814, 36, 36, BRAND_TINT, 18)
    txt(p, 43, 823, "A", 13, BRAND_DEEP, bold=True)
    txt(p, 78, 814, "Ayu Prameswari", 12, INK, bold=True)
    txt(p, 78, 832, "Admin · App Dev", 10, MUTED)


def topbar(p, title, subtitle, action=None):
    txt(p, 264, 30, title, 24, INK, bold=True)
    txt(p, 264, 64, subtitle, 12, MUTED)
    if action:
        rect(p, 1236, 34, 172, 46, BRAND, 14, eff=raised(5, 12, dark=0.35))
        txt(p, 1236, 49, action, 13, WHITE, w=172, bold=True)


# =================================================================== 00 token
def frame_tokens(F):
    cmds.append({"command": "node.set", "params": {"id": F, "fill": BASE}})
    txt(F, 48, 40, "OptiTask — Soft UI · Monochromatic Teal", 30, INK, bold=True)
    txt(F, 48, 84, "Gate 3 revamp · Neumorphism (Soft UI) + palet monokromatik teal", 13, MUTED)

    txt(F, 48, 132, "SKALA TEAL (MONOKROMATIK)", 11, MUTED, bold=True)
    scale = [("#06322F", "900"), ("#0B5A54", "800"), (BRAND, "700"), ("#2E9A90", "500"), ("#6FC2B8", "300"), (BRAND_TINT, "100")]
    for i, (hexv, name) in enumerate(scale):
        x = 48 + i * 104
        rect(F, x, 158, 96, 72, hexv, 14, eff=raised(5, 12) if i < 4 else None)
        txt(F, x, 240, name, 10, INK, bold=True)
        txt(F, x, 254, hexv, 9, MUTED)

    txt(F, 700, 132, "PERMUKAAN & TINTA", 11, MUTED, bold=True)
    surf = [(BASE, "BASE"), (PANEL, "PANEL"), (LINE, "LINE"), (FAINT, "FAINT"), (MUTED, "MUTED"), (INK2, "INK2"), (INK, "INK")]
    for i, (hexv, name) in enumerate(surf):
        x = 700 + i * 96
        rect(F, x, 158, 88, 72, hexv, 14, eff=raised(4, 10) if i < 2 else None)
        txt(F, x, 240, name, 10, INK, bold=True)
        txt(F, x, 254, hexv, 9, MUTED)

    txt(F, 48, 306, "WARNA STATUS (9) — tetap semantik, tidak memakai teal", 11, MUTED, bold=True)
    for i, (code, label, hexv) in enumerate(STATUS):
        x = 48 + (i % 5) * 268
        y = 330 + (i // 5) * 74
        rect(F, x, y, 250, 54, BASE, 14, eff=raised(5, 12))
        rect(F, x + 16, y + 19, 16, 16, hexv, 8)
        txt(F, x + 44, y + 12, code, 11, INK, bold=True)
        txt(F, x + 44, y + 28, label, 10, MUTED)

    txt(F, 48, 492, "ELEVASI (KUNCI NEUMORFISM)", 11, MUTED, bold=True)
    rect(F, 48, 516, 190, 84, BASE, 18, eff=raised(8, 18))
    txt(F, 48, 608, "Raised — kartu, panel", 10, MUTED)
    rect(F, 258, 516, 190, 84, BASE, 18, eff=pressed())
    txt(F, 258, 608, "Pressed — input, tab aktif", 10, MUTED)
    rect(F, 468, 516, 190, 84, BRAND, 18, eff=raised(6, 14, dark=0.4))
    txt(F, 468, 608, "Primary — aksi utama", 10, MUTED)
    rect(F, 678, 516, 190, 84, BASE, 18, eff=lifted())
    txt(F, 678, 608, "Lifted — modal, popover", 10, MUTED)

    rect(F, 48, 650, 820, 190, BASE, 20, eff=raised(8, 18))
    txt(F, 72, 668, "ATURAN PEMAKAIAN", 11, BRAND_DEEP, bold=True)
    for i, s in enumerate([
        "1. Satu warna permukaan: bayangan yang memisahkan, bukan garis atau warna berbeda.",
        "2. Input & area isian selalu memakai pressed + garis 1px agar batas tetap terbaca (WCAG 1.4.11).",
        "3. Teks tetap gelap (INK) — kontras ≥ 4.5:1; bayangan tidak pernah menjadi satu-satunya penanda.",
        "4. Teal hanya untuk aksi, tautan, dan navigasi aktif. Status memakai 9 warna semantik.",
        "5. Radius 14–18 px untuk kartu, 10–12 px untuk kontrol kecil.",
    ]):
        txt(F, 72, 698 + i * 26, s, 12, INK2, w=770)

    txt(F, 900, 492, "TIPOGRAFI & KONTROL", 11, MUTED, bold=True)
    rect(F, 900, 516, 492, 324, BASE, 20, eff=raised(8, 18))
    txt(F, 924, 536, "Display 28 / Bold — judul halaman", 26, INK, bold=True)
    txt(F, 924, 586, "H1 20 / Bold — judul panel", 18, INK, bold=True)
    txt(F, 924, 620, "Body 14 — isi dan tabel", 14, INK)
    txt(F, 924, 644, "Small 12 — metadata", 12, MUTED)
    rect(F, 924, 676, 210, 44, BASE, 14, eff=pressed())
    txt(F, 940, 690, "Cari kode, judul…", 12, FAINT)
    rect(F, 1150, 676, 110, 44, BRAND, 14, eff=raised(5, 12, dark=0.35))
    txt(F, 1150, 690, "Terapkan", 12, WHITE, w=110, bold=True)
    rect(F, 1272, 676, 96, 44, BASE, 14, eff=raised(5, 12))
    txt(F, 1272, 690, "Reset", 12, INK2, w=96)
    rect(F, 924, 740, 180, 44, BASE, 14, eff=raised(5, 12))
    txt(F, 924, 754, "Tombol sekunder", 12, INK2, w=180)
    pill(F, 924, 796, 84, 28, fill=BRAND_TINT)
    txt(F, 936, 802, "Dikerjakan", 10, BRAND_DEEP)
    txt(F, 1024, 802, "Radius 14 · bayangan 2 arah · tanpa garis", 11, FAINT)


# =================================================================== 01 login
def frame_login(F):
    cmds.append({"command": "node.set", "params": {"id": F, "fill": BASE}})
    rect(F, 0, 0, 1440, 900, BASE, 0, eff=lifted())
    rect(F, 430, 120, 580, 660, BASE, 28, eff=raised(12, 30))

    rect(F, 486, 172, 40, 40, BRAND, 13, eff=raised(5, 12, dark=0.35))
    rect(F, 498, 184, 16, 16, WHITE, 5)
    txt(F, 538, 178, "OptiTask", 20, INK, bold=True)

    txt(F, 486, 244, "Masuk ke akun Anda", 24, INK, bold=True)
    txt(F, 486, 280, "Gunakan akun yang diberikan Admin divisi.", 13, MUTED)

    txt(F, 486, 328, "Alamat e-mail", 11, INK, bold=True)
    rect(F, 486, 350, 468, 46, BASE, 14, eff=pressed())
    txt(F, 502, 364, "ayu@example.com", 13, INK)

    txt(F, 486, 414, "Kata sandi", 11, INK, bold=True)
    rect(F, 486, 436, 468, 46, BASE, 14, eff=pressed())
    txt(F, 502, 450, "••••••••••", 13, MUTED)

    txt(F, 486, 500, "Verifikasi captcha", 11, INK, bold=True)
    rect(F, 486, 522, 176, 56, BASE, 14, eff=pressed())
    txt(F, 506, 540, "9 − 2 =", 22, INK, bold=True)
    rect(F, 674, 522, 130, 56, BASE, 14, eff=pressed())
    txt(F, 688, 542, "Hasil", 12, FAINT)
    rect(F, 818, 522, 136, 56, BASE, 14, eff=raised(5, 12))
    txt(F, 818, 542, "Ganti", 12, INK2, w=136)

    rect(F, 486, 600, 468, 50, BRAND, 15, eff=raised(6, 14, dark=0.35))
    txt(F, 486, 616, "Masuk ke Workspace", 14, WHITE, w=468, bold=True)
    txt(F, 486, 672, "Lupa kata sandi? Hubungi Admin divisi.", 12, MUTED)
    txt(F, 486, 716, "Sesi 8 jam idle · 24 jam absolut · captcha sekali pakai", 10, FAINT)


# =================================================================== 02 daftar
def frame_list(F):
    cmds.append({"command": "node.set", "params": {"id": F, "fill": BASE}})
    sidebar(F, "list")
    topbar(F, "Penugasan", "40 penugasan · masuk sebagai Ayu Prameswari (ADMIN)", "Penugasan baru")

    rect(F, 264, 110, 1144, 74, BASE, 18, eff=raised(7, 16))
    rect(F, 282, 126, 380, 42, BASE, 13, eff=pressed())
    txt(F, 298, 139, "Cari kode, judul, catatan", 12, FAINT)
    rect(F, 676, 126, 190, 42, BASE, 13, eff=pressed())
    txt(F, 692, 139, "Semua divisi", 12, INK2)
    rect(F, 880, 126, 190, 42, BASE, 13, eff=pressed())
    txt(F, 896, 139, "Semua status", 12, INK2)
    rect(F, 1084, 126, 120, 42, BRAND, 13, eff=raised(4, 10, dark=0.35))
    txt(F, 1084, 139, "Terapkan", 12, WHITE, w=120, bold=True)
    rect(F, 1218, 126, 90, 42, BASE, 13, eff=raised(4, 10))
    txt(F, 1218, 139, "Reset", 12, INK2, w=90)

    rect(F, 264, 200, 720, 640, BASE, 20, eff=raised(8, 18))
    txt(F, 288, 222, "KODE", 10, MUTED, bold=True)
    txt(F, 400, 222, "JUDUL", 10, MUTED, bold=True)
    txt(F, 700, 222, "STATUS", 10, MUTED, bold=True)
    txt(F, 880, 222, "TENGGAT", 10, MUTED, bold=True)

    rows = [
        ("ASG-00001", "Migrasi layanan berkas", "IPR", "2026-12-18"),
        ("ASG-00002", "Prosedur pencadangan data", "VRF", "2026-12-14"),
        ("ASG-00003", "Perbaikan integrasi antrean", "PLN", "2026-12-22"),
        ("ASG-00004", "Katalog layanan dukungan", "NST", "2026-12-30"),
        ("ASG-00005", "Peninjauan hak akses", "WTG", "2026-12-19"),
        ("ASG-00006", "Pembaruan sertifikat situs", "DON", "2026-12-10"),
        ("ASG-00007", "Penataan jaringan lantai 3", "CAN", "2026-12-12"),
        ("ASG-00008", "Uji pemulihan data", "IPR", "2026-12-20"),
    ]
    for i, (code, title, st, due) in enumerate(rows):
        y = 248 + i * 72
        if i == 0:
            rect(F, 276, y - 6, 696, 68, PANEL, 14, eff=pressed(4, 10))
        txt(F, 288, y + 8, code, 11, INK2)
        txt(F, 400, y + 4, title, 13, INK, bold=True)
        txt(F, 400, y + 26, "Proyek · 3 aktivitas", 10, FAINT)
        badge(F, 700, y + 6, st)
        txt(F, 880, y + 8, due, 11, MUTED)

    rect(F, 1000, 200, 408, 640, BASE, 20, eff=raised(8, 18))
    rect(F, 1024, 226, 360, 96, BRAND_TINT, 16, eff=pressed(4, 10))
    txt(F, 1048, 254, "Pilih satu penugasan", 14, BRAND_DEEP, bold=True)
    txt(F, 1048, 278, "Detail dan linimasa tampil di sini.", 11, BRAND_DEEP)
    txt(F, 1024, 360, "Halaman 1 dari 2", 11, FAINT)
    rect(F, 1296, 348, 88, 34, BASE, 12, eff=raised(4, 10))
    txt(F, 1296, 358, "Berikutnya", 11, INK2, w=88)


# =================================================================== 03 detail
def frame_detail(F):
    cmds.append({"command": "node.set", "params": {"id": F, "fill": BASE}})
    sidebar(F, "list")
    topbar(F, "Penugasan", "Detail penugasan dan linimasa aktivitas")

    rect(F, 264, 110, 470, 730, BASE, 20, eff=raised(8, 18))
    for i in range(7):
        y = 140 + i * 82
        txt(F, 288, y + 8, f"ASG-000{12 + i:02d}", 11, INK2)
        txt(F, 396, y + 4, "Migrasi layanan berkas", 12, INK, w=170)
        badge(F, 396, y + 26, ["VRF", "IPR", "DON", "PLN", "WTG", "NST", "CAN"][i])
        if i == 0:
            rect(F, 276, y - 8, 446, 76, PANEL, 14, eff=pressed(4, 10))

    rect(F, 754, 110, 654, 730, BASE, 20, eff=raised(8, 18))
    txt(F, 782, 136, "ASG-00012", 11, MUTED)
    txt(F, 782, 156, "Migrasi layanan berkas ke penyimpanan terpusat", 18, INK, w=600, bold=True)
    badge(F, 782, 202, "VRF")
    rect(F, 920, 202, 100, 26, BASE, 13, eff=pressed(3, 8))
    txt(F, 934, 208, "TERLAMBAT", 9, "#DC2626", bold=True)

    for i, (k, v) in enumerate([("Divisi", "IT Infrastructure"), ("Jenis", "Proyek"),
                                ("PIC utama", "Damar Prakoso"), ("Tenggat", "2026-12-08")]):
        x = 782 + (i % 2) * 300
        y = 250 + (i // 2) * 46
        txt(F, x, y, k, 10, FAINT)
        txt(F, x, y + 16, v, 13, INK)

    txt(F, 782, 356, "AKTIVITAS (4) · LINIMASA", 10, MUTED, bold=True)
    steps = [("1", "Penyiapan dokumen teknis", "DON", "Damar Prakoso"),
             ("2", "Koordinasi dengan unit terkait", "DON", "Elang Saputra"),
             ("3", "Pelaksanaan pemindahan data", "IPR", "Farah Nadhira"),
             ("4", "Pengujian hasil", "NST", "Damar Prakoso")]
    for i, (seq, label, st, pic) in enumerate(steps):
        y = 386 + i * 92
        if i < len(steps) - 1:
            rect(F, 796, y + 34, 2, 60, LINE, 1)
        rect(F, 786, y + 6, 26, 26, BASE, 13, eff=raised(4, 9))
        txt(F, 793, y + 12, seq, 11, ST[st][1], bold=True)
        txt(F, 826, y + 6, label, 13, INK, w=340, bold=True)
        txt(F, 826, y + 28, pic, 11, FAINT)
        badge(F, 1210, y + 6, st)

    rect(F, 782, 760, 598, 52, BRAND, 15, eff=raised(6, 14, dark=0.35))
    txt(F, 782, 776, "Sahkan penyelesaian (VRF → DON)", 13, WHITE, w=598, bold=True)


# =================================================================== 04 modal
def frame_form(F):
    cmds.append({"command": "node.set", "params": {"id": F, "fill": BASE}})
    sidebar(F, "list")
    topbar(F, "Penugasan", "Buat penugasan baru")
    rect(F, 0, 0, 1440, 900, "#0B2B28", 0, opacity=0.35, name="overlay")
    rect(F, 380, 110, 700, 660, BASE, 26, eff=lifted())
    txt(F, 420, 142, "Penugasan baru", 20, INK, bold=True)
    txt(F, 420, 172, "Kode ASG dibuat otomatis setelah tersimpan.", 12, MUTED)

    fields = [("Judul", 0, 0, 620, 46), ("Divisi", 0, 1, 300, 46), ("Jenis", 320, 1, 300, 46),
              ("PIC utama", 0, 2, 300, 46), ("Tenggat", 320, 2, 300, 46), ("Catatan", 0, 3, 620, 64)]
    for label, dx, row, w, h in fields:
        y = 210 + row * 92
        txt(F, 420 + dx, y, label, 11, INK, bold=True)
        rect(F, 420 + dx, y + 20, w, h, BASE, 14, eff=pressed())
        if label == "Judul":
            txt(F, 436, y + 34, "Migrasi layanan berkas ke penyimpanan terpusat", 12, INK)
        elif label == "Tenggat":
            txt(F, 436, y + 34, "2026-12-31", 12, INK)

    rect(F, 894, 690, 96, 44, BASE, 14, eff=raised(5, 12))
    txt(F, 894, 704, "Batal", 12, INK2, w=96)
    rect(F, 1004, 690, 116, 44, BRAND, 14, eff=raised(5, 12, dark=0.35))
    txt(F, 1004, 704, "Simpan", 12, WHITE, w=116, bold=True)


# =================================================================== 05 master
def frame_master(F):
    cmds.append({"command": "node.set", "params": {"id": F, "fill": BASE}})
    sidebar(F, "db")
    topbar(F, "Data Referensi", "Divisi, jenis penugasan, dan pengguna")

    for i, (title, items) in enumerate([
        ("DIVISI (5)", ["IT Infrastructure", "Application Development", "IT Governance", "IT Security", "Service Desk"]),
        ("JENIS PENUGASAN (3)", ["Proyek", "Operasional", "Permintaan Layanan"]),
    ]):
        x = 264 + i * 580
        rect(F, x, 110, 560, 320, BASE, 20, eff=raised(8, 18))
        txt(F, x + 24, 132, title, 10, MUTED, bold=True)
        for r, name in enumerate(items):
            y = 164 + r * 44
            txt(F, x + 24, y + 10, name, 12, INK)
            txt(F, x + 330, y + 12, "3 pengguna · 12 penugasan" if i == 0 else "18 penugasan", 10, FAINT)
        rect(F, x + 24, 356, 380, 44, BASE, 14, eff=pressed())
        txt(F, x + 40, 370, "Nama baru", 12, FAINT)
        rect(F, x + 416, 356, 120, 44, BRAND, 14, eff=raised(5, 12, dark=0.35))
        txt(F, x + 416, 370, "Tambah", 12, WHITE, w=120, bold=True)

    rect(F, 264, 450, 1144, 390, BASE, 20, eff=raised(8, 18))
    txt(F, 288, 472, "PENGGUNA (8)", 10, MUTED, bold=True)
    for nm, x in [("NAMA", 288), ("E-MAIL", 520), ("PERAN", 800), ("DIVISI", 940), ("STATUS", 1200)]:
        txt(F, x, 502, nm, 10, MUTED, bold=True)
    people = [("Ayu Prameswari", "ADMIN", "Application Development"), ("Bagas Nurwanto", "MANAGER", "IT Infrastructure"),
              ("Citra Halimah", "MANAGER", "Application Development"), ("Damar Prakoso", "PIC", "IT Infrastructure"),
              ("Elang Saputra", "PIC", "IT Infrastructure"), ("Farah Nadhira", "PIC", "Application Development")]
    for r, (nm, role, div) in enumerate(people):
        y = 528 + r * 50
        txt(F, 288, y + 10, nm, 12, INK)
        txt(F, 520, y + 10, nm.split()[0].lower() + "@example.com", 11, MUTED)
        txt(F, 800, y + 10, role, 11, INK2)
        txt(F, 940, y + 10, div, 11, MUTED)
        pill(F, 1200, y + 4, 72, 26, fill=BRAND_TINT)
        txt(F, 1212, y + 10, "aktif", 10, BRAND_DEEP)


# =================================================================== 06 dashboard
def frame_dash(F):
    cmds.append({"command": "node.set", "params": {"id": F, "fill": BASE}})
    sidebar(F, "dash")
    topbar(F, "Dashboard", "Ringkasan progres · data sintetis · per 17 Desember 2026")

    kpis = [("TOTAL AKTIF", "40", INK), ("DIKERJAKAN", "17", ST["IPR"][1]), ("TERLAMBAT", "4", "#DC2626"),
            ("MENUNGGU VERIFIKASI", "4", ST["VRF"][1])]
    for i, (label, val, col) in enumerate(kpis):
        x = 264 + i * 290
        rect(F, x, 110, 270, 120, BASE, 20, eff=raised(8, 18))
        txt(F, x + 24, 132, label, 9, MUTED, bold=True)
        txt(F, x + 24, 154, val, 34, col, bold=True)
        txt(F, x + 24, 198, "klik untuk memfilter", 10, FAINT)

    rect(F, 264, 250, 700, 250, BASE, 20, eff=raised(8, 18))
    txt(F, 288, 272, "Tren penyelesaian per bulan", 13, INK, bold=True)
    txt(F, 288, 292, "jumlah penugasan berstatus Selesai", 10, FAINT)
    for i, h in enumerate([44, 66, 52, 88, 74, 100]):
        x = 310 + i * 100
        rect(F, x, 470 - h, 56, h, BRAND, 10, eff=raised(4, 9, dark=0.4))
        txt(F, x, 480, ["Jul", "Agu", "Sep", "Okt", "Nov", "Des"][i], 10, FAINT)

    rect(F, 980, 250, 428, 250, BASE, 20, eff=raised(8, 18))
    txt(F, 1004, 272, "Sebaran status", 13, INK, bold=True)
    dist = [("IPR", 17), ("DON", 7), ("VRF", 4), ("CAN", 3), ("PLN", 3), ("NST", 3), ("HLD", 2), ("WTG", 1)]
    for i, (code, n) in enumerate(dist):
        y = 306 + i * 22
        txt(F, 1004, y, code, 10, INK2, bold=True)
        rect(F, 1044, y + 4, n * 14, 12, ST[code][1], 6)
        txt(F, 1044 + n * 14 + 8, y, str(n), 10, FAINT)

    rect(F, 264, 520, 560, 320, BASE, 20, eff=raised(8, 18))
    txt(F, 288, 542, "Beban per PIC", 13, INK, bold=True)
    for i, (nm, n) in enumerate([("Farah N.", 9), ("Damar P.", 7), ("Elang S.", 6), ("Gita L.", 4), ("Hendra W.", 3)]):
        y = 580 + i * 44
        txt(F, 288, y + 6, nm, 11, INK2)
        rect(F, 380, y + 4, n * 42, 16, BRAND_TINT, 8)
        txt(F, 388 + n * 42, y + 4, str(n), 10, MUTED)

    rect(F, 840, 520, 568, 320, BASE, 20, eff=raised(8, 18))
    txt(F, 864, 542, "Terlambat per divisi", 13, INK, bold=True)
    for i, (nm, n) in enumerate([("IT Infrastructure", 3), ("Service Desk", 2), ("Application Dev", 1)]):
        y = 588 + i * 56
        txt(F, 864, y + 6, nm, 11, INK2)
        rect(F, 1020, y + 4, n * 70, 18, "#DC2626", 9, eff=raised(3, 8, dark=0.3))
        txt(F, 1028 + n * 70, y + 4, str(n), 10, MUTED)


# =================================================================== 07 status
def frame_status(F):
    cmds.append({"command": "node.set", "params": {"id": F, "fill": BASE}})
    sidebar(F, "list")
    rect(F, 0, 0, 1440, 900, "#0B2B28", 0, opacity=0.35, name="overlay")
    rect(F, 420, 130, 600, 640, BASE, 26, eff=lifted())
    txt(F, 456, 162, "Ubah status aktivitas", 19, INK, bold=True)
    txt(F, 456, 190, "Langkah 3 · Pelaksanaan pemindahan data", 12, MUTED)

    txt(F, 456, 232, "Status saat ini", 10, FAINT)
    badge(F, 456, 252, "IPR")

    txt(F, 456, 300, "Pindah ke", 11, INK, bold=True)
    opts = [("DON", "Selesai", False), ("WTG", "Menunggu pihak lain", True),
            ("HLD", "Ditahan", True), ("CAN", "Dibatalkan", True)]
    for i, (code, label, need_note) in enumerate(opts):
        y = 324 + i * 60
        on = code == "DON"
        rect(F, 456, y, 528, 50, BASE, 14, eff=pressed(4, 10) if on else raised(5, 12))
        rect(F, 472, y + 16, 18, 18, BASE, 9, eff=pressed(3, 7) if on else raised(3, 7))
        if on:
            rect(F, 477, y + 21, 8, 8, BRAND, 4)
        txt(F, 502, y + 8, label, 13, INK, bold=on)
        if need_note:
            txt(F, 502, y + 28, "wajib mengisi catatan alasan", 9, FAINT)
        badge(F, 872, y + 12, code)

    txt(F, 456, 580, "Catatan", 11, INK, bold=True)
    rect(F, 456, 602, 528, 56, BASE, 14, eff=pressed())
    txt(F, 472, 616, "Pekerjaan selesai diuji pada lingkungan staging.", 11, INK2)

    rect(F, 888, 692, 96, 44, BASE, 14, eff=raised(5, 12))
    txt(F, 888, 706, "Batal", 12, INK2, w=96)
    rect(F, 998, 692, 116, 44, BRAND, 14, eff=raised(5, 12, dark=0.35))
    txt(F, 998, 706, "Simpan", 12, WHITE, w=116, bold=True)


# =================================================================== 08 states
def frame_states(F):
    cmds.append({"command": "node.set", "params": {"id": F, "fill": BASE}})
    txt(F, 40, 36, "Keadaan Antarmuka", 24, INK, bold=True)
    txt(F, 40, 70, "Kosong · Memuat · Galat — tetap memakai bahasa Soft UI", 13, MUTED)

    # empty
    rect(F, 40, 116, 420, 700, BASE, 22, eff=raised(8, 18))
    txt(F, 64, 140, "KOSONG", 10, MUTED, bold=True)
    rect(F, 176, 236, 148, 104, BASE, 18, eff=pressed())
    rect(F, 212, 272, 76, 10, LINE, 5)
    rect(F, 212, 294, 52, 10, LINE, 5)
    txt(F, 152, 372, "Belum ada penugasan", 15, INK, bold=True)
    txt(F, 110, 400, "Mulai dengan membuat penugasan pertama.", 11, MUTED, w=280)
    rect(F, 156, 440, 188, 46, BRAND, 15, eff=raised(5, 12, dark=0.35))
    txt(F, 156, 454, "Penugasan baru", 12, WHITE, w=188, bold=True)

    # loading
    rect(F, 510, 116, 420, 700, BASE, 22, eff=raised(8, 18))
    txt(F, 534, 140, "MEMUAT", 10, MUTED, bold=True)
    for i in range(6):
        y = 200 + i * 62
        rect(F, 534, y, 90, 14, BASE, 7, eff=pressed(3, 8))
        rect(F, 640, y, 240, 14, BASE, 7, eff=pressed(3, 8))
        rect(F, 892, y, 34, 14, BASE, 7, eff=pressed(3, 8))
    txt(F, 534, 620, "Memuat penugasan…", 11, MUTED)
    txt(F, 534, 700, "Skeleton memakai pressed, bukan spinner: tata letak tidak melompat.", 10, FAINT, w=380)

    # error
    rect(F, 980, 116, 420, 700, BASE, 22, eff=raised(8, 18))
    txt(F, 1004, 140, "GALAT", 10, MUTED, bold=True)
    rect(F, 1148, 236, 84, 84, BASE, 42, eff=pressed())
    txt(F, 1178, 262, "!", 30, "#DC2626", bold=True)
    txt(F, 1084, 350, "Gagal memuat data", 15, INK, bold=True)
    txt(F, 1040, 380, "Koneksi ke server terputus. Periksa jaringan lalu coba lagi.", 11, MUTED, w=320)
    txt(F, 1040, 418, "Kode: INTERNAL · req 01HQ8…", 10, FAINT)
    rect(F, 1120, 456, 160, 46, BASE, 14, eff=raised(5, 12))
    txt(F, 1120, 470, "Coba lagi", 12, INK2, w=160)
    txt(F, 1040, 700, "Pesan tidak membocorkan detail teknis (NFR-14).", 10, FAINT, w=320)


# =================================================================== 09 mobile list
def frame_mobile_list(F):
    cmds.append({"command": "node.set", "params": {"id": F, "fill": BASE}})
    rect(F, 0, 0, 390, 76, PANEL, 0, eff=raised(5, 12))
    rect(F, 16, 22, 30, 30, BRAND, 10, eff=raised(3, 8, dark=0.35))
    txt(F, 54, 26, "OptiTask", 15, INK, bold=True)
    txt(F, 336, 26, "≡", 18, INK2)

    txt(F, 16, 96, "Penugasan", 22, INK, bold=True)
    txt(F, 16, 126, "40 penugasan", 11, MUTED)
    rect(F, 286, 96, 88, 40, BRAND, 14, eff=raised(4, 10, dark=0.35))
    txt(F, 286, 108, "+ Baru", 12, WHITE, w=88, bold=True)
    rect(F, 16, 150, 358, 44, BASE, 14, eff=pressed())
    txt(F, 32, 164, "Cari penugasan", 12, FAINT)

    for i in range(6):
        y = 208 + i * 104
        rect(F, 16, y, 358, 92, BASE, 18, eff=raised(6, 14))
        txt(F, 32, y + 14, f"ASG-000{i + 1:02d}", 10, MUTED)
        badge(F, 268, y + 10, ["IPR", "VRF", "PLN", "NST", "WTG", "DON"][i])
        txt(F, 32, y + 36, "Migrasi layanan berkas", 13, INK, w=230, bold=True)
        txt(F, 32, y + 60, "IT Infra · Damar P. · 2026-12-18", 10, FAINT)


# =================================================================== 10 mobile detail
def frame_mobile_detail(F):
    cmds.append({"command": "node.set", "params": {"id": F, "fill": BASE}})
    rect(F, 0, 0, 390, 76, PANEL, 0, eff=raised(5, 12))
    txt(F, 16, 26, "← Penugasan", 13, BRAND_DEEP, bold=True)

    txt(F, 16, 96, "ASG-00012", 10, MUTED)
    txt(F, 16, 116, "Migrasi layanan berkas ke penyimpanan terpusat", 17, INK, w=350, bold=True)
    badge(F, 16, 186, "VRF")

    for i, (k, v) in enumerate([("Divisi", "IT Infrastructure"), ("Jenis", "Proyek"),
                                ("PIC utama", "Damar Prakoso"), ("Tenggat", "2026-12-08")]):
        y = 240 + i * 48
        txt(F, 16, y, k, 10, FAINT)
        txt(F, 16, y + 16, v, 12, INK)

    txt(F, 16, 446, "AKTIVITAS (4)", 10, MUTED, bold=True)
    for i, (seq, label, st) in enumerate([("1", "Penyiapan dokumen", "DON"), ("2", "Koordinasi unit", "DON"),
                                          ("3", "Pemindahan data", "IPR"), ("4", "Pengujian hasil", "NST")]):
        y = 474 + i * 84
        if i < 3:
            rect(F, 29, y + 30, 2, 52, LINE, 1)
        rect(F, 18, y + 8, 24, 24, BASE, 12, eff=raised(3, 8))
        txt(F, 24, y + 14, seq, 10, ST[st][1], bold=True)
        txt(F, 54, y + 10, label, 13, INK, w=200)
        badge(F, 268, y + 8, st)

    rect(F, 16, 786, 358, 52, BRAND, 16, eff=raised(6, 14, dark=0.35))
    txt(F, 16, 802, "Sahkan penyelesaian", 14, WHITE, w=358, bold=True)


FRAMES = [
    ("00 · Soft UI Tokens", 1440, 900, frame_tokens),
    ("01 · Login", 1440, 900, frame_login),
    ("02 · Daftar Penugasan", 1440, 900, frame_list),
    ("03 · Detail + Linimasa", 1440, 900, frame_detail),
    ("04 · Modal Form", 1440, 900, frame_form),
    ("05 · Data Referensi", 1440, 900, frame_master),
    ("06 · Dashboard", 1440, 900, frame_dash),
    ("07 · Ubah Status", 1440, 900, frame_status),
    ("08 · Empty / Loading / Error", 1440, 900, frame_states),
    ("09 · Mobile · Daftar", 390, 880, frame_mobile_list),
    ("10 · Mobile · Detail", 390, 880, frame_mobile_detail),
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
    stage1, x = [], 0
    for name, w, h, _ in FRAMES:
        stage1.append({"command": "frame.create", "params": {"name": name, "x": x, "y": 0, "width": w, "height": h}})
        x += w + 120
    p1 = os.path.join(TMP, "p1.figcraft")
    n1, f1 = run(stage1, None, p1)
    print(f"tahap 1: {n1} perintah, gagal {len(f1)}")

    cmds.clear()
    for i, (_, _, _, fn) in enumerate(FRAMES):
        fn(2 + i)
    p2 = os.path.join(TMP, "p2.figcraft")
    n2, f2 = run(cmds, p1, p2)
    print(f"tahap 2: {n2} perintah, gagal {len(f2)}")
    for ln in f2[:5]:
        print("  ", ln)

    shutil.copy2(p2, OUT)
    print("selesai:", OUT, os.path.getsize(OUT), "bytes")


if __name__ == "__main__":
    main()
