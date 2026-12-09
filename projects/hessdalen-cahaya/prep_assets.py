import json
import shutil
from pathlib import Path
import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(r"e:\agentic_video")
PROJ = ROOT / "projects" / "hessdalen-cahaya"
RAW = PROJ / "raw_assets"
ASSETS = PROJ / "assets"
AUDIT = PROJ / "audit"
WOW_ASSETS = ROOT / "projects" / "sinyal-wow-72-detik" / "assets"

ASSETS.mkdir(parents=True, exist_ok=True)
AUDIT.mkdir(parents=True, exist_ok=True)


def save_clean_rgb(src: Path, dst: Path, min_width: int = 0):
    im = Image.open(src).convert("RGB")
    if min_width and im.width < min_width:
        scale = min_width / im.width
        im = im.resize((min_width, int(round(im.height * scale))), Image.Resampling.LANCZOS)
    im.save(dst, quality=93)


def build_ruler_prop(paper_path: Path, out_path: Path):
    """
    Build a high-resolution vintage wooden & brass-edged drafting scale ruler cutout (RGBA)
    with crisp millimeter ticks & 0-12 CM numerals for S5 ("Bunyi geser penggaris").
    """
    W, H = 960, 170
    pad = 16
    rw, rh = W - 2 * pad, H - 2 * pad

    tex = Image.open(paper_path).convert("RGB").resize((rw, rh), Image.Resampling.LANCZOS)
    arr = np.asarray(tex, dtype=np.float32)
    # Warm boxwood/amber drafting ruler tint with subtle vertical wood sheen
    yy = np.linspace(-1, 1, rh, dtype=np.float32)[:, None, None]
    bevel = 1.0 - 0.16 * (yy ** 2)
    tint = np.array([1.05, 0.88, 0.62], dtype=np.float32)[None, None, :]
    wood = np.clip(arr * tint * bevel + 12.0, 0, 255).astype(np.uint8)

    # Brass top edge strip
    wood[:12, :] = np.clip(wood[:12, :] * np.array([1.08, 0.96, 0.68]), 0, 255).astype(np.uint8)
    wood[12:14, :] = [75, 58, 32]

    canvas = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    ruler_img = Image.fromarray(wood, "RGB").convert("RGBA")

    # Mask subtle rounded bevel corners on ruler
    mask = Image.new("L", (rw, rh), 0)
    md = ImageDraw.Draw(mask)
    md.rounded_rectangle([0, 0, rw - 1, rh - 1], radius=8, fill=255)
    ruler_img.putalpha(mask)

    canvas.paste(ruler_img, (pad, pad), ruler_img)
    draw = ImageDraw.Draw(canvas)
    draw.rounded_rectangle([pad, pad, pad + rw - 1, pad + rh - 1], radius=8, outline=(46, 34, 20, 235), width=3)

    # Millimeter & centimeter ticks along top edge
    try:
        font = ImageFont.truetype("C:/Windows/Fonts/consolab.ttf", 22)
        font_sm = ImageFont.truetype("C:/Windows/Fonts/consola.ttf", 16)
    except Exception:
        font = ImageFont.load_default()
        font_sm = font

    x_start = pad + 34
    cm_px = 70
    for mm in range(121):
        x = x_start + int(round(mm * (cm_px / 10.0)))
        if x >= pad + rw - 24:
            break
        if mm % 10 == 0:
            draw.line([(x, pad + 14), (x, pad + 52)], fill=(34, 24, 16, 240), width=3)
            cm_val = mm // 10
            draw.text((x - (7 if cm_val < 10 else 13), pad + 58), str(cm_val), fill=(34, 24, 16, 240), font=font)
        elif mm % 5 == 0:
            draw.line([(x, pad + 14), (x, pad + 40)], fill=(52, 38, 24, 220), width=2)
        else:
            draw.line([(x, pad + 14), (x, pad + 29)], fill=(68, 52, 34, 200), width=1)

    draw.text((pad + 34, pad + rh - 32), "SKALA OPTIK • HESSDALEN 1984 (CM)", fill=(72, 46, 24, 210), font=font_sm)
    canvas.save(out_path)
    print("Saved ruler_prop.png:", canvas.size)


def make_checkerboard(w: int, h: int, cell: int = 24) -> np.ndarray:
    yy, xx = np.mgrid[0:h, 0:w]
    chk = (((xx // cell) + (yy // cell)) % 2).astype(np.uint8)
    bg = np.zeros((h, w, 3), dtype=np.uint8)
    bg[chk == 0] = (46, 48, 54)
    bg[chk == 1] = (68, 71, 79)
    return bg


def build_gate1_sheet(out_path: Path):
    items = [
        ("hand_point.png", "S2 Hand Tracing Valley Map"),
        ("hand_pencil.png", "S2 Hand + Pencil (Follow-Path)"),
        ("rubber_stamp_prop.png", "S3 Wooden Rubber Stamp"),
        ("ruler_prop.png", "S5 Scale Ruler Cutout"),
        ("h_photo_1984_a15.jpg", "S1/S7 First Archive Photo (18 Feb 1984)"),
        ("ams_cam_2003.jpg", "S6 AMS Auto Station Snap (28 Jan 2003)"),
    ]
    cw, ch = 560, 400
    cols, rows = 3, 2
    pad = 24
    sheet = np.full((rows * ch + (rows + 1) * pad, cols * cw + (cols + 1) * pad, 3), 20, dtype=np.uint8)

    for idx, (fn, label) in enumerate(items):
        r = idx // cols
        c = idx % cols
        x0 = pad + c * (cw + pad)
        y0 = pad + r * (ch + pad)
        cell_bg = make_checkerboard(cw, ch - 44)
        im = Image.open(ASSETS / fn).convert("RGBA")
        im.thumbnail((cw - 24, ch - 68), Image.Resampling.LANCZOS)
        iw, ih = im.size
        ox = (cw - iw) // 2
        oy = (ch - 44 - ih) // 2
        arr = np.asarray(im, dtype=np.float32)
        a = arr[:, :, 3:4] / 255.0
        comp = cell_bg[oy:oy + ih, ox:ox + iw].astype(np.float32) * (1.0 - a) + arr[:, :, :3] * a
        cell_bg[oy:oy + ih, ox:ox + iw] = np.clip(comp, 0, 255).astype(np.uint8)

        sheet[y0:y0 + ch - 44, x0:x0 + cw] = cell_bg
        cv2.putText(sheet, label, (x0 + 8, y0 + ch - 14), cv2.FONT_HERSHEY_SIMPLEX, 0.56, (235, 228, 210), 2, cv2.LINE_AA)

    Image.fromarray(sheet).save(out_path)
    print("Saved Gate 1 contact sheet:", out_path)


def main():
    # 1. Verified shared studio cutouts & textures
    for fn in [
        "gsap.min.js", "parchment_bg.jpg", "crt_desk_bg.jpg",
        "tape_strip.png", "paper_frame.png", "hand_point.png",
        "rubber_stamp_prop.png", "props_meta.json",
        "tex_news_swap_1.jpg", "tex_news_swap_2.jpg", "tex_news_swap_3.jpg", "tex_news_swap_4.jpg",
    ]:
        shutil.copy2(WOW_ASSETS / fn, ASSETS / fn)
    shutil.copy2(WOW_ASSETS / "hand_red_pen.png", ASSETS / "hand_pencil.png")

    # 2. Authentic dated 1984 Project Hessdalen archival photos, map, radar & personnel
    rep = RAW / "report84"
    ams = RAW / "ams"
    save_clean_rgb(rep / "H-a15-rw1-middle.jpg", ASSETS / "h_photo_1984_a15.jpg", min_width=900)
    save_clean_rgb(rep / "H-a16-rw2-middle.jpg", ASSETS / "h_photo_1984_a16.jpg", min_width=640)
    save_clean_rgb(rep / "H-a17-rw3-middle.jpg", ASSETS / "h_photo_1984_a17.jpg", min_width=640)
    save_clean_rgb(rep / "H-a18-rw4-middle.jpg", ASSETS / "h_photo_1984_a18.jpg", min_width=640)
    save_clean_rgb(rep / "H-a12-middle.jpg", ASSETS / "h_photo_1984_a12.jpg", min_width=680)
    save_clean_rgb(rep / "H-a20-middle.jpg", ASSETS / "h_photo_1984_a20.jpg", min_width=680)
    save_clean_rgb(rep / "H-obs-map84-middle.gif", ASSETS / "hessdalen_map_1984.jpg", min_width=880)
    save_clean_rgb(rep / "Radar1-middle-n.gif", ASSETS / "radar_sep_1984.jpg", min_width=680)

    # 3. Authentic Hessdalen Valley Landscape (S2) & AMS Automatic Station photos (S6)
    save_clean_rgb(ams / "sanity_valley_2.jpg", ASSETS / "hessdalen_valley_photo.jpg")
    save_clean_rgb(ams / "sanity_bluebox.jpg", ASSETS / "ams_bluebox_2025.jpg")
    save_clean_rgb(ams / "ams_alarm-cam1-20030128180242.jpg", ASSETS / "ams_cam_2003.jpg", min_width=760)
    save_clean_rgb(ams / "ams_alarm-cam2-20030128180242.jpg", ASSETS / "ams_cam2_2003.jpg", min_width=760)

    # 4. Build drafting scale ruler prop
    build_ruler_prop(ASSETS / "parchment_bg.jpg", ASSETS / "ruler_prop.png")

    # 5. Build Gate 1 contact sheet
    build_gate1_sheet(AUDIT / "gate1_sheet.png")


if __name__ == "__main__":
    main()
