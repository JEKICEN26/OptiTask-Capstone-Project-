#!/usr/bin/env python3
"""
Membangun ulang file desain Gate 3 OptiTask (Modern SaaS Sidebar + Indigo)
beserta seluruh hotspot prototype interaktif di FigCraft.

Jalankan dari akar repo:
    python tools/design/generate_design.py

Menghasilkan:
    - docs/design/optitask-gate3.figcraft (file native + 3 flow + hotspot interaktif)
    - docs/design/preview/*.png (render tiap frame)
"""
from __future__ import annotations

import json
import os
import shutil
import subprocess
import sys

CLI = r"C:\Program Files\ArtCraft\FigCraft\figcraft-cli.exe"
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
OUT = os.path.join(ROOT, "docs", "design", "optitask-gate3.figcraft")
PREVIEW_DIR = os.path.join(ROOT, "docs", "design", "preview")
TMP = os.path.join(ROOT, "docs", "design", ".build")

# ---------------------------------------------------------------- palet Modern SaaS Indigo
C = {
    # merek (Indigo / Royal Blue)
    "brand": "#4F46E5",
    "brandDeep": "#4338CA",
    "brandTint": "#EEF2FF",
    "brandSoft": "#C7D2FE",
    "brandGlow": "#6366F1",
    # tinta & permukaan
    "ink": "#0F172A",
    "ink2": "#334155",
    "muted": "#64748B",
    "faint": "#94A3B8",
    "surface": "#FFFFFF",
    "canvas": "#F8FAFC",
    "line": "#E2E8F0",
    "hover": "#F1F5F9",
    "dark": "#0F172A",
    "dark2": "#1E293B",
    # 9 status (PLN memakai Sky #0284C7 agar tidak bertabrakan dengan brand Indigo)
    "NST": "#94A3B8",
    "INT": "#64748B",
    "PLN": "#0284C7",
    "WTG": "#D97706",
    "IPR": "#2563EB",
    "HLD": "#EA580C",
    "VRF": "#7C3AED",
    "DON": "#16A34A",
    "CAN": "#DC2626",
}

STATUS_TINT = {
    "NST": "#F1F5F9",
    "INT": "#F1F5F9",
    "PLN": "#E0F2FE",
    "WTG": "#FEF3C7",
    "IPR": "#DBEAFE",
    "HLD": "#FFEDD5",
    "VRF": "#EDE9FE",
    "DON": "#DCFCE7",
    "CAN": "#FEE2E2",
}

STATUS = [
    ("NST", "Belum mulai"),
    ("INT", "Diinisiasi"),
    ("PLN", "Direncanakan"),
    ("WTG", "Menunggu"),
    ("IPR", "Dikerjakan"),
    ("HLD", "Ditahan"),
    ("VRF", "Menunggu verifikasi"),
    ("DON", "Selesai"),
    ("CAN", "Dibatalkan"),
]

SHADOW_SM = [{"type": "dropShadow", "color": "#0F172A0D", "offset": [0, 1], "radius": 3, "spread": 0}]
SHADOW_MD = [{"type": "dropShadow", "color": "#0F172A14", "offset": [0, 6], "radius": 18, "spread": 0}]
SHADOW_LG = [{"type": "dropShadow", "color": "#0F172A24", "offset": [0, 16], "radius": 36, "spread": 0}]

cmds: list[dict] = []
hotspots: list[tuple[str, int, str]] = []  # (hotspot_name, cmd_index, target_frame_key)


def rect(p, x, y, w, h, fill=None, r=0, stroke=None, stroke_w=1, opacity=None, effects=None, name=None):
    props: dict = {"cornerRadius": r}
    if fill:
        props["fill"] = fill
    if stroke:
        props["stroke"] = stroke
        props["strokeWeight"] = stroke_w
    if opacity is not None:
        props["opacity"] = opacity
    if effects:
        props["effects"] = effects
    node = {"type": "rectangle", "x": x, "y": y, "width": w, "height": h, "parent": p, "props": props}
    if name:
        node["name"] = name
    idx = len(cmds)
    cmds.append({"command": "node.create", "params": node})
    return idx


def txt(
    p,
    x,
    y,
    s,
    size=14,
    color=None,
    w=None,
    h=None,
    bold=False,
    align="left",
    valign="top",
    name=None,
):
    props: dict = {"fontSize": size, "fill": color or C["ink"], "textAlign": align, "textAlignVertical": valign}
    if bold:
        props["fontStyle"] = "Bold"
    node: dict = {"type": "text", "x": x, "y": y, "text": s, "parent": p, "props": props}
    if w:
        node["width"] = w
    if h:
        node["height"] = h
    if name:
        node["name"] = name
    idx = len(cmds)
    cmds.append({"command": "node.create", "params": node})
    return idx


def hr(p, x, y, w, color=None):
    rect(p, x, y, w, 1, fill=color or C["line"])


def hotspot(p, x, y, w, h, target_key: str, label: str):
    """Area klik transparan untuk prototype FigCraft."""
    name = f"hotspot · {label}"
    idx = rect(p, x, y, w, h, fill=C["brand"], r=8, opacity=0.0, name=name)
    hotspots.append((name, idx, target_key))


def button(p, x, y, w, h, label, primary=True, target_key=None, hs_label=None):
    fill = C["brand"] if primary else C["surface"]
    stroke = None if primary else C["line"]
    fg = "#FFFFFF" if primary else C["ink2"]
    eff = SHADOW_SM if primary else None
    rect(p, x, y, w, h, fill=fill, r=8, stroke=stroke, effects=eff)
    ty = y + max(0, int((h - 16) / 2))
    txt(p, x, ty, label, size=13, color=fg, w=w, bold=primary, align="center")
    if target_key:
        hotspot(p, x, y, w, h, target_key, hs_label or label)


def badge(p, x, y, code, label=None):
    """Badge status tinted pill: dot + kode + label (WCAG 1.4.1)."""
    label = label or dict(STATUS)[code]
    w = 24 + (len(code) * 7) + 8 + (len(label) * 6) + 6
    rect(p, x, y, w, 24, fill=STATUS_TINT[code], r=12, stroke=C[code], stroke_w=1)
    rect(p, x + 9, y + 8, 7, 7, fill=C[code], r=4)
    txt(p, x + 21, y + 5, code, size=10, color=C[code], bold=True)
    txt(p, x + 21 + len(code) * 7 + 4, y + 5, label, size=10, color=C["ink2"])
    return w


def shell(p, active_key: str, title: str, subtitle: str, cta_label: str | None = None, cta_target: str | None = None):
    """Modern SaaS Sidebar (240px) + Topbar (64px) + Canvas background."""
    # Canvas
    rect(p, 0, 0, 1440, 900, fill=C["canvas"], name="canvas-bg")

    # Sidebar
    rect(p, 0, 0, 240, 900, fill=C["surface"], stroke=C["line"], name="sidebar")
    # Logo
    rect(p, 20, 20, 32, 32, fill=C["brand"], r=9, effects=SHADOW_SM)
    rect(p, 28, 28, 8, 8, fill="#FFFFFF", r=2)
    rect(p, 38, 34, 6, 10, fill=C["brandSoft"], r=2)
    txt(p, 62, 20, "OptiTask", size=16, color=C["ink"], bold=True)
    txt(p, 62, 39, "IT Assignment Hub", size=10, color=C["muted"])
    hr(p, 16, 68, 208)

    txt(p, 20, 84, "MENU UTAMA", size=10, color=C["faint"], bold=True)
    nav_items = [
        ("dashboard", "Dashboard", "06_dash", None),
        ("assignments", "Penugasan", "02_list", "32"),
        ("master", "Data Referensi", "05_master", None),
    ]
    for i, (key, label, target_key, pill) in enumerate(nav_items):
        ny = 108 + i * 44
        is_act = key == active_key
        if is_act:
            rect(p, 12, ny, 216, 38, fill=C["brandTint"], r=8)
            rect(p, 12, ny + 8, 3, 22, fill=C["brand"], r=2)
        rect(p, 24, ny + 11, 16, 16, fill=C["brand"] if is_act else C["faint"], r=4, opacity=0.25 if not is_act else 0.9)
        txt(p, 48, ny + 10, label, size=13, color=C["brand"] if is_act else C["ink2"], bold=is_act)
        if pill:
            rect(p, 184, ny + 9, 32, 20, fill=C["brandSoft"] if is_act else C["hover"], r=10)
            txt(p, 184, ny + 9, pill, size=10, color=C["brandDeep"] if is_act else C["muted"], w=32, h=20, bold=True, align="center", valign="middle")
        if not is_act:
            hotspot(p, 12, ny, 216, 38, target_key, f"nav {label}")

    # Sidebar bottom user card
    hr(p, 16, 804, 208)
    rect(p, 14, 816, 212, 68, fill=C["canvas"], r=10, stroke=C["line"])
    rect(p, 24, 830, 36, 36, fill=C["brandSoft"], r=18)
    txt(p, 24, 830, "AP", size=12, color=C["brandDeep"], w=36, h=36, bold=True, align="center", valign="middle")
    txt(p, 68, 829, "Ayu Prameswari", size=12, color=C["ink"], bold=True)
    txt(p, 68, 847, "ADMIN · IT Gov", size=10, color=C["muted"])
    txt(p, 180, 847, "Keluar", size=10, color=C["brand"], bold=True)
    hotspot(p, 174, 840, 48, 24, "01_login", "keluar ke login")

    # Top Context Header (right of sidebar: x=240..1440)
    rect(p, 240, 0, 1200, 68, fill=C["surface"], stroke=C["line"], name="topbar")
    txt(p, 272, 14, title, size=19, color=C["ink"], bold=True)
    txt(p, 272, 40, subtitle, size=12, color=C["muted"])

    # Quick search pill in topbar
    rect(p, 980, 16, 240, 36, fill=C["canvas"], r=8, stroke=C["line"])
    txt(p, 994, 25, "Cari cepat (ASG / judul)...", size=12, color=C["faint"])
    rect(p, 1184, 22, 26, 24, fill=C["surface"], r=5, stroke=C["line"])
    txt(p, 1184, 22, "⌘K", size=10, color=C["muted"], w=26, h=24, align="center", valign="middle")

    if cta_label:
        button(p, 1236, 16, 172, 36, cta_label, primary=True, target_key=cta_target, hs_label=cta_label)


# ================================================================ 00 · Design System
def frame_tokens(p):
    rect(p, 0, 0, 1440, 900, fill=C["canvas"])
    rect(p, 0, 0, 1440, 80, fill=C["surface"], stroke=C["line"])
    rect(p, 48, 22, 36, 36, fill=C["brand"], r=10, effects=SHADOW_SM)
    txt(p, 98, 20, "OptiTask Design System — v2 (Modern SaaS Indigo)", size=22, bold=True)
    txt(p, 98, 48, "Sumber kebenaran token visual, 9 status non-Indigo, tipografi, komponen, dan elevation.", size=12, color=C["muted"])

    # Palette
    rect(p, 48, 108, 650, 260, fill=C["surface"], r=12, stroke=C["line"], effects=SHADOW_SM)
    txt(p, 72, 128, "1. PALET MEREK & PERMUKAAN", size=11, color=C["muted"], bold=True)
    swatches = [
        ("Brand", C["brand"]),
        ("Brand Deep", C["brandDeep"]),
        ("Brand Tint", C["brandTint"]),
        ("Brand Soft", C["brandSoft"]),
        ("Ink", C["ink"]),
        ("Muted", C["muted"]),
        ("Canvas", C["canvas"]),
        ("Line", C["line"]),
    ]
    for i, (nm, hx) in enumerate(swatches):
        col = i % 4
        row = i // 4
        sx = 72 + col * 150
        sy = 160 + row * 92
        rect(p, sx, sy, 134, 48, fill=hx, r=8, stroke=C["line"])
        txt(p, sx, sy + 54, nm, size=12, bold=True)
        txt(p, sx, sy + 70, hx, size=10, color=C["muted"])

    # Status
    rect(p, 722, 108, 670, 260, fill=C["surface"], r=12, stroke=C["line"], effects=SHADOW_SM)
    txt(p, 746, 128, "2. SEMBILAN STATUS TETAP (TANPA INDIGO MEREK)", size=11, color=C["muted"], bold=True)
    for i, (code, label) in enumerate(STATUS):
        col = i % 3
        row = i // 3
        bx = 746 + col * 212
        by = 168 + row * 56
        badge(p, bx, by, code, label)
        txt(p, bx + 4, by + 28, C[code], size=10, color=C["faint"])

    # Typography + Buttons + Inputs
    rect(p, 48, 392, 650, 460, fill=C["surface"], r=12, stroke=C["line"], effects=SHADOW_SM)
    txt(p, 72, 412, "3. TIPOGRAFI & ELEVATION", size=11, color=C["muted"], bold=True)
    for y, sz, bld, lbl in [
        (448, 24, True, "Display / Judul Halaman — 24px Bold"),
        (488, 18, True, "Section / Modal Title — 18px Bold"),
        (524, 14, True, "Card Header / Subjudul — 14px Bold"),
        (556, 13, False, "Body / Sel Tabel — 13px Regular"),
        (586, 11, True, "Field Label / Table Head — 11px SemiBold"),
        (612, 10, False, "Metadata / Kode ASG-00001 — 10px Mono"),
    ]:
        txt(p, 72, y, lbl, size=sz, bold=bld)

    txt(p, 72, 668, "ELEVATION", size=11, color=C["muted"], bold=True)
    rect(p, 72, 696, 175, 110, fill=C["surface"], r=10, stroke=C["line"], effects=SHADOW_SM)
    txt(p, 88, 714, "Card (SM)", size=12, bold=True)
    txt(p, 88, 734, "Radius 10-12px", size=11, color=C["muted"])
    rect(p, 272, 696, 175, 110, fill=C["surface"], r=12, stroke=C["line"], effects=SHADOW_MD)
    txt(p, 288, 714, "Popover (MD)", size=12, bold=True)
    txt(p, 288, 734, "Shadow 18px", size=11, color=C["muted"])
    rect(p, 472, 696, 175, 110, fill=C["surface"], r=14, stroke=C["line"], effects=SHADOW_LG)
    txt(p, 488, 714, "Modal (LG)", size=12, bold=True)
    txt(p, 488, 734, "Shadow 36px", size=11, color=C["muted"])

    # Components
    rect(p, 722, 392, 670, 460, fill=C["surface"], r=12, stroke=C["line"], effects=SHADOW_SM)
    txt(p, 746, 412, "4. KOMPONEN INTERAKTIF", size=11, color=C["muted"], bold=True)
    button(p, 746, 448, 160, 38, "+ Penugasan baru", primary=True)
    button(p, 922, 448, 120, 38, "Batal", primary=False)
    rect(p, 1060, 448, 140, 38, fill=C["brandTint"], r=8, stroke=C["brandSoft"])
    txt(p, 1060, 448, "Tab Aktif", size=13, color=C["brand"], w=140, h=38, bold=True, align="center", valign="middle")

    txt(p, 746, 514, "Input Default & Focus", size=11, bold=True)
    rect(p, 746, 536, 280, 38, fill=C["surface"], r=8, stroke=C["line"])
    txt(p, 758, 546, "Cari kode atau judul...", size=12, color=C["faint"])
    rect(p, 1046, 536, 280, 38, fill=C["surface"], r=8, stroke=C["brand"], stroke_w=2)
    txt(p, 1058, 546, "Migrasi layanan berkas", size=12, color=C["ink"])

    txt(p, 746, 604, "Progress Bar & Avatar Pill", size=11, bold=True)
    rect(p, 746, 632, 220, 8, fill=C["hover"], r=4)
    rect(p, 746, 632, 148, 8, fill=C["brand"], r=4)
    txt(p, 978, 626, "67%", size=12, color=C["ink2"], bold=True)

    rect(p, 746, 676, 210, 44, fill=C["canvas"], r=10, stroke=C["line"])
    rect(p, 756, 684, 28, 28, fill=C["brandSoft"], r=14)
    txt(p, 756, 684, "AP", size=11, color=C["brandDeep"], w=28, h=28, bold=True, align="center", valign="middle")
    txt(p, 792, 684, "Ayu Prameswari", size=12, bold=True)
    txt(p, 792, 700, "ADMIN · IT Governance", size=10, color=C["muted"])


# ================================================================ 01 · Login
def frame_login(p):
    # Split-screen modern SaaS login
    rect(p, 0, 0, 620, 900, fill=C["brand"])
    rect(p, 0, 0, 620, 900, fill=C["dark"], opacity=0.25)
    # Decorative subtle geometric cards
    rect(p, 64, 520, 492, 220, fill=C["surface"], r=14, opacity=0.08)
    rect(p, 64, 64, 42, 42, fill="#FFFFFF", r=11)
    rect(p, 76, 76, 10, 10, fill=C["brand"], r=2)
    rect(p, 88, 82, 8, 12, fill=C["brandGlow"], r=2)
    txt(p, 120, 72, "OptiTask", size=22, color="#FFFFFF", bold=True)

    txt(p, 64, 220, "Pantau setiap penugasan\ndan progres tim IT\ndalam satu tempat.", size=32, color="#FFFFFF", w=480, bold=True)
    txt(p, 64, 368, "Pencatatan berjenjang Assignment → Activity, linimasa berurutan,\ndan pengesahan penyelesaian terverifikasi.", size=14, color=C["brandSoft"], w=460)

    txt(p, 88, 548, "KEUNGGULAN UTAMA", size=10, color=C["brandSoft"], bold=True)
    for i, line in enumerate([
        "•  Penomoran otomatis ASG-xxxxx & ACT-xxxxx bebas bentrok",
        "•  State machine 9 status tetap + validasi urutan langkah",
        "•  Dashboard KPI real-time sesuai cakupan peran RBAC",
    ]):
        txt(p, 88, 582 + i * 32, line, size=13, color="#FFFFFF", w=440)
    txt(p, 64, 836, "Capstone Project · Clean-room · 100% Data Sintetis", size=11, color=C["brandSoft"])

    # Right Login Card
    rect(p, 620, 0, 820, 900, fill=C["canvas"])
    rect(p, 820, 210, 420, 460, fill=C["surface"], r=16, stroke=C["line"], effects=SHADOW_LG)
    txt(p, 856, 250, "Masuk ke akun Anda", size=22, bold=True)
    txt(p, 856, 282, "Gunakan akun demo sintetis untuk mencoba alur peran.", size=12, color=C["muted"])

    txt(p, 856, 334, "Alamat e-mail", size=11, bold=True)
    rect(p, 856, 354, 348, 42, fill=C["surface"], r=8, stroke=C["brand"], stroke_w=2)
    txt(p, 870, 366, "ayu@example.com", size=13, color=C["ink"])

    txt(p, 856, 416, "Kata sandi", size=11, bold=True)
    rect(p, 856, 436, 348, 42, fill=C["surface"], r=8, stroke=C["line"])
    txt(p, 870, 448, "••••••••••••", size=13, color=C["ink"])

    button(p, 856, 504, 348, 44, "Masuk ke Workspace", primary=True, target_key="02_list", hs_label="masuk ke daftar")

    rect(p, 856, 568, 348, 68, fill=C["brandTint"], r=8, stroke=C["brandSoft"])
    txt(p, 870, 580, "Akun Demo (password123):", size=11, color=C["brandDeep"], bold=True)
    txt(p, 870, 600, "Admin: ayu@example.com  ·  Manager: budi@example.com", size=10, color=C["ink2"])


# ================================================================ 02 & 03 · List + Detail
def _draw_list_table(p, selected_row: int | None):
    # Filter toolbar card
    rect(p, 272, 92, 1136, 60, fill=C["surface"], r=10, stroke=C["line"], effects=SHADOW_SM)
    rect(p, 286, 104, 360, 36, fill=C["canvas"], r=8, stroke=C["line"])
    txt(p, 300, 113, "Cari kode, judul, atau catatan...", size=12, color=C["faint"])
    rect(p, 658, 104, 175, 36, fill=C["surface"], r=8, stroke=C["line"])
    txt(p, 670, 113, "Semua divisi", size=12, color=C["ink2"])
    rect(p, 845, 104, 175, 36, fill=C["surface"], r=8, stroke=C["line"])
    txt(p, 857, 113, "Semua status", size=12, color=C["ink2"])
    button(p, 1034, 104, 110, 36, "Terapkan", primary=True)
    button(p, 1154, 104, 84, 36, "Reset", primary=False)

    # Table card (left split: x=272, w=710)
    rect(p, 272, 168, 710, 680, fill=C["surface"], r=12, stroke=C["line"], effects=SHADOW_SM)
    rect(p, 272, 168, 710, 38, fill=C["hover"], r=12)
    rect(p, 272, 194, 710, 12, fill=C["hover"])
    hr(p, 272, 206, 710)
    for cx, lbl in [(290, "KODE"), (374, "JUDUL & TIPE"), (616, "PIC"), (720, "STATUS"), (918, "PROGRES")]:
        txt(p, cx, 181, lbl, size=10, color=C["muted"], bold=True)

    rows = [
        ("ASG-00001", "Migrasi layanan berkas terpusat", "Proyek · 4 aktivitas · 18 Des", "Damar P.", "IPR", 67, True),
        ("ASG-00002", "Prosedur pencadangan kuartal IV", "Operasional · 3 aktivitas · 14 Des", "Farah N.", "VRF", 100, False),
        ("ASG-00003", "Perbaikan integrasi antrean pesan", "Proyek · 5 aktivitas · 22 Des", "Gita L.", "PLN", 20, False),
        ("ASG-00004", "Penyusunan katalog layanan TI", "Layanan · 2 aktivitas · 28 Des", "Hendra W.", "NST", 0, False),
        ("ASG-00005", "Peninjauan hak akses triwulan", "Operasional · 3 aktivitas · 19 Des", "Elang S.", "WTG", 33, False),
        ("ASG-00006", "Pembaruan sertifikat TLS gateway", "Operasional · 2 aktivitas · 12 Des", "Damar P.", "DON", 100, False),
        ("ASG-00007", "Penataan ulang segmen jaringan", "Proyek · 3 aktivitas · 30 Des", "Citra H.", "CAN", 0, False),
    ]
    for i, (code, title, meta, pic, st, pct, late) in enumerate(rows):
        ry = 207 + i * 82
        if selected_row == i:
            rect(p, 273, ry, 708, 82, fill=C["brandTint"])
            rect(p, 272, ry, 3, 82, fill=C["brand"])
        hr(p, 272, ry + 82, 710)
        txt(p, 290, ry + 18, code, size=11, color=C["brand"], bold=True)
        txt(p, 374, ry + 16, title, size=13, color=C["ink"], w=240, bold=True)
        txt(p, 374, ry + 38, meta, size=11, color=C["faint"], w=240)
        if late:
            rect(p, 374, ry + 56, 72, 18, fill=STATUS_TINT["CAN"], r=9)
            txt(p, 374, ry + 56, "Terlambat", size=9, color=C["CAN"], w=72, h=18, bold=True, align="center", valign="middle")
        txt(p, 616, ry + 26, pic, size=12, color=C["ink2"])
        badge(p, 720, ry + 22, st)
        # Mini progress bar
        rect(p, 912, ry + 28, 44, 6, fill=C["hover"], r=3)
        if pct > 0:
            rect(p, 912, ry + 28, max(6, int(44 * pct / 100)), 6, fill=C["DON"] if pct == 100 else C["brand"], r=3)
        txt(p, 912, ry + 40, f"{pct}%", size=10, color=C["muted"], w=44, align="right")

        if i == 0 and selected_row is None:
            hotspot(p, 272, ry, 710, 82, "03_detail", "pilih baris ASG-00001")
        elif i == 1 and selected_row == 0:
            hotspot(p, 272, ry, 710, 82, "07_status", "buka modal verifikasi ASG-00002")

    # Pager
    txt(p, 290, 808, "Menampilkan 1–7 dari 40 penugasan", size=11, color=C["muted"])
    button(p, 868, 800, 96, 32, "Berikutnya", primary=False)


def frame_list(p):
    shell(p, "assignments", "Penugasan", "40 penugasan aktif · cakupan sesuai peran (BR-54)", "+ Penugasan baru", "04_form")
    _draw_list_table(p, selected_row=None)

    # Empty detail panel (x=998, w=410)
    rect(p, 998, 168, 410, 680, fill=C["surface"], r=12, stroke=C["line"], effects=SHADOW_SM)
    rect(p, 1171, 390, 64, 64, fill=C["brandTint"], r=32)
    txt(p, 1171, 390, "☰", size=24, color=C["brand"], w=64, h=64, align="center", valign="middle")
    txt(p, 1028, 470, "Pilih satu penugasan", size=15, color=C["ink"], w=350, bold=True, align="center")
    txt(p, 1028, 496, "Klik baris di tabel sebelah kiri untuk melihat metadata lengkap dan linimasa aktivitasnya.", size=12, color=C["muted"], w=350, align="center")


def frame_detail(p):
    shell(p, "assignments", "Penugasan", "40 penugasan aktif · cakupan sesuai peran (BR-54)", "+ Penugasan baru", "04_form")
    _draw_list_table(p, selected_row=0)

    # Populated Detail + Timeline Panel (x=998, w=410)
    rect(p, 998, 168, 410, 680, fill=C["surface"], r=12, stroke=C["line"], effects=SHADOW_SM)
    txt(p, 1022, 190, "ASG-00001", size=11, color=C["brand"], bold=True)
    txt(p, 1022, 210, "Migrasi layanan berkas ke penyimpanan terpusat", size=16, color=C["ink"], w=362, bold=True)
    badge(p, 1022, 258, "IPR")
    rect(p, 1152, 258, 76, 24, fill=STATUS_TINT["CAN"], r=12)
    txt(p, 1152, 258, "Terlambat", size=10, color=C["CAN"], w=76, h=24, bold=True, align="center", valign="middle")

    hr(p, 1022, 298, 362)
    meta_items = [
        ("DIVISI", "IT Infrastructure"),
        ("JENIS", "Proyek"),
        ("PIC UTAMA", "Damar Pratama"),
        ("TENGGAT", "2026-12-18"),
    ]
    for i, (k, v) in enumerate(meta_items):
        mx = 1022 + (i % 2) * 184
        my = 314 + (i // 2) * 48
        txt(p, mx, my, k, size=10, color=C["faint"], bold=True)
        txt(p, mx, my + 16, v, size=13, color=C["ink"])

    rect(p, 1022, 414, 362, 46, fill=C["canvas"], r=8, stroke=C["line"])
    txt(p, 1034, 424, "Catatan: Prioritas kuartal IV, koordinasi dengan unit jaringan.", size=11, color=C["ink2"], w=338)

    hr(p, 1022, 476, 362)
    txt(p, 1022, 490, "LINIMASA AKTIVITAS (4)", size=10, color=C["muted"], bold=True)
    txt(p, 1316, 490, "+ Langkah", size=11, color=C["brand"], bold=True)

    steps = [
        ("1", "Penyiapan dokumen teknis", "Damar P.", "DON"),
        ("2", "Koordinasi jadwal dengan unit", "Citra H.", "DON"),
        ("3", "Pemindahan data tahap 1", "Damar P.", "IPR"),
        ("4", "Pengujian akses & serah terima", "Citra H.", "NST"),
    ]
    for i, (seq, lbl, pic, st) in enumerate(steps):
        sy = 520 + i * 62
        if i < 3:
            rect(p, 1033, sy + 24, 2, 38, fill=C["line"])
        rect(p, 1022, sy + 2, 24, 24, fill=STATUS_TINT[st], r=12, stroke=C[st], stroke_w=1)
        txt(p, 1022, sy + 2, seq, size=10, color=C[st], w=24, h=24, bold=True, align="center", valign="middle")
        txt(p, 1056, sy + 2, lbl, size=12, color=C["ink"], w=200, bold=True)
        txt(p, 1056, sy + 20, pic, size=11, color=C["faint"])
        badge(p, 1266, sy + 4, st)

    # Bottom action bar inside detail panel
    hr(p, 1022, 774, 362)
    button(p, 1022, 790, 210, 40, "Sahkan / Ubah Status", primary=True, target_key="07_status", hs_label="ubah status / verifikasi")
    button(p, 1244, 790, 140, 40, "Edit Metadata", primary=False)


# ================================================================ 04 · Modal Form
def frame_form(p):
    frame_list(p)
    rect(p, 0, 0, 1440, 900, fill=C["dark"], opacity=0.45)
    rect(p, 370, 130, 700, 630, fill=C["surface"], r=16, stroke=C["line"], effects=SHADOW_LG)

    txt(p, 402, 162, "Penugasan baru", size=20, bold=True)
    txt(p, 402, 190, "Kode ASG-xxxxx dibuat otomatis di dalam transaksi saat disimpan (BR-01).", size=12, color=C["muted"])
    txt(p, 1024, 164, "✕", size=16, color=C["muted"], w=24, h=24, align="center", valign="middle")
    hotspot(p, 1018, 158, 36, 36, "02_list", "tutup modal form")

    hr(p, 370, 224, 700)

    txt(p, 402, 244, "Judul penugasan *", size=11, bold=True)
    rect(p, 402, 266, 636, 40, fill=C["surface"], r=8, stroke=C["brand"], stroke_w=2)
    txt(p, 416, 277, "Pembaruan kebijakan akses VPN internal", size=13, color=C["ink"])

    fields = [
        ("Divisi *", "IT Infrastructure", 402, 326),
        ("Jenis Penugasan *", "Operasional", 732, 326),
        ("PIC Utama *", "Damar Pratama", 402, 406),
        ("Tenggat *", "2026-12-30", 732, 406),
    ]
    for lbl, val, fx, fy in fields:
        txt(p, fx, fy, lbl, size=11, bold=True)
        rect(p, fx, fy + 22, 306, 40, fill=C["surface"], r=8, stroke=C["line"])
        txt(p, fx + 14, fy + 33, val, size=13, color=C["ink"])

    txt(p, 402, 488, "Anggota tim (opsional)", size=11, bold=True)
    rect(p, 402, 510, 636, 42, fill=C["surface"], r=8, stroke=C["line"])
    rect(p, 412, 519, 110, 24, fill=C["brandTint"], r=12, stroke=C["brandSoft"])
    txt(p, 412, 519, "Citra H.  ×", size=11, color=C["brandDeep"], w=110, h=24, align="center", valign="middle")
    rect(p, 530, 519, 110, 24, fill=C["brandTint"], r=12, stroke=C["brandSoft"])
    txt(p, 530, 519, "Farah N.  ×", size=11, color=C["brandDeep"], w=110, h=24, align="center", valign="middle")

    txt(p, 402, 570, "Catatan / ringkasan", size=11, bold=True)
    rect(p, 402, 592, 636, 72, fill=C["surface"], r=8, stroke=C["line"])
    txt(p, 416, 604, "Koordinasikan jadwal pemeliharaan dengan tim jaringan.", size=12, color=C["faint"])

    hr(p, 370, 686, 700)
    button(p, 796, 702, 100, 38, "Batal", primary=False, target_key="02_list", hs_label="batal form")
    button(p, 908, 702, 130, 38, "Simpan", primary=True, target_key="03_detail", hs_label="simpan penugasan baru")


# ================================================================ 05 · Data Referensi
def frame_master(p):
    shell(p, "master", "Data Referensi", "Divisi, jenis penugasan, dan daftar pengguna aktif.", None, None)

    # Divisi card
    rect(p, 272, 92, 556, 330, fill=C["surface"], r=12, stroke=C["line"], effects=SHADOW_SM)
    txt(p, 294, 112, "DIVISI (5)", size=11, color=C["muted"], bold=True)
    hr(p, 272, 142, 556)
    divs = [
        ("IT Infrastructure", "2 pengguna · 11 penugasan"),
        ("Application Development", "2 pengguna · 9 penugasan"),
        ("IT Governance", "1 pengguna · 7 penugasan"),
        ("IT Security", "2 pengguna · 7 penugasan"),
        ("Service Desk", "1 pengguna · 6 penugasan"),
    ]
    for i, (nm, cnt) in enumerate(divs):
        dy = 143 + i * 42
        txt(p, 294, dy + 12, nm, size=13, color=C["ink"], bold=True)
        txt(p, 620, dy + 13, cnt, size=11, color=C["faint"], w=186, align="right")
        hr(p, 272, dy + 42, 556)
    rect(p, 292, 366, 396, 38, fill=C["canvas"], r=8, stroke=C["line"])
    txt(p, 306, 376, "Nama divisi baru...", size=12, color=C["faint"])
    button(p, 700, 366, 108, 38, "Tambah", primary=True)

    # Jenis card
    rect(p, 852, 92, 556, 330, fill=C["surface"], r=12, stroke=C["line"], effects=SHADOW_SM)
    txt(p, 874, 112, "JENIS PENUGASAN (3)", size=11, color=C["muted"], bold=True)
    hr(p, 852, 142, 556)
    for i, (nm, cnt) in enumerate([("Proyek", "15 penugasan"), ("Operasional", "14 penugasan"), ("Permintaan Layanan", "11 penugasan")]):
        ty = 143 + i * 48
        txt(p, 874, ty + 15, nm, size=13, color=C["ink"], bold=True)
        txt(p, 1220, ty + 16, cnt, size=11, color=C["faint"], w=166, align="right")
        hr(p, 852, ty + 48, 556)
    rect(p, 872, 366, 396, 38, fill=C["canvas"], r=8, stroke=C["line"])
    txt(p, 886, 376, "Nama jenis penugasan baru...", size=12, color=C["faint"])
    button(p, 1280, 366, 108, 38, "Tambah", primary=True)

    # Users table
    rect(p, 272, 444, 1136, 414, fill=C["surface"], r=12, stroke=C["line"], effects=SHADOW_SM)
    txt(p, 294, 464, "PENGGUNA AKTIF (8)", size=11, color=C["muted"], bold=True)
    rect(p, 272, 492, 1136, 36, fill=C["hover"])
    hr(p, 272, 492, 1136)
    hr(p, 272, 528, 1136)
    for cx, lbl in [(294, "NAMA"), (520, "E-MAIL"), (780, "PERAN"), (940, "DIVISI"), (1260, "STATUS")]:
        txt(p, cx, 504, lbl, size=10, color=C["muted"], bold=True)

    usrs = [
        ("Ayu Prameswari", "ayu@example.com", "ADMIN", "IT Governance"),
        ("Budi Santoso", "budi@example.com", "MANAGER", "IT Infrastructure"),
        ("Citra Hartono", "citra@example.com", "MANAGER", "Application Development"),
        ("Damar Pratama", "damar@example.com", "PIC", "IT Infrastructure"),
        ("Elang Saputra", "elang@example.com", "PIC", "Service Desk"),
        ("Farah Nabila", "farah@example.com", "PIC", "Application Development"),
    ]
    for i, (nm, em, rl, dv) in enumerate(usrs):
        uy = 529 + i * 52
        txt(p, 294, uy + 17, nm, size=13, bold=True)
        txt(p, 520, uy + 18, em, size=12, color=C["ink2"])
        rect(p, 780, uy + 14, 82, 24, fill=C["brandTint"] if rl == "ADMIN" else C["canvas"], r=12, stroke=C["line"])
        txt(p, 780, uy + 14, rl, size=10, color=C["brandDeep"] if rl == "ADMIN" else C["ink2"], w=82, h=24, bold=True, align="center", valign="middle")
        txt(p, 940, uy + 18, dv, size=12, color=C["ink2"])
        rect(p, 1260, uy + 22, 8, 8, fill=C["DON"], r=4)
        txt(p, 1276, uy + 18, "Aktif", size=12, color=C["DON"], bold=True)
        hr(p, 272, uy + 52, 1136)


# ================================================================ 06 · Dashboard
def frame_dash(p):
    shell(p, "dashboard", "Dashboard", "Ringkasan KPI & beban kerja (mengacu docs/kpi.md)", "+ Penugasan baru", "04_form")

    kpis = [
        ("TOTAL AKTIF", "32", "+4 minggu ini", C["brand"], "02_list"),
        ("DIKERJAKAN", "18", "56% dari aktif", C["IPR"], "02_list"),
        ("TERLAMBAT", "6", "Overdue rate 24%", C["CAN"], "02_list"),
        ("MENUNGGU VERIFIKASI", "3", "Perlu pengesahan", C["VRF"], "03_detail"),
        ("SELESAI BULAN INI", "7", "Avg cycle 6 hari", C["DON"], "02_list"),
    ]
    for i, (lbl, val, sub, col, target_k) in enumerate(kpis):
        kx = 272 + i * 230
        rect(p, kx, 92, 214, 114, fill=C["surface"], r=12, stroke=C["line"], effects=SHADOW_SM)
        rect(p, kx, 92, 214, 4, fill=col, r=2)
        txt(p, kx + 18, 110, lbl, size=9, color=C["muted"], bold=True)
        txt(p, kx + 18, 130, val, size=30, color=C["ink"], bold=True)
        txt(p, kx + 18, 174, sub, size=11, color=col, bold=True)
        hotspot(p, kx, 92, 214, 114, target_k, f"drill-down KPI {lbl}")

    # Chart 1: Tren Bulanan
    rect(p, 272, 226, 680, 300, fill=C["surface"], r=12, stroke=C["line"], effects=SHADOW_SM)
    txt(p, 296, 246, "Tren Penyelesaian Bulanan (FR-31)", size=14, bold=True)
    txt(p, 296, 266, "Throughput penugasan masuk DON per bulan (Asia/Jakarta)", size=11, color=C["muted"])
    months = [("Jul", 4, 62), ("Agu", 6, 94), ("Sep", 5, 78), ("Okt", 8, 126), ("Nov", 7, 110), ("Des", 10, 156)]
    for i, (m, cnt, bh) in enumerate(months):
        bx = 324 + i * 100
        by = 468 - bh
        rect(p, bx, by, 52, bh, fill=C["brand"], r=6)
        txt(p, bx, by - 18, str(cnt), size=11, color=C["ink2"], w=52, bold=True, align="center")
        txt(p, bx, 480, m, size=11, color=C["muted"], w=52, align="center")

    # Chart 2: Sebaran Status
    rect(p, 972, 226, 436, 300, fill=C["surface"], r=12, stroke=C["line"], effects=SHADOW_SM)
    txt(p, 996, 246, "Distribusi Status Penugasan", size=14, bold=True)
    txt(p, 996, 266, "Komposisi 9 status tetap", size=11, color=C["muted"])
    bars = [("IPR", 18, 240), ("DON", 7, 110), ("VRF", 3, 52), ("CAN", 3, 52), ("PLN", 2, 36), ("NST", 2, 36), ("HLD", 2, 36), ("WTG", 1, 20)]
    for i, (st, cnt, bw) in enumerate(bars):
        by = 300 + i * 26
        txt(p, 996, by, st, size=11, color=C["ink2"], bold=True)
        rect(p, 1044, by + 3, 280, 10, fill=C["hover"], r=5)
        rect(p, 1044, by + 3, bw, 10, fill=C[st], r=5)
        txt(p, 1336, by, str(cnt), size=11, color=C["muted"], w=44, align="right")

    # Chart 3: Beban per PIC
    rect(p, 272, 546, 558, 304, fill=C["surface"], r=12, stroke=C["line"], effects=SHADOW_SM)
    txt(p, 296, 566, "Beban Kerja per PIC (BR-43)", size=14, bold=True)
    txt(p, 296, 586, "Aktivitas aktif yang belum selesai (status bukan DON/CAN)", size=11, color=C["muted"])
    pics = [("Farah Nabila", 9, 250), ("Damar Pratama", 7, 195), ("Elang Saputra", 6, 168), ("Gita Lestari", 4, 112), ("Hendra Wijaya", 3, 84)]
    for i, (nm, cnt, bw) in enumerate(pics):
        py = 626 + i * 42
        txt(p, 296, py, nm, size=12, color=C["ink2"])
        rect(p, 430, py + 4, 310, 12, fill=C["hover"], r=6)
        rect(p, 430, py + 4, bw, 12, fill=C["brandGlow"], r=6)
        txt(p, 750, py, f"{cnt} akt", size=11, color=C["muted"], w=56, align="right")

    # Chart 4: Status per Divisi
    rect(p, 850, 546, 558, 304, fill=C["surface"], r=12, stroke=C["line"], effects=SHADOW_SM)
    txt(p, 874, 566, "Terlambat per Divisi (BR-39)", size=14, bold=True)
    txt(p, 874, 586, "Penugasan melewati tenggat dan belum selesai", size=11, color=C["muted"])
    for i, (dv, cnt, bw) in enumerate([("IT Infrastructure", 3, 210), ("Service Desk", 2, 140), ("Application Dev", 1, 70), ("IT Governance", 0, 0)]):
        dy = 632 + i * 48
        txt(p, 874, dy, dv, size=12, color=C["ink2"])
        rect(p, 1020, dy + 4, 290, 12, fill=C["hover"], r=6)
        if bw > 0:
            rect(p, 1020, dy + 4, bw, 12, fill=C["CAN"], r=6)
        txt(p, 1320, dy, str(cnt), size=12, color=C["CAN"] if cnt > 0 else C["muted"], w=56, bold=True, align="right")


# ================================================================ 07 · Ubah Status
def frame_status(p):
    frame_detail(p)
    rect(p, 0, 0, 1440, 900, fill=C["dark"], opacity=0.45)
    rect(p, 430, 165, 580, 570, fill=C["surface"], r=16, stroke=C["line"], effects=SHADOW_LG)

    txt(p, 462, 196, "Pengesahan Penyelesaian (VRF → DON)", size=19, bold=True)
    txt(p, 462, 224, "ASG-00002 · Prosedur pencadangan kuartal IV (BR-51)", size=12, color=C["muted"])
    hr(p, 430, 256, 580)

    txt(p, 462, 276, "Pilih keputusan:", size=11, bold=True)
    opts = [
        (True, "Sahkan & Tutup (DON)", "Menyetujui penyelesaian seluruh aktivitas."),
        (False, "Kembalikan ke In Progress (IPR)", "Revisi diperlukan sebelum disahkan."),
    ]
    for i, (on, lbl, desc) in enumerate(opts):
        oy = 300 + i * 68
        rect(p, 462, oy, 516, 58, fill=C["brandTint"] if on else C["surface"], r=10, stroke=C["brand"] if on else C["line"], stroke_w=2 if on else 1)
        rect(p, 480, oy + 20, 18, 18, fill=C["surface"], r=9, stroke=C["brand"] if on else C["faint"], stroke_w=2)
        if on:
            rect(p, 485, oy + 25, 8, 8, fill=C["brand"], r=4)
        txt(p, 510, oy + 11, lbl, size=13, color=C["ink"], bold=True)
        txt(p, 510, oy + 31, desc, size=11, color=C["muted"])

    txt(p, 462, 448, "Tautan dokumen / berita acara (opsional, BR-55)", size=11, bold=True)
    rect(p, 462, 470, 516, 38, fill=C["surface"], r=8, stroke=C["line"])
    txt(p, 476, 480, "https://docs.example.com/ba-2026-014", size=12, color=C["ink"])

    txt(p, 462, 524, "Catatan verifikasi *", size=11, bold=True)
    rect(p, 462, 546, 516, 78, fill=C["surface"], r=8, stroke=C["line"])
    txt(p, 476, 558, "Sesuai berita acara pengujian BA-2026-014.", size=12, color=C["ink2"])

    hr(p, 430, 650, 580)
    button(p, 766, 668, 96, 38, "Batal", primary=False, target_key="03_detail", hs_label="batal verifikasi")
    button(p, 874, 668, 104, 38, "Sahkan", primary=True, target_key="03_detail", hs_label="simpan verifikasi")


# ================================================================ 08 · Empty / Loading / Error
def frame_states(p):
    rect(p, 0, 0, 1440, 900, fill=C["canvas"])
    rect(p, 0, 0, 1440, 76, fill=C["surface"], stroke=C["line"])
    txt(p, 48, 22, "Tiga Keadaan Wajib UI (Empty · Loading · Error)", size=20, bold=True)
    txt(p, 48, 48, "Rujukan implementasi loading.tsx, error.tsx, dan empty state pada tiap modul.", size=12, color=C["muted"])

    # Card 1: Empty
    rect(p, 48, 112, 420, 420, fill=C["surface"], r=14, stroke=C["line"], effects=SHADOW_SM)
    txt(p, 72, 134, "1. EMPTY STATE", size=10, color=C["muted"], bold=True)
    rect(p, 224, 200, 68, 68, fill=C["brandTint"], r=34)
    txt(p, 224, 200, "∅", size=24, color=C["brand"], w=68, h=68, align="center", valign="middle")
    txt(p, 78, 290, "Belum ada penugasan", size=16, w=360, bold=True, align="center")
    txt(p, 78, 318, "Mulai dengan membuat penugasan pertama atau ubah filter pencarian Anda.", size=12, color=C["muted"], w=360, align="center")
    button(p, 178, 382, 160, 38, "+ Penugasan baru", primary=True)

    # Card 2: Skeleton Loading
    rect(p, 510, 112, 420, 420, fill=C["surface"], r=14, stroke=C["line"], effects=SHADOW_SM)
    txt(p, 534, 134, "2. LOADING SKELETON", size=10, color=C["muted"], bold=True)
    for i in range(6):
        sy = 186 + i * 50
        rect(p, 534, sy, 68, 14, fill=C["hover"], r=6)
        rect(p, 616, sy, 210, 14, fill=C["hover"], r=6)
        rect(p, 840, sy, 64, 20, fill=C["hover"], r=10)
        hr(p, 534, sy + 36, 372)

    # Card 3: Error State
    rect(p, 972, 112, 420, 420, fill=C["surface"], r=14, stroke=C["line"], effects=SHADOW_SM)
    txt(p, 996, 134, "3. ERROR STATE", size=10, color=C["muted"], bold=True)
    rect(p, 1148, 198, 68, 68, fill=STATUS_TINT["CAN"], r=34)
    txt(p, 1148, 198, "!", size=26, color=C["CAN"], w=68, h=68, bold=True, align="center", valign="middle")
    txt(p, 1002, 288, "Gagal memuat data", size=16, w=360, bold=True, align="center")
    txt(p, 1002, 316, "Terjadi gangguan koneksi ke server basis data.", size=12, color=C["muted"], w=360, align="center")
    txt(p, 1002, 344, "request_id: 01HQ8Z9X2K", size=11, color=C["faint"], w=360, align="center")
    button(p, 1112, 388, 140, 38, "Coba lagi", primary=True)


# ================================================================ 09 · Mobile Daftar
def frame_mobile_list(p):
    rect(p, 0, 0, 390, 860, fill=C["canvas"])
    rect(p, 0, 0, 390, 60, fill=C["surface"], stroke=C["line"])
    rect(p, 16, 16, 28, 28, fill=C["brand"], r=8)
    txt(p, 54, 20, "Penugasan", size=16, bold=True)
    button(p, 294, 14, 80, 32, "+ Baru", primary=True, target_key="04_form", hs_label="mobile baru")

    rect(p, 16, 74, 358, 38, fill=C["surface"], r=8, stroke=C["line"])
    txt(p, 28, 84, "Cari kode atau judul...", size=12, color=C["faint"])

    cards = [
        ("ASG-00001", "Migrasi layanan berkas terpusat", "IT Infra · Damar P.", "IPR", True),
        ("ASG-00002", "Prosedur pencadangan kuartal IV", "App Dev · Farah N.", "VRF", False),
        ("ASG-00003", "Perbaikan integrasi antrean pesan", "IT Gov · Gita L.", "PLN", False),
        ("ASG-00004", "Penyusunan katalog layanan TI", "IT Security · Hendra W.", "NST", False),
        ("ASG-00005", "Peninjauan hak akses triwulan", "Service Desk · Elang S.", "WTG", False),
    ]
    for i, (code, title, sub, st, late) in enumerate(cards):
        cy = 128 + i * 136
        rect(p, 16, cy, 358, 122, fill=C["surface"], r=12, stroke=C["line"], effects=SHADOW_SM)
        txt(p, 32, cy + 16, code, size=11, color=C["brand"], bold=True)
        if late:
            rect(p, 284, cy + 14, 74, 20, fill=STATUS_TINT["CAN"], r=10)
            txt(p, 284, cy + 14, "Terlambat", size=9, color=C["CAN"], w=74, h=20, bold=True, align="center", valign="middle")
        txt(p, 32, cy + 38, title, size=14, color=C["ink"], w=324, bold=True)
        txt(p, 32, cy + 62, sub, size=11, color=C["muted"])
        badge(p, 32, cy + 84, st)
        if i == 0:
            hotspot(p, 16, cy, 358, 122, "10_mob_detail", "buka detail mobile")


# ================================================================ 10 · Mobile Detail
def frame_mobile_detail(p):
    rect(p, 0, 0, 390, 860, fill=C["canvas"])
    rect(p, 0, 0, 390, 60, fill=C["surface"], stroke=C["line"])
    txt(p, 16, 20, "← Penugasan", size=14, color=C["brand"], bold=True)
    hotspot(p, 10, 12, 118, 36, "09_mob_list", "kembali ke daftar mobile")

    rect(p, 16, 76, 358, 250, fill=C["surface"], r=12, stroke=C["line"], effects=SHADOW_SM)
    txt(p, 32, 94, "ASG-00001", size=11, color=C["brand"], bold=True)
    txt(p, 32, 114, "Migrasi layanan berkas terpusat", size=17, w=326, bold=True)
    badge(p, 32, 164, "IPR")
    hr(p, 32, 204, 326)
    txt(p, 32, 220, "PIC UTAMA", size=10, color=C["faint"], bold=True)
    txt(p, 32, 236, "Damar Pratama", size=13)
    txt(p, 210, 220, "TENGGAT", size=10, color=C["faint"], bold=True)
    txt(p, 210, 236, "2026-12-18", size=13)
    txt(p, 32, 272, "DIVISI", size=10, color=C["faint"], bold=True)
    txt(p, 32, 288, "IT Infrastructure", size=13)

    rect(p, 16, 342, 358, 390, fill=C["surface"], r=12, stroke=C["line"], effects=SHADOW_SM)
    txt(p, 32, 362, "LINIMASA AKTIVITAS (4)", size=10, color=C["muted"], bold=True)
    for i, (seq, lbl, st) in enumerate([
        ("1", "Penyiapan dokumen teknis", "DON"),
        ("2", "Koordinasi jadwal unit", "DON"),
        ("3", "Pemindahan data tahap 1", "IPR"),
        ("4", "Pengujian & serah terima", "NST"),
    ]):
        sy = 396 + i * 80
        if i < 3:
            rect(p, 43, sy + 24, 2, 56, fill=C["line"])
        rect(p, 32, sy + 2, 24, 24, fill=STATUS_TINT[st], r=12, stroke=C[st], stroke_w=1)
        txt(p, 32, sy + 2, seq, size=10, color=C[st], w=24, h=24, bold=True, align="center", valign="middle")
        txt(p, 66, sy + 2, lbl, size=12, color=C["ink"], w=175, bold=True)
        badge(p, 244, sy + 2, st)

    # Sticky bottom CTA (one-handed, NFR-23)
    rect(p, 0, 772, 390, 88, fill=C["surface"], stroke=C["line"], effects=SHADOW_MD)
    button(p, 16, 792, 358, 46, "Ubah Status / Sahkan", primary=True, target_key="07_status", hs_label="mobile ubah status")


# ================================================================ build
FRAMES = [
    ("00_tokens", "00 · Design System", 1440, 900, frame_tokens),
    ("01_login", "01 · Login", 1440, 900, frame_login),
    ("02_list", "02 · Daftar Penugasan", 1440, 900, frame_list),
    ("03_detail", "03 · Detail + Linimasa", 1440, 900, frame_detail),
    ("04_form", "04 · Modal Form", 1440, 900, frame_form),
    ("05_master", "05 · Data Referensi", 1440, 900, frame_master),
    ("06_dash", "06 · Dashboard", 1440, 900, frame_dash),
    ("07_status", "07 · Ubah Status", 1440, 900, frame_status),
    ("08_states", "08 · Empty / Loading / Error", 1440, 900, frame_states),
    ("09_mob_list", "09 · Mobile · Daftar", 390, 860, frame_mobile_list),
    ("10_mob_detail", "10 · Mobile · Detail", 390, 860, frame_mobile_detail),
]


def run_cli(script: list[dict], path_in: str | None, path_out: str):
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
    lines = res.stdout.splitlines()
    results = []
    fails = []
    for ln in lines:
        try:
            obj = json.loads(ln)
            results.append(obj)
            if not obj.get("ok"):
                fails.append(ln)
        except json.JSONDecodeError:
            fails.append(ln)
    return results, fails


def main():
    os.makedirs(TMP, exist_ok=True)
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    os.makedirs(PREVIEW_DIR, exist_ok=True)

    # Tahap 1: Buat 11 frame
    stage1 = []
    x = 0
    for _, name, w, h, _ in FRAMES:
        stage1.append({"command": "frame.create", "params": {"name": name, "x": x, "y": 0, "width": w, "height": h}})
        x += w + 120
    p1 = os.path.join(TMP, "p1.figcraft")
    r1, f1 = run_cli(stage1, None, p1)
    print(f"tahap 1 (frame): {len(r1)} perintah, gagal {len(f1)}")

    frame_map = {key: res["result"]["id"] for (key, _, _, _, _), res in zip(FRAMES, r1)}

    # Tahap 2: Isi konten frame & kumpulkan index hotspot
    cmds.clear()
    hotspots.clear()
    for key, _, _, _, fn in FRAMES:
        fn(frame_map[key])

    p2 = os.path.join(TMP, "p2.figcraft")
    r2, f2 = run_cli(cmds, p1, p2)
    print(f"tahap 2 (konten): {len(r2)} perintah, gagal {len(f2)}")
    for ln in f2[:5]:
        print("  err2:", ln)

    # Tahap 3: Pasang prototype flow + interaksi klik langsung di .figcraft
    stage3 = [
        {"command": "proto.settings", "params": {"device": "Custom size", "width": 1440, "height": 900}},
        {"command": "proto.flow.add", "params": {"start": frame_map["01_login"], "name": "Alur Utama (Login)"}},
        {"command": "proto.flow.add", "params": {"start": frame_map["02_list"], "name": "Alur Penugasan"}},
        {"command": "proto.flow.add", "params": {"start": frame_map["09_mob_list"], "name": "Alur Mobile"}},
    ]
    for hs_name, cmd_idx, target_key in hotspots:
        hs_id = r2[cmd_idx].get("result", {}).get("id")
        dest_id = frame_map[target_key]
        if hs_id and dest_id:
            stage3.append(
                {
                    "command": "proto.interaction.add",
                    "params": {
                        "id": hs_id,
                        "trigger": {"type": "onClick"},
                        "action": {"type": "navigate", "dest": dest_id},
                        "transition": {"type": "dissolve", "durationMs": 140},
                    },
                }
            )

    p3 = os.path.join(TMP, "p3.figcraft")
    r3, f3 = run_cli(stage3, p2, p3)
    print(f"tahap 3 (prototype): {len(r3)} perintah ({len(hotspots)} hotspot), gagal {len(f3)}")
    for ln in f3[:5]:
        print("  err3:", ln)

    shutil.copy2(p3, OUT)
    print("selesai:", OUT, os.path.getsize(OUT), "bytes")

    # Export preview PNGs
    exp = subprocess.run(
        [CLI, "export", OUT, "-o", PREVIEW_DIR, "--format", "png", "--scale", "1"],
        capture_output=True,
        text=True,
    )
    if exp.returncode != 0:
        print("export warning:", exp.stdout, exp.stderr)
    else:
        print("preview PNG diperbarui di:", PREVIEW_DIR)


if __name__ == "__main__":
    main()
