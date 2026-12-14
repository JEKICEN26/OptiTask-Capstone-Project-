#!/usr/bin/env python3
"""
Membangun ulang file desain Gate 3 OptiTask (Modern SaaS Sidebar + Indigo)
dengan ikon vektor SVG, tata letak simetris, detail skema lengkap,
serta prototype interaktif langsung di FigCraft.

Jalankan dari akar repo:
    python tools/design/generate_design.py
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
    "brand": "#4F46E5",
    "brandDeep": "#4338CA",
    "brandTint": "#EEF2FF",
    "brandSoft": "#C7D2FE",
    "brandGlow": "#6366F1",
    "ink": "#0F172A",
    "ink2": "#334155",
    "muted": "#64748B",
    "faint": "#94A3B8",
    "surface": "#FFFFFF",
    "canvas": "#F8FAFC",
    "line": "#E2E8F0",
    "hover": "#F1F5F9",
    "dark": "#0F172A",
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

# SVG path (koordinat 24x24, diskalakan otomatis oleh FigCraft via width/height)
ICONS = {
    "dash": "M3 3h7v9H3V3zm11 0h7v5h-7V3zm0 9h7v9h-7v-9zM3 16h7v5H3v-5z",
    "list": "M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2M9 5a2 2 0 0 0 2 2h2a2 2 0 0 0 2-2M9 5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2m-6 7h6m-6 4h4",
    "db": "M12 3c4.97 0 9 1.34 9 3s-4.03 3-9 3-9-1.34-9-3 4.03-3 9-3zm9 6c0 1.66-4.03 3-9 3s-9-1.34-9-3m18 5c0 1.66-4.03 3-9 3s-9-1.34-9-3m0-8v12c0 1.66 4.03 3 9 3s9-1.34 9-3V6",
    "search": "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zm10 17-4.35-4.35",
    "chevron": "M6 9l6 6 6-6",
    "calendar": "M8 2v4m8-4v4M3 10h18M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z",
    "logout": "M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4m7 14 5-5-5-5m5 5H9",
    "check": "M20 6L9 17l-5-5",
    "clock": "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 4v6l4 2",
    "alert": "M12 9v4m0 4h.01M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z",
    "layers": "M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5",
    "link": "M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71",
    "back": "M19 12H5m7-7-7 7 7 7",
    "plus": "M12 5v14M5 12h14",
    "close": "M18 6L6 18M6 6l12 12",
}

SHADOW_SM = [{"type": "dropShadow", "color": "#0F172A0D", "offset": [0, 1], "radius": 3, "spread": 0}]
SHADOW_MD = [{"type": "dropShadow", "color": "#0F172A14", "offset": [0, 6], "radius": 18, "spread": 0}]
SHADOW_LG = [{"type": "dropShadow", "color": "#0F172A24", "offset": [0, 16], "radius": 36, "spread": 0}]

cmds: list[dict] = []
# (hotspot_name, cmd_index, target_key, kind, overlay_anchor, overlay_bg)
hotspots: list[tuple[str, int, str | None, str, str | None, str | None]] = []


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


def txt(p, x, y, s, size=14, color=None, w=None, bold=False, align="left", name=None):
    props: dict = {"fontSize": size, "fill": color or C["ink"], "textAlign": align}
    if bold:
        props["fontStyle"] = "Bold"
    node: dict = {"type": "text", "x": x, "y": y, "text": s, "parent": p, "props": props}
    if w:
        node["width"] = w
    if name:
        node["name"] = name
    idx = len(cmds)
    cmds.append({"command": "node.create", "params": node})
    return idx


def ctxt(p, x, y, w, h, s, size=12, color=None, bold=False):
    """Teks terpusat secara matematis (horizontal & vertikal) di dalam kotak (x, y, w, h)."""
    ty = y + max(0, round((h - size * 1.28) / 2))
    return txt(p, x, ty, s, size=size, color=color, w=w, bold=bold, align="center")


def icon(p, x, y, sz, key, color=None, stroke_w=1.8):
    """Ikon vektor SVG yang tajam."""
    props: dict = {
        "fill": "none",
        "stroke": color or C["muted"],
        "strokeWeight": stroke_w,
        "strokeCap": "round",
        "strokeJoin": "round",
    }
    node = {
        "type": "vector",
        "x": x,
        "y": y,
        "width": sz,
        "height": sz,
        "parent": p,
        "path": ICONS[key],
        "props": props,
        "name": f"icon · {key}",
    }
    cmds.append({"command": "node.create", "params": node})


def hr(p, x, y, w, color=None):
    rect(p, x, y, w, 1, fill=color or C["line"])


def hotspot(
    p,
    x,
    y,
    w,
    h,
    target_key: str | None,
    label: str,
    kind: str = "navigate",
    anchor: str | None = None,
    bg: str | None = None,
):
    name = f"hotspot · {label}"
    idx = rect(p, x, y, w, h, fill=C["brand"], r=8, opacity=0.0, name=name)
    hotspots.append((name, idx, target_key, kind, anchor, bg))


def button(p, x, y, w, h, label, primary=True, target_key=None, hs_label=None):
    fill = C["brand"] if primary else C["surface"]
    stroke = None if primary else C["line"]
    fg = "#FFFFFF" if primary else C["ink2"]
    eff = SHADOW_SM if primary else None
    rect(p, x, y, w, h, fill=fill, r=8, stroke=stroke, effects=eff)
    ctxt(p, x, y, w, h, label, size=13, color=fg, bold=primary)
    if target_key:
        hotspot(p, x, y, w, h, target_key, hs_label or label)


def badge(p, x, y, code, label=None):
    label = label or dict(STATUS)[code]
    w = 24 + (len(code) * 7) + 8 + (len(label) * 6) + 8
    rect(p, x, y, w, 24, fill=STATUS_TINT[code], r=12, stroke=C[code], stroke_w=1)
    rect(p, x + 9, y + 8, 7, 7, fill=C[code], r=4)
    txt(p, x + 21, y + 5, code, size=10, color=C[code], bold=True)
    txt(p, x + 21 + len(code) * 7 + 4, y + 5, label, size=10, color=C["ink2"])
    return w


def shell(p, active_key: str, title: str, subtitle: str, cta_label: str | None = None, cta_target: str | None = None):
    rect(p, 0, 0, 1440, 900, fill=C["canvas"], name="canvas-bg")

    # Sidebar (240px)
    rect(p, 0, 0, 240, 900, fill=C["surface"], stroke=C["line"], name="sidebar")
    rect(p, 20, 18, 34, 34, fill=C["brand"], r=9, effects=SHADOW_SM)
    icon(p, 28, 26, 18, "layers", "#FFFFFF", stroke_w=2.0)
    txt(p, 64, 18, "OptiTask", size=16, color=C["ink"], bold=True)
    txt(p, 64, 38, "IT Assignment Hub", size=10, color=C["muted"])
    hr(p, 16, 68, 208)

    txt(p, 20, 84, "MENU UTAMA", size=10, color=C["faint"], bold=True)
    nav_items = [
        ("dashboard", "Dashboard", "dash", "06_dash", None),
        ("assignments", "Penugasan", "list", "02_list", "32"),
        ("master", "Data Referensi", "db", "05_master", None),
    ]
    for i, (key, label, ic, target_key, pill) in enumerate(nav_items):
        ny = 108 + i * 44
        is_act = key == active_key
        if is_act:
            rect(p, 12, ny, 216, 38, fill=C["brandTint"], r=8)
            rect(p, 12, ny + 8, 3, 22, fill=C["brand"], r=2)
        icon(p, 24, ny + 11, 16, ic, C["brand"] if is_act else C["muted"], stroke_w=2.0 if is_act else 1.7)
        txt(p, 50, ny + 10, label, size=13, color=C["brand"] if is_act else C["ink2"], bold=is_act)
        if pill:
            rect(p, 184, ny + 9, 32, 20, fill=C["brandSoft"] if is_act else C["hover"], r=10)
            ctxt(p, 184, ny + 9, 32, 20, pill, size=10, color=C["brandDeep"] if is_act else C["muted"], bold=True)
        if not is_act:
            hotspot(p, 12, ny, 216, 38, target_key, f"nav {label}")

    # Bottom user card
    hr(p, 16, 804, 208)
    rect(p, 14, 816, 212, 68, fill=C["canvas"], r=10, stroke=C["line"])
    rect(p, 24, 832, 36, 36, fill=C["brandSoft"], r=18)
    ctxt(p, 24, 832, 36, 36, "AP", size=12, color=C["brandDeep"], bold=True)
    txt(p, 68, 830, "Ayu Prameswari", size=12, color=C["ink"], bold=True)
    txt(p, 68, 848, "ADMIN · IT Gov", size=10, color=C["muted"])
    icon(p, 198, 842, 16, "logout", C["muted"])
    hotspot(p, 190, 834, 30, 30, "01_login", "keluar ke login")

    # Topbar (x=240..1440, h=68)
    rect(p, 240, 0, 1200, 68, fill=C["surface"], stroke=C["line"], name="topbar")
    txt(p, 272, 14, title, size=19, color=C["ink"], bold=True)
    txt(p, 272, 40, subtitle, size=12, color=C["muted"])

    # Quick search + optional CTA (symmetrical right margin at x=1408)
    search_x = 972 if cta_label else 1152
    rect(p, search_x, 16, 256, 36, fill=C["canvas"], r=8, stroke=C["line"])
    icon(p, search_x + 12, 26, 15, "search", C["faint"])
    txt(p, search_x + 34, 25, "Cari cepat (ASG / judul)...", size=12, color=C["faint"])
    rect(p, search_x + 220, 22, 28, 24, fill=C["surface"], r=5, stroke=C["line"])
    ctxt(p, search_x + 220, 22, 28, 24, "⌘K", size=10, color=C["muted"])

    if cta_label:
        button(p, 1240, 16, 168, 36, cta_label, primary=True, target_key=cta_target, hs_label=cta_label)

    # Topbar Quick Search dapat diklik -> membuka Overlay Quick Search
    hotspot(p, search_x, 16, 256, 36, "ov_quick_search", "buka quick search", kind="openOverlay", anchor="screen", bg="#0F172A55")


# ================================================================ 00 · Design System
def frame_tokens(p):
    rect(p, 0, 0, 1440, 900, fill=C["canvas"])
    rect(p, 0, 0, 1440, 80, fill=C["surface"], stroke=C["line"])
    rect(p, 48, 22, 36, 36, fill=C["brand"], r=10, effects=SHADOW_SM)
    icon(p, 57, 31, 18, "layers", "#FFFFFF", stroke_w=2.0)
    txt(p, 98, 20, "OptiTask Design System — v2 (Modern SaaS Indigo)", size=22, bold=True)
    txt(p, 98, 48, "Token warna, 9 status non-Indigo, ikon vektor, tipografi, komponen, dan elevation.", size=12, color=C["muted"])
    button(p, 1244, 21, 148, 38, "Buka Dashboard", primary=False, target_key="06_dash", hs_label="tokens ke dashboard")

    # 1. Palette
    rect(p, 48, 108, 656, 260, fill=C["surface"], r=12, stroke=C["line"], effects=SHADOW_SM)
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
        sx = 72 + (i % 4) * 154
        sy = 160 + (i // 4) * 92
        rect(p, sx, sy, 138, 48, fill=hx, r=8, stroke=C["line"])
        txt(p, sx, sy + 54, nm, size=12, bold=True)
        txt(p, sx, sy + 70, hx, size=10, color=C["muted"])

    # 2. Status
    rect(p, 728, 108, 664, 260, fill=C["surface"], r=12, stroke=C["line"], effects=SHADOW_SM)
    txt(p, 752, 128, "2. SEMBILAN STATUS TETAP (TANPA INDIGO MEREK)", size=11, color=C["muted"], bold=True)
    for i, (code, label) in enumerate(STATUS):
        bx = 752 + (i % 3) * 210
        by = 168 + (i // 3) * 56
        badge(p, bx, by, code, label)
        txt(p, bx + 4, by + 28, C[code], size=10, color=C["faint"])

    # 3. Typography & Elevation
    rect(p, 48, 392, 656, 460, fill=C["surface"], r=12, stroke=C["line"], effects=SHADOW_SM)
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
    for i, (nm, desc, eff, rad) in enumerate([
        ("Card (SM)", "Radius 10-12px", SHADOW_SM, 10),
        ("Popover (MD)", "Shadow 18px", SHADOW_MD, 12),
        ("Modal (LG)", "Shadow 36px", SHADOW_LG, 14),
    ]):
        ex = 72 + i * 204
        rect(p, ex, 696, 184, 110, fill=C["surface"], r=rad, stroke=C["line"], effects=eff)
        txt(p, ex + 16, 714, nm, size=12, bold=True)
        txt(p, ex + 16, 734, desc, size=11, color=C["muted"])

    # 4. Components & Icons
    rect(p, 728, 392, 664, 460, fill=C["surface"], r=12, stroke=C["line"], effects=SHADOW_SM)
    txt(p, 752, 412, "4. KOMPONEN & SET IKON VEKTOR", size=11, color=C["muted"], bold=True)
    button(p, 752, 448, 160, 38, "+ Penugasan baru", primary=True)
    button(p, 928, 448, 120, 38, "Batal", primary=False)
    rect(p, 1064, 448, 140, 38, fill=C["brandTint"], r=8, stroke=C["brandSoft"])
    ctxt(p, 1064, 448, 140, 38, "Tab Aktif", size=13, color=C["brand"], bold=True)

    txt(p, 752, 512, "Input Default & Focus", size=11, bold=True)
    rect(p, 752, 534, 288, 38, fill=C["surface"], r=8, stroke=C["line"])
    icon(p, 764, 545, 16, "search", C["faint"])
    txt(p, 788, 544, "Cari kode atau judul...", size=12, color=C["faint"])
    rect(p, 1056, 534, 288, 38, fill=C["surface"], r=8, stroke=C["brand"], stroke_w=2)
    txt(p, 1070, 544, "Migrasi layanan berkas", size=12, color=C["ink"])

    txt(p, 752, 598, "Ikon Standar (SVG 18px)", size=11, bold=True)
    icon_keys = ["dash", "list", "db", "search", "calendar", "check", "clock", "alert", "link", "logout"]
    for i, ik in enumerate(icon_keys):
        ix = 752 + i * 58
        rect(p, ix, 622, 44, 44, fill=C["canvas"], r=10, stroke=C["line"])
        icon(p, ix + 13, 635, 18, ik, C["ink2"])

    txt(p, 752, 692, "Progress Bar & Avatar Pill", size=11, bold=True)
    rect(p, 752, 720, 220, 8, fill=C["hover"], r=4)
    rect(p, 752, 720, 148, 8, fill=C["brand"], r=4)
    txt(p, 984, 714, "67%", size=12, color=C["ink2"], bold=True)

    rect(p, 752, 756, 220, 48, fill=C["canvas"], r=10, stroke=C["line"])
    rect(p, 762, 766, 28, 28, fill=C["brandSoft"], r=14)
    ctxt(p, 762, 766, 28, 28, "AP", size=11, color=C["brandDeep"], bold=True)
    txt(p, 798, 764, "Ayu Prameswari", size=12, bold=True)
    txt(p, 798, 781, "ADMIN · IT Governance", size=10, color=C["muted"])


# ================================================================ 01 · Login
def frame_login(p):
    rect(p, 0, 0, 620, 900, fill=C["brand"])
    rect(p, 0, 0, 620, 900, fill=C["dark"], opacity=0.22)
    rect(p, 64, 520, 492, 210, fill=C["surface"], r=14, opacity=0.08)
    rect(p, 64, 64, 42, 42, fill="#FFFFFF", r=11)
    icon(p, 74, 74, 22, "layers", C["brand"], stroke_w=2.0)
    txt(p, 120, 72, "OptiTask", size=22, color="#FFFFFF", bold=True)

    txt(p, 64, 220, "Pantau setiap penugasan\ndan progres tim IT\ndalam satu tempat.", size=32, color="#FFFFFF", w=480, bold=True)
    txt(p, 64, 368, "Pencatatan berjenjang Assignment → Activity, linimasa berurutan,\ndan pengesahan penyelesaian terverifikasi.", size=14, color=C["brandSoft"], w=460)

    txt(p, 88, 546, "KEUNGGULAN UTAMA", size=10, color=C["brandSoft"], bold=True)
    for i, line in enumerate([
        "•  Penomoran otomatis ASG-xxxxx & ACT-xxxxx bebas bentrok",
        "•  State machine 9 status tetap + validasi urutan langkah",
        "•  Dashboard KPI real-time sesuai cakupan peran RBAC",
    ]):
        txt(p, 88, 580 + i * 32, line, size=13, color="#FFFFFF", w=440)
    txt(p, 64, 836, "Capstone Project · Clean-room · 100% Data Sintetis", size=11, color=C["brandSoft"])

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
    txt(p, 870, 600, "Admin: ayu@example.com  ·  Manager: bagas@example.com", size=10, color=C["ink2"])


# ================================================================ 02 & 03 · List + Detail
def _draw_list_table(p, selected_row: int | None):
    # Filter toolbar simetris penuh (272..1408, inner padding 14px kiri & kanan -> 286..1394)
    rect(p, 272, 92, 1136, 60, fill=C["surface"], r=10, stroke=C["line"], effects=SHADOW_SM)
    rect(p, 286, 104, 462, 36, fill=C["canvas"], r=8, stroke=C["line"])
    icon(p, 298, 114, 15, "search", C["faint"])
    txt(p, 320, 113, "Cari kode, judul, atau catatan...", size=12, color=C["faint"])
    hotspot(p, 286, 104, 462, 36, "ov_filter_search", "buka filter search", kind="openOverlay", anchor="triggerOutside")

    rect(p, 760, 104, 200, 36, fill=C["surface"], r=8, stroke=C["line"])
    txt(p, 774, 113, "Semua divisi", size=12, color=C["ink2"])
    icon(p, 932, 114, 15, "chevron", C["muted"])
    hotspot(p, 760, 104, 200, 36, "ov_divisi", "buka dropdown divisi", kind="openOverlay", anchor="triggerOutside")

    rect(p, 972, 104, 200, 36, fill=C["surface"], r=8, stroke=C["line"])
    txt(p, 986, 113, "Semua status", size=12, color=C["ink2"])
    icon(p, 1144, 114, 15, "chevron", C["muted"])
    hotspot(p, 972, 104, 200, 36, "ov_status", "buka dropdown status", kind="openOverlay", anchor="triggerOutside")

    button(p, 1184, 104, 112, 36, "Terapkan", primary=True)
    button(p, 1306, 104, 88, 36, "Reset", primary=False)

    # Table card (x=272..982, w=710)
    rect(p, 272, 168, 710, 680, fill=C["surface"], r=12, stroke=C["line"], effects=SHADOW_SM)
    rect(p, 272, 168, 710, 38, fill=C["hover"], r=12)
    rect(p, 272, 194, 710, 12, fill=C["hover"])
    hr(p, 272, 206, 710)
    for cx, lbl in [(290, "KODE"), (374, "JUDUL & TIPE"), (612, "PIC"), (716, "STATUS"), (916, "PROGRES")]:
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
        txt(p, 374, ry + 16, title, size=13, color=C["ink"], w=228, bold=True)
        txt(p, 374, ry + 38, meta, size=11, color=C["faint"], w=228)
        if late:
            rect(p, 374, ry + 56, 72, 18, fill=STATUS_TINT["CAN"], r=9)
            ctxt(p, 374, ry + 56, 72, 18, "Terlambat", size=9, color=C["CAN"], bold=True)
        txt(p, 612, ry + 26, pic, size=12, color=C["ink2"])
        badge(p, 716, ry + 22, st)
        rect(p, 916, ry + 28, 46, 6, fill=C["hover"], r=3)
        if pct > 0:
            rect(p, 916, ry + 28, max(6, int(46 * pct / 100)), 6, fill=C["DON"] if pct == 100 else C["brand"], r=3)
        txt(p, 916, ry + 40, f"{pct}%", size=10, color=C["muted"], w=46, align="right")

        if i == 0 and selected_row is None:
            hotspot(p, 272, ry, 710, 82, "03_detail", "pilih baris ASG-00001")
        elif i == 1 and selected_row == 0:
            hotspot(p, 272, ry, 710, 82, "07_status", "buka modal verifikasi ASG-00002")

    txt(p, 290, 808, "Menampilkan 1–7 dari 40 penugasan", size=11, color=C["muted"])
    button(p, 866, 800, 96, 32, "Berikutnya", primary=False)


def frame_list(p):
    shell(p, "assignments", "Penugasan", "40 penugasan aktif · cakupan sesuai peran (BR-54)", "+ Penugasan baru", "04_form")
    _draw_list_table(p, selected_row=None)

    rect(p, 998, 168, 410, 680, fill=C["surface"], r=12, stroke=C["line"], effects=SHADOW_SM)
    rect(p, 1171, 390, 64, 64, fill=C["brandTint"], r=32)
    icon(p, 1191, 410, 24, "list", C["brand"], stroke_w=1.8)
    txt(p, 1028, 470, "Pilih satu penugasan", size=15, color=C["ink"], w=350, bold=True, align="center")
    txt(p, 1028, 496, "Klik baris di tabel sebelah kiri untuk melihat metadata lengkap, anggota, dan linimasa aktivitasnya.", size=12, color=C["muted"], w=350, align="center")


def frame_detail(p):
    shell(p, "assignments", "Penugasan", "40 penugasan aktif · cakupan sesuai peran (BR-54)", "+ Penugasan baru", "04_form")
    _draw_list_table(p, selected_row=0)

    rect(p, 998, 168, 410, 680, fill=C["surface"], r=12, stroke=C["line"], effects=SHADOW_SM)
    txt(p, 1022, 188, "ASG-00001", size=11, color=C["brand"], bold=True)
    txt(p, 1022, 206, "Migrasi layanan berkas ke penyimpanan terpusat", size=15, color=C["ink"], w=362, bold=True)
    badge(p, 1022, 250, "IPR")
    rect(p, 1144, 250, 76, 24, fill=STATUS_TINT["CAN"], r=12)
    ctxt(p, 1144, 250, 76, 24, "Terlambat", size=10, color=C["CAN"], bold=True)

    hr(p, 1022, 286, 362)
    meta_items = [
        ("DIVISI", "IT Infrastructure"),
        ("JENIS", "Proyek"),
        ("PIC UTAMA", "Damar Prakoso"),
        ("TENGGAT", "2026-12-18"),
        ("ANGGOTA TIM", "Citra H., Farah N."),
        ("DOKUMEN", "ba-migrasi-v1.pdf"),
    ]
    for i, (k, v) in enumerate(meta_items):
        mx = 1022 + (i % 2) * 184
        my = 298 + (i // 2) * 42
        txt(p, mx, my, k, size=9, color=C["faint"], bold=True)
        if k == "DOKUMEN":
            icon(p, mx, my + 15, 13, "link", C["brand"], stroke_w=1.8)
            txt(p, mx + 18, my + 14, v, size=12, color=C["brand"], bold=True)
        else:
            txt(p, mx, my + 14, v, size=12, color=C["ink"])

    rect(p, 1022, 428, 362, 40, fill=C["canvas"], r=8, stroke=C["line"])
    txt(p, 1034, 439, "Catatan: Prioritas kuartal IV, koordinasi unit jaringan.", size=11, color=C["ink2"], w=338)

    hr(p, 1022, 480, 362)
    txt(p, 1022, 492, "LINIMASA AKTIVITAS (4)", size=10, color=C["muted"], bold=True)
    txt(p, 1316, 492, "+ Langkah", size=11, color=C["brand"], bold=True)

    steps = [
        ("1", "Penyiapan dokumen teknis", "Damar P.", "DON"),
        ("2", "Koordinasi jadwal dengan unit", "Citra H.", "DON"),
        ("3", "Pemindahan data tahap 1", "Damar P.", "IPR"),
        ("4", "Pengujian akses & serah terima", "Citra H.", "NST"),
    ]
    for i, (seq, lbl, pic, st) in enumerate(steps):
        sy = 520 + i * 60
        if i < 3:
            rect(p, 1033, sy + 24, 2, 36, fill=C["line"])
        rect(p, 1022, sy + 2, 24, 24, fill=STATUS_TINT[st], r=12, stroke=C[st], stroke_w=1)
        ctxt(p, 1022, sy + 2, 24, 24, seq, size=10, color=C[st], bold=True)
        txt(p, 1056, sy + 2, lbl, size=12, color=C["ink"], w=200, bold=True)
        txt(p, 1056, sy + 19, pic, size=11, color=C["faint"])
        badge(p, 1266, sy + 4, st)

    hr(p, 1022, 774, 362)
    button(p, 1022, 790, 210, 40, "Sahkan / Ubah Status", primary=True, target_key="07_status", hs_label="ubah status / verifikasi")
    button(p, 1244, 790, 140, 40, "Edit Metadata", primary=False, target_key="04_form", hs_label="edit metadata")


# ================================================================ 04 · Modal Form
def frame_form(p):
    frame_list(p)
    rect(p, 0, 0, 1440, 900, fill=C["dark"], opacity=0.45)
    rect(p, 370, 130, 700, 630, fill=C["surface"], r=16, stroke=C["line"], effects=SHADOW_LG)

    txt(p, 402, 162, "Penugasan baru", size=20, bold=True)
    txt(p, 402, 190, "Kode ASG-xxxxx dibuat otomatis di dalam transaksi saat disimpan (BR-01).", size=12, color=C["muted"])
    icon(p, 1022, 164, 18, "close", C["muted"])
    hotspot(p, 1014, 156, 34, 34, "02_list", "tutup modal form")

    hr(p, 370, 224, 700)

    txt(p, 402, 244, "Judul penugasan *", size=11, bold=True)
    rect(p, 402, 266, 636, 40, fill=C["surface"], r=8, stroke=C["brand"], stroke_w=2)
    txt(p, 416, 277, "Pembaruan kebijakan akses VPN internal", size=13, color=C["ink"])

    fields = [
        ("Divisi *", "IT Infrastructure", 402, 326, "chevron", "ov_divisi"),
        ("Jenis Penugasan *", "Operasional", 732, 326, "chevron", "ov_jenis"),
        ("PIC Utama *", "Damar Prakoso", 402, 406, "chevron", "ov_pic"),
        ("Tenggat *", "2026-12-30", 732, 406, "calendar", None),
    ]
    for lbl, val, fx, fy, ic, ov_key in fields:
        txt(p, fx, fy, lbl, size=11, bold=True)
        rect(p, fx, fy + 22, 306, 40, fill=C["surface"], r=8, stroke=C["line"])
        txt(p, fx + 14, fy + 33, val, size=13, color=C["ink"])
        icon(p, fx + 278, fy + 34, 15, ic, C["muted"])
        if ov_key:
            hotspot(p, fx, fy + 22, 306, 40, ov_key, f"modal dropdown {lbl}", kind="openOverlay", anchor="triggerOutside")

    txt(p, 402, 488, "Anggota tim (opsional)", size=11, bold=True)
    rect(p, 402, 510, 636, 42, fill=C["surface"], r=8, stroke=C["line"])
    rect(p, 412, 519, 110, 24, fill=C["brandTint"], r=12, stroke=C["brandSoft"])
    ctxt(p, 412, 519, 110, 24, "Citra H.  ×", size=11, color=C["brandDeep"])
    rect(p, 530, 519, 110, 24, fill=C["brandTint"], r=12, stroke=C["brandSoft"])
    ctxt(p, 530, 519, 110, 24, "Farah N.  ×", size=11, color=C["brandDeep"])

    txt(p, 402, 570, "Catatan / ringkasan", size=11, bold=True)
    rect(p, 402, 592, 636, 72, fill=C["surface"], r=8, stroke=C["line"])
    txt(p, 416, 604, "Koordinasikan jadwal pemeliharaan dengan tim jaringan.", size=12, color=C["faint"])

    hr(p, 370, 686, 700)
    button(p, 796, 702, 100, 38, "Batal", primary=False, target_key="02_list", hs_label="batal form")
    button(p, 908, 702, 130, 38, "Simpan", primary=True, target_key="03_detail", hs_label="simpan penugasan baru")


# ================================================================ 05 · Data Referensi
def frame_master(p):
    shell(p, "master", "Data Referensi", "Divisi, jenis penugasan, dan daftar pengguna aktif.", None, None)

    # Divisi card (272..828)
    rect(p, 272, 92, 556, 310, fill=C["surface"], r=12, stroke=C["line"], effects=SHADOW_SM)
    txt(p, 294, 112, "DIVISI (5)", size=11, color=C["muted"], bold=True)
    hr(p, 272, 140, 556)
    divs = [
        ("IT Infrastructure", "2 pengguna · 11 penugasan"),
        ("Application Development", "2 pengguna · 9 penugasan"),
        ("IT Governance", "1 pengguna · 7 penugasan"),
        ("IT Security", "2 pengguna · 7 penugasan"),
        ("Service Desk", "1 pengguna · 6 penugasan"),
    ]
    for i, (nm, cnt) in enumerate(divs):
        dy = 141 + i * 38
        txt(p, 294, dy + 10, nm, size=13, color=C["ink"], bold=True)
        txt(p, 620, dy + 11, cnt, size=11, color=C["faint"], w=186, align="right")
        hr(p, 272, dy + 38, 556)
    rect(p, 292, 348, 396, 38, fill=C["canvas"], r=8, stroke=C["line"])
    txt(p, 306, 358, "Nama divisi baru...", size=12, color=C["faint"])
    button(p, 700, 348, 108, 38, "Tambah", primary=True)

    # Jenis card (852..1408)
    rect(p, 852, 92, 556, 310, fill=C["surface"], r=12, stroke=C["line"], effects=SHADOW_SM)
    txt(p, 874, 112, "JENIS PENUGASAN (3)", size=11, color=C["muted"], bold=True)
    hr(p, 852, 140, 556)
    for i, (nm, cnt) in enumerate([("Proyek", "15 penugasan"), ("Operasional", "14 penugasan"), ("Permintaan Layanan", "11 penugasan")]):
        ty = 141 + i * 54
        txt(p, 874, ty + 18, nm, size=13, color=C["ink"], bold=True)
        txt(p, 1220, ty + 19, cnt, size=11, color=C["faint"], w=166, align="right")
        hr(p, 852, ty + 54, 556)
    rect(p, 872, 348, 396, 38, fill=C["canvas"], r=8, stroke=C["line"])
    txt(p, 886, 358, "Nama jenis penugasan baru...", size=12, color=C["faint"])
    button(p, 1280, 348, 108, 38, "Tambah", primary=True)

    # Users table (full 8 seed users, simetris)
    rect(p, 272, 420, 1136, 444, fill=C["surface"], r=12, stroke=C["line"], effects=SHADOW_SM)
    txt(p, 294, 440, "PENGGUNA AKTIF (8)", size=11, color=C["muted"], bold=True)
    rect(p, 272, 468, 1136, 34, fill=C["hover"])
    hr(p, 272, 468, 1136)
    hr(p, 272, 502, 1136)
    for cx, lbl in [(294, "NAMA"), (520, "E-MAIL"), (780, "PERAN"), (940, "DIVISI"), (1260, "STATUS")]:
        txt(p, cx, 479, lbl, size=10, color=C["muted"], bold=True)

    usrs = [
        ("Ayu Prameswari", "ayu@example.com", "ADMIN", "IT Governance"),
        ("Bagas Nurwanto", "bagas@example.com", "MANAGER", "IT Infrastructure"),
        ("Citra Halimah", "citra@example.com", "MANAGER", "Application Development"),
        ("Damar Prakoso", "damar@example.com", "PIC", "IT Infrastructure"),
        ("Elang Saputra", "elang@example.com", "PIC", "IT Infrastructure"),
        ("Farah Nadhira", "farah@example.com", "PIC", "Application Development"),
        ("Gita Larasati", "gita@example.com", "PIC", "IT Security"),
        ("Hendra Wibisono", "hendra@example.com", "PIC", "Service Desk"),
    ]
    for i, (nm, em, rl, dv) in enumerate(usrs):
        uy = 503 + i * 44
        txt(p, 294, uy + 13, nm, size=13, bold=True)
        txt(p, 520, uy + 14, em, size=12, color=C["ink2"])
        rect(p, 780, uy + 10, 84, 24, fill=C["brandTint"] if rl == "ADMIN" else C["canvas"], r=12, stroke=C["line"])
        ctxt(p, 780, uy + 10, 84, 24, rl, size=10, color=C["brandDeep"] if rl == "ADMIN" else C["ink2"], bold=True)
        txt(p, 940, uy + 14, dv, size=12, color=C["ink2"])
        rect(p, 1260, uy + 18, 8, 8, fill=C["DON"], r=4)
        txt(p, 1276, uy + 14, "Aktif", size=12, color=C["DON"], bold=True)
        if i < len(usrs) - 1:
            hr(p, 272, uy + 44, 1136)


# ================================================================ 06 · Dashboard
def frame_dash(p):
    shell(p, "dashboard", "Dashboard", "Ringkasan KPI & beban kerja (mengacu docs/kpi.md)", "+ Penugasan baru", "04_form")

    kpis = [
        ("TOTAL AKTIF", "32", "+4 minggu ini", C["brand"], "list", "02_list"),
        ("DIKERJAKAN", "18", "56% dari aktif", C["IPR"], "clock", "02_list"),
        ("TERLAMBAT", "6", "Overdue rate 24%", C["CAN"], "alert", "02_list"),
        ("MENUNGGU VERIFIKASI", "3", "Perlu pengesahan", C["VRF"], "check", "03_detail"),
        ("SELESAI BULAN INI", "7", "Avg cycle 6 hari", C["DON"], "check", "02_list"),
    ]
    # 5 kartu simetris di lebar 1136px (272..1408): 5*214 + 4*16.5 ≈ 1136
    for i, (lbl, val, sub, col, ic, target_k) in enumerate(kpis):
        kx = 272 + i * 230
        rect(p, kx, 92, 216, 114, fill=C["surface"], r=12, stroke=C["line"], effects=SHADOW_SM)
        rect(p, kx, 92, 216, 4, fill=col, r=2)
        rect(p, kx + 174, 108, 28, 28, fill=C["canvas"], r=8, stroke=C["line"])
        icon(p, kx + 181, 115, 14, ic, col)
        txt(p, kx + 18, 110, lbl, size=9, color=C["muted"], bold=True)
        txt(p, kx + 18, 130, val, size=30, color=C["ink"], bold=True)
        txt(p, kx + 18, 174, sub, size=11, color=col, bold=True)
        hotspot(p, kx, 92, 216, 114, target_k, f"drill-down KPI {lbl}")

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
    pics = [("Farah Nadhira", 9, 250), ("Damar Prakoso", 7, 195), ("Elang Saputra", 6, 168), ("Gita Larasati", 4, 112), ("Hendra Wibisono", 3, 84)]
    for i, (nm, cnt, bw) in enumerate(pics):
        py = 626 + i * 42
        txt(p, 296, py, nm, size=12, color=C["ink2"])
        rect(p, 430, py + 4, 310, 12, fill=C["hover"], r=6)
        rect(p, 430, py + 4, bw, 12, fill=C["brandGlow"], r=6)
        txt(p, 750, py, f"{cnt} akt", size=11, color=C["muted"], w=56, align="right")

    # Chart 4: Terlambat per Divisi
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
    icon(p, 962, 198, 18, "close", C["muted"])
    hotspot(p, 954, 190, 34, 34, "03_detail", "tutup modal verifikasi")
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
    icon(p, 474, 481, 15, "link", C["muted"])
    txt(p, 496, 480, "https://docs.example.com/ba-2026-014", size=12, color=C["ink"])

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
    txt(p, 48, 20, "Tiga Keadaan Wajib UI & Umpan Balik", size=20, bold=True)
    txt(p, 48, 46, "Rujukan empty state, loading.tsx, error.tsx, toast notifikasi, dan validasi form.", size=12, color=C["muted"])
    button(p, 1244, 19, 148, 38, "Kembali ke Daftar", primary=False, target_key="02_list", hs_label="states ke daftar")

    # Baris 1: 3 kartu utama (48..1392)
    # 1. Empty
    rect(p, 48, 108, 424, 410, fill=C["surface"], r=14, stroke=C["line"], effects=SHADOW_SM)
    txt(p, 72, 130, "1. EMPTY STATE", size=10, color=C["muted"], bold=True)
    rect(p, 226, 194, 68, 68, fill=C["brandTint"], r=34)
    icon(p, 246, 214, 28, "list", C["brand"], stroke_w=1.8)
    txt(p, 78, 284, "Belum ada penugasan", size=16, w=364, bold=True, align="center")
    txt(p, 78, 312, "Mulai dengan membuat penugasan pertama atau ubah filter pencarian Anda.", size=12, color=C["muted"], w=364, align="center")
    button(p, 180, 380, 160, 38, "+ Penugasan baru", primary=True)

    # 2. Loading Skeleton
    rect(p, 508, 108, 424, 410, fill=C["surface"], r=14, stroke=C["line"], effects=SHADOW_SM)
    txt(p, 532, 130, "2. LOADING SKELETON", size=10, color=C["muted"], bold=True)
    for i in range(6):
        sy = 182 + i * 50
        rect(p, 532, sy, 68, 14, fill=C["hover"], r=6)
        rect(p, 614, sy, 214, 14, fill=C["hover"], r=6)
        rect(p, 842, sy, 64, 20, fill=C["hover"], r=10)
        hr(p, 532, sy + 36, 374)

    # 3. Error State
    rect(p, 968, 108, 424, 410, fill=C["surface"], r=14, stroke=C["line"], effects=SHADOW_SM)
    txt(p, 992, 130, "3. ERROR STATE", size=10, color=C["muted"], bold=True)
    rect(p, 1146, 192, 68, 68, fill=STATUS_TINT["CAN"], r=34)
    icon(p, 1166, 212, 28, "alert", C["CAN"], stroke_w=1.9)
    txt(p, 998, 282, "Gagal memuat data", size=16, w=364, bold=True, align="center")
    txt(p, 998, 310, "Terjadi gangguan koneksi ke server basis data.", size=12, color=C["muted"], w=364, align="center")
    txt(p, 998, 338, "request_id: 01HQ8Z9X2K", size=11, color=C["faint"], w=364, align="center")
    button(p, 1110, 380, 140, 38, "Coba lagi", primary=True)

    # Baris 2: Umpan Balik & Validasi (mengisi area bawah secara simetris)
    rect(p, 48, 546, 656, 300, fill=C["surface"], r=14, stroke=C["line"], effects=SHADOW_SM)
    txt(p, 72, 568, "4. TOAST & BANNER STATUS", size=10, color=C["muted"], bold=True)
    rect(p, 72, 608, 608, 48, fill=C["ink"], r=10, effects=SHADOW_MD)
    icon(p, 90, 623, 18, "check", "#4ADE80", stroke_w=2.2)
    txt(p, 118, 623, "Penugasan ASG-00041 berhasil dibuat.", size=13, color="#FFFFFF", bold=True)
    rect(p, 72, 678, 608, 56, fill=STATUS_TINT["WTG"], r=10, stroke=C["WTG"])
    icon(p, 90, 697, 18, "alert", C["WTG"], stroke_w=2.0)
    txt(p, 118, 697, "Mode baca saja: Anda hanya terdaftar sebagai anggota proyek ini (BR-54).", size=12, color=C["ink2"], bold=True)

    rect(p, 736, 546, 656, 300, fill=C["surface"], r=14, stroke=C["line"], effects=SHADOW_SM)
    txt(p, 760, 568, "5. VALIDASI FIELD (ZOD / BR-33, BR-34)", size=10, color=C["muted"], bold=True)
    txt(p, 760, 610, "Tenggat *", size=11, bold=True)
    rect(p, 760, 632, 608, 40, fill=C["surface"], r=8, stroke=C["CAN"], stroke_w=2)
    txt(p, 774, 643, "2026-12-01", size=13, color=C["ink"])
    icon(p, 1338, 644, 16, "calendar", C["CAN"])
    txt(p, 760, 680, "Tenggat tidak boleh lebih awal dari hari ini (Asia/Jakarta, BR-34).", size=11, color=C["CAN"], bold=True)


# ================================================================ 09 · Mobile Daftar
def frame_mobile_list(p):
    rect(p, 0, 0, 390, 860, fill=C["canvas"])
    rect(p, 0, 0, 390, 60, fill=C["surface"], stroke=C["line"])
    rect(p, 16, 16, 28, 28, fill=C["brand"], r=8)
    icon(p, 22, 22, 16, "layers", "#FFFFFF", stroke_w=2.0)
    txt(p, 54, 20, "Penugasan", size=16, bold=True)
    button(p, 294, 14, 80, 32, "+ Baru", primary=True, target_key="04_form", hs_label="mobile baru")

    rect(p, 16, 74, 358, 38, fill=C["surface"], r=8, stroke=C["line"])
    icon(p, 28, 85, 15, "search", C["faint"])
    txt(p, 50, 84, "Cari kode atau judul...", size=12, color=C["faint"])
    hotspot(p, 16, 74, 358, 38, "ov_filter_search", "mobile filter search", kind="openOverlay", anchor="triggerOutside")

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
            ctxt(p, 284, cy + 14, 74, 20, "Terlambat", size=9, color=C["CAN"], bold=True)
        txt(p, 32, cy + 38, title, size=14, color=C["ink"], w=324, bold=True)
        txt(p, 32, cy + 62, sub, size=11, color=C["muted"])
        badge(p, 32, cy + 84, st)
        if i == 0:
            hotspot(p, 16, cy, 358, 122, "10_mob_detail", "buka detail mobile")


# ================================================================ 10 · Mobile Detail
def frame_mobile_detail(p):
    rect(p, 0, 0, 390, 860, fill=C["canvas"])
    rect(p, 0, 0, 390, 60, fill=C["surface"], stroke=C["line"])
    icon(p, 16, 21, 18, "back", C["brand"], stroke_w=2.0)
    txt(p, 40, 20, "Penugasan", size=14, color=C["brand"], bold=True)
    hotspot(p, 10, 12, 118, 36, "09_mob_list", "kembali ke daftar mobile")

    rect(p, 16, 76, 358, 250, fill=C["surface"], r=12, stroke=C["line"], effects=SHADOW_SM)
    txt(p, 32, 94, "ASG-00001", size=11, color=C["brand"], bold=True)
    txt(p, 32, 114, "Migrasi layanan berkas terpusat", size=17, w=326, bold=True)
    badge(p, 32, 164, "IPR")
    hr(p, 32, 204, 326)
    txt(p, 32, 220, "PIC UTAMA", size=10, color=C["faint"], bold=True)
    txt(p, 32, 236, "Damar Prakoso", size=13)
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
        ctxt(p, 32, sy + 2, 24, 24, seq, size=10, color=C[st], bold=True)
        txt(p, 66, sy + 2, lbl, size=12, color=C["ink"], w=175, bold=True)
        badge(p, 244, sy + 2, st)

    rect(p, 0, 772, 390, 88, fill=C["surface"], stroke=C["line"], effects=SHADOW_MD)
    button(p, 16, 792, 358, 46, "Ubah Status / Sahkan", primary=True, target_key="07_status", hs_label="mobile ubah status")


# ================================================================ Overlays (Search & Dropdowns)
def frame_ov_quick_search(p):
    rect(p, 0, 0, 560, 340, fill=C["surface"], r=14, stroke=C["line"], effects=SHADOW_LG)
    # Input aktif
    rect(p, 16, 16, 528, 44, fill=C["canvas"], r=10, stroke=C["brand"], stroke_w=2)
    icon(p, 30, 30, 16, "search", C["brand"])
    txt(p, 54, 29, "migrasi", size=14, color=C["ink"], bold=True)
    rect(p, 64 + 44, 27, 2, 20, fill=C["brand"])  # kursor ketik
    rect(p, 496, 26, 36, 24, fill=C["surface"], r=6, stroke=C["line"])
    ctxt(p, 496, 26, 36, 24, "ESC", size=10, color=C["muted"], bold=True)
    hotspot(p, 496, 26, 36, 24, None, "tutup quick search", kind="closeOverlay")

    txt(p, 20, 76, "HASIL PENELUSURAN", size=10, color=C["faint"], bold=True)
    items = [
        ("ASG-00001", "Migrasi layanan berkas terpusat", "IT Infrastructure · Damar P.", "IPR", "03_detail"),
        ("ASG-00002", "Prosedur pencadangan kuartal IV", "Application Dev · Farah N.", "VRF", "07_status"),
        ("Dashboard KPI", "Lihat ringkasan & tren bulanan", "Analitik · FR-29", None, "06_dash"),
    ]
    for i, (code, title, sub, st, dest) in enumerate(items):
        iy = 98 + i * 72
        rect(p, 16, iy, 528, 64, fill=C["brandTint"] if i == 0 else C["surface"], r=10, stroke=C["brandSoft"] if i == 0 else C["line"])
        txt(p, 30, iy + 12, code, size=11, color=C["brand"], bold=True)
        txt(p, 30, iy + 30, title, size=13, color=C["ink"], bold=True)
        txt(p, 310, iy + 31, sub, size=11, color=C["muted"], w=220, align="right")
        if st:
            bx = 356 if st == "VRF" else 410
            badge(p, bx, iy + 8, st)
        hotspot(p, 16, iy, 528, 64, dest, f"quick search -> {code}")


def frame_ov_filter_search(p):
    rect(p, 0, 0, 462, 244, fill=C["surface"], r=12, stroke=C["line"], effects=SHADOW_LG)
    rect(p, 12, 12, 438, 36, fill=C["canvas"], r=8, stroke=C["brand"], stroke_w=2)
    icon(p, 24, 22, 15, "search", C["brand"])
    txt(p, 46, 21, "migrasi", size=12, color=C["ink"], bold=True)
    rect(p, 96, 20, 2, 18, fill=C["brand"])
    txt(p, 16, 58, "SARAN PENCARIAN (3 COCOK)", size=9, color=C["faint"], bold=True)
    for i, (code, title, st, dest) in enumerate([
        ("ASG-00001", "Migrasi layanan berkas terpusat", "IPR", "03_detail"),
        ("ASG-00003", "Perbaikan integrasi antrean pesan", "PLN", "03_detail"),
        ("ASG-00006", "Pembaruan sertifikat TLS gateway", "DON", "03_detail"),
    ]):
        iy = 78 + i * 50
        rect(p, 12, iy, 438, 44, fill=C["brandTint"] if i == 0 else C["surface"], r=8)
        txt(p, 22, iy + 13, code, size=11, color=C["brand"], bold=True)
        txt(p, 96, iy + 13, title, size=12, color=C["ink"], w=210)
        badge(p, 312, iy + 10, st)
        hotspot(p, 12, iy, 438, 44, dest, f"filter search -> {code}")


def _dropdown_list(p, w: int, options: list[tuple[str, str | None, bool]], title: str | None = None):
    row_h = 36
    pad_top = 28 if title else 8
    h = pad_top + len(options) * row_h + 8
    rect(p, 0, 0, w, h, fill=C["surface"], r=10, stroke=C["line"], effects=SHADOW_LG)
    if title:
        txt(p, 14, 9, title, size=9, color=C["faint"], bold=True)
    for i, (lbl, dot_col, selected) in enumerate(options):
        oy = pad_top + i * row_h
        if selected:
            rect(p, 6, oy, w - 12, row_h - 2, fill=C["brandTint"], r=7)
        if dot_col:
            rect(p, 14, oy + 13, 8, 8, fill=dot_col, r=4)
            txt(p, 30, oy + 9, lbl, size=12, color=C["brand"] if selected else C["ink2"], bold=selected)
        else:
            txt(p, 14, oy + 9, lbl, size=12, color=C["brand"] if selected else C["ink2"], bold=selected)
        if selected:
            icon(p, w - 28, oy + 10, 14, "check", C["brand"], stroke_w=2.2)
        hotspot(p, 6, oy, w - 12, row_h - 2, None, f"pilih {lbl}", kind="closeOverlay")


def frame_ov_divisi(p):
    _dropdown_list(
        p,
        220,
        [
            ("Semua divisi", None, True),
            ("IT Infrastructure", None, False),
            ("Application Development", None, False),
            ("IT Governance", None, False),
            ("IT Security", None, False),
            ("Service Desk", None, False),
        ],
    )


def frame_ov_status(p):
    opts = [("Semua status", None, True)] + [(f"{c} — {lbl}", C[c], False) for c, lbl in STATUS]
    _dropdown_list(p, 236, opts)


def frame_ov_jenis(p):
    _dropdown_list(
        p,
        306,
        [
            ("Operasional", None, True),
            ("Proyek", None, False),
            ("Permintaan Layanan", None, False),
        ],
    )


def frame_ov_pic(p):
    _dropdown_list(
        p,
        306,
        [
            ("Damar Prakoso", None, True),
            ("Elang Saputra", None, False),
            ("Farah Nadhira", None, False),
            ("Gita Larasati", None, False),
            ("Hendra Wibisono", None, False),
        ],
    )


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

OVERLAYS = [
    ("ov_quick_search", "Overlay · Quick Search", 560, 340, frame_ov_quick_search),
    ("ov_filter_search", "Overlay · Filter Search", 462, 244, frame_ov_filter_search),
    ("ov_divisi", "Overlay · Dropdown Divisi", 220, 232, frame_ov_divisi),
    ("ov_status", "Overlay · Dropdown Status", 236, 376, frame_ov_status),
    ("ov_jenis", "Overlay · Dropdown Jenis", 306, 124, frame_ov_jenis),
    ("ov_pic", "Overlay · Dropdown PIC", 306, 196, frame_ov_pic),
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

    all_frames = FRAMES + OVERLAYS
    stage1 = []
    x = 0
    for _, name, w, h, _ in FRAMES:
        stage1.append({"command": "frame.create", "params": {"name": name, "x": x, "y": 0, "width": w, "height": h}})
        x += w + 120
    ox = 0
    for _, name, w, h, _ in OVERLAYS:
        stage1.append({"command": "frame.create", "params": {"name": name, "x": ox, "y": 1060, "width": w, "height": h}})
        ox += w + 80

    p1 = os.path.join(TMP, "p1.figcraft")
    r1, f1 = run_cli(stage1, None, p1)
    print(f"tahap 1 (frame): {len(r1)} perintah, gagal {len(f1)}")

    frame_map = {key: res["result"]["id"] for (key, _, _, _, _), res in zip(all_frames, r1)}

    cmds.clear()
    hotspots.clear()
    for key, _, _, _, fn in all_frames:
        fn(frame_map[key])

    p2 = os.path.join(TMP, "p2.figcraft")
    r2, f2 = run_cli(cmds, p1, p2)
    print(f"tahap 2 (konten): {len(r2)} perintah, gagal {len(f2)}")
    for ln in f2[:5]:
        print("  err2:", ln)

    stage3 = [
        {"command": "proto.settings", "params": {"device": "Custom size", "width": 1440, "height": 900}},
        {"command": "proto.flow.add", "params": {"start": frame_map["01_login"], "name": "Alur Utama (Login)"}},
        {"command": "proto.flow.add", "params": {"start": frame_map["02_list"], "name": "Alur Penugasan"}},
        {"command": "proto.flow.add", "params": {"start": frame_map["09_mob_list"], "name": "Alur Mobile"}},
    ]
    for hs_name, cmd_idx, target_key, kind, anchor, bg in hotspots:
        hs_id = r2[cmd_idx].get("result", {}).get("id")
        if not hs_id:
            continue
        if kind == "closeOverlay":
            action: dict = {"type": "closeOverlay"}
        elif kind == "openOverlay" and target_key:
            action = {
                "type": "openOverlay",
                "dest": frame_map[target_key],
                "anchor": anchor or "triggerOutside",
                "close_on_outside": True,
            }
            if bg:
                action["background"] = bg
        elif target_key:
            action = {"type": "navigate", "dest": frame_map[target_key]}
        else:
            continue

        stage3.append(
            {
                "command": "proto.interaction.add",
                "params": {
                    "id": hs_id,
                    "trigger": {"type": "onClick"},
                    "action": action,
                    "transition": {"type": "dissolve", "durationMs": 120},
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
