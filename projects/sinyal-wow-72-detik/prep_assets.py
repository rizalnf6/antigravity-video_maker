import json
import os
import shutil
from pathlib import Path
import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from rembg import new_session, remove

os.environ.setdefault("OMP_NUM_THREADS", "4")

ROOT = Path(r"e:\agentic_video")
PROJ = ROOT / "projects" / "sinyal-wow-72-detik"
RAW = PROJ / "raw_assets"
ASSETS = PROJ / "assets"
AUDIT = PROJ / "audit"
UFO_ASSETS = ROOT / "projects" / "ufo-kelihatan-masuk-laut" / "assets"

ASSETS.mkdir(parents=True, exist_ok=True)
AUDIT.mkdir(parents=True, exist_ok=True)


def keep_main_contour_and_erode(rgba: np.ndarray, alpha_thresh: int = 105, erode_px: int = 2) -> np.ndarray:
    a = rgba[:, :, 3]
    mask = (a > alpha_thresh).astype(np.uint8) * 255
    num, labels, stats, _ = cv2.connectedComponentsWithStats(mask, connectivity=8)
    if num > 1:
        areas = stats[1:, cv2.CC_STAT_AREA]
        keep = 1 + int(np.argmax(areas))
        clean = np.where(labels == keep, 255, 0).astype(np.uint8)
    else:
        clean = mask
    if erode_px > 0:
        k = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (erode_px * 2 + 1, erode_px * 2 + 1))
        clean = cv2.erode(clean, k, iterations=1)
    clean = cv2.GaussianBlur(clean, (3, 3), 0.7)
    out = rgba.copy()
    out[:, :, 3] = np.minimum(a, clean)
    return out


def trim_alpha_bbox(rgba: np.ndarray, pad: int = 16) -> np.ndarray:
    ys, xs = np.where(rgba[:, :, 3] > 18)
    if len(xs) == 0:
        return rgba
    h, w = rgba.shape[:2]
    x0 = max(0, int(xs.min()) - pad)
    x1 = min(w, int(xs.max()) + 1 + pad)
    y0 = max(0, int(ys.min()) - pad)
    y1 = min(h, int(ys.max()) + 1 + pad)
    return rgba[y0:y1, x0:x1]


def build_vellum_cloud(paper_path: Path, out_path: Path):
    """
    Build an editorial layered translucent vellum/tracing-paper cloud cutout
    (per S6 brief: 'ilustrasi awan sebagai potongan kertas tembus cahaya, bukan foto').
    Uses stacked rounded cumulus silhouettes with delicate paper deckle and crisp translucent overlap folds.
    """
    W, H = 920, 520
    paper = Image.open(paper_path).convert("RGB").resize((W, H), Image.Resampling.LANCZOS)
    p_arr = np.asarray(paper, dtype=np.float32)

    rng = np.random.default_rng(1977)
    canvas = np.zeros((H, W, 4), dtype=np.float32)
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)

    # Each vellum sheet is an organic union of overlapping smooth round cloud puffs + flat fluffy base
    sheet_specs = [
        # Back pale sky-cyan sheet
        (
            [(0.28, 0.62, 0.14), (0.42, 0.48, 0.19), (0.58, 0.50, 0.18), (0.72, 0.63, 0.13), (0.50, 0.66, 0.19)],
            (0.24, 0.75, 0.54, 0.72),
            np.array([154.0, 208.0, 236.0]),
            0.62,
        ),
        # Middle frosted alabaster/cyan sheet (shifted slightly right/up)
        (
            [(0.32, 0.58, 0.13), (0.46, 0.44, 0.17), (0.61, 0.49, 0.15), (0.69, 0.60, 0.11)],
            (0.29, 0.71, 0.50, 0.68),
            np.array([218.0, 239.0, 250.0]),
            0.70,
        ),
        # Front warm-ivory translucent tracing-paper sheet
        (
            [(0.37, 0.60, 0.11), (0.48, 0.49, 0.15), (0.60, 0.56, 0.12)],
            (0.35, 0.64, 0.54, 0.69),
            np.array([238.0, 246.0, 252.0]),
            0.76,
        ),
    ]

    for idx, (puffs, base_box, tint, op) in enumerate(sheet_specs):
        # Signed-like smooth distance field: < 1.0 inside sheet
        sdf = np.full((H, W), 9.0, dtype=np.float32)
        for cx, cy, rad in puffs:
            d = np.sqrt(((xx - cx * W) / (rad * W)) ** 2 + ((yy - cy * H) / (rad * W)) ** 2)
            sdf = np.minimum(sdf, d)
        bx0, bx1, by0, by1 = base_box
        # Soft rounded base slab connecting bottom of puffs
        in_x = np.maximum(0.0, np.maximum(bx0 * W - xx, xx - bx1 * W)) / (0.08 * W)
        in_y = np.maximum(0.0, np.maximum(by0 * H - yy, yy - by1 * H)) / (0.08 * W)
        d_box = np.sqrt(in_x * in_x + in_y * in_y) + 0.72
        sdf = np.minimum(sdf, d_box)

        # Gentle organic paper deckle wobble (low amplitude so edges stay soft & rounded, never spiky!)
        ang = np.arctan2(yy - 0.55 * H, xx - 0.5 * W)
        deckle = 0.018 * np.sin(7 * ang + idx * 1.9) + 0.012 * rng.normal(0, 1, (H, W)).astype(np.float32)
        deckle = cv2.GaussianBlur(deckle, (5, 5), 1.2)
        dist = sdf + deckle

        alpha = np.clip((1.01 - dist) / 0.035, 0.0, 1.0)
        # Subtle crisp white vellum rim highlight where sheets overlap
        rim = np.exp(-((dist - 0.985) ** 2) / (2 * 0.018 ** 2)) * 0.32

        tex = p_arr / 255.0
        col = tint[None, None, :] * (0.88 + 0.18 * tex) + rim[:, :, None] * 255.0
        col = np.clip(col, 0, 255)
        a_l = alpha * op

        out_a = a_l + canvas[:, :, 3] * (1.0 - a_l)
        safe_a = np.maximum(out_a, 1e-5)
        out_rgb = (col * a_l[:, :, None] + canvas[:, :, :3] * canvas[:, :, 3:4] * (1.0 - a_l[:, :, None])) / safe_a[:, :, None]
        canvas[:, :, :3] = out_rgb
        canvas[:, :, 3] = out_a

    out_u8 = np.clip(canvas, 0, 255).astype(np.uint8)
    out_u8[:, :, 3] = np.clip(canvas[:, :, 3] * 255.0, 0, 255).astype(np.uint8)
    out_u8 = trim_alpha_bbox(out_u8, pad=18)
    Image.fromarray(out_u8, "RGBA").save(out_path)
    print("Saved translucent vellum cloud:", out_path.name, out_u8.shape)


def build_hand_red_pen(src_png: Path, dst_png: Path):
    """Use crisp photographic hand_pencil.png cleanly and return exact nib anchor."""
    # Preserve authentic photographic shading & skin tones cleanly (zero color-bleed onto fingers!)
    im = Image.open(src_png).convert("RGBA")
    arr = np.asarray(im, dtype=np.uint8)
    h, w = arr.shape[:2]
    ys, xs = np.where(arr[:, :, 3] > 60)
    tip_x = int(xs.min())
    tip_ys = ys[xs <= tip_x + 4]
    tip_y = int(np.mean(tip_ys)) if len(tip_ys) else h // 2
    im.save(dst_png)
    return [round(tip_x / w, 4), round(tip_y / h, 4)]


def build_bigear_foreground_cutout(src_jpg: Path, dst_png: Path):
    """
    Create foreground steel-mesh reflector + ground plane cutout from BigEar2L.jpg
    so BIG EAR, OHIO headline can sit BEHIND the reflector silhouette in S2!
    """
    im = Image.open(src_jpg).convert("RGBA")
    W, H = im.size  # 1024 x 586
    arr = np.array(im, dtype=np.uint8)

    # Top skyline curve of the tall steel-mesh reflector (plus side trees/ground below it)
    # Left trees drop gently, then tall rectangular flat reflector rises cleanly at x=346..704, y=114..134!
    poly = np.array([
        [0, 345],
        [240, 285],
        [342, 230],
        [356, 113],   # Top-left corner of tall steel reflector!
        [706, 132],   # Top-right corner of tall steel reflector!
        [702, 240],
        [1024, 245],
        [1024, H],
        [0, H],
    ], dtype=np.int32)

    mask = np.zeros((H, W), dtype=np.uint8)
    cv2.fillPoly(mask, [poly], 255)
    # Feather slightly around tree edges, keep top reflector truss crisp
    mask_blur = cv2.GaussianBlur(mask, (5, 5), 1.0)
    arr[:, :, 3] = np.where(mask > 0, np.maximum(mask, mask_blur), mask_blur)
    Image.fromarray(arr, "RGBA").save(dst_png)
    print("Saved Big Ear reflector silhouette foreground cutout:", dst_png.name, im.size)


def make_checkerboard(w: int, h: int, cell: int = 24) -> np.ndarray:
    yy, xx = np.mgrid[0:h, 0:w]
    chk = (((xx // cell) + (yy // cell)) % 2).astype(np.uint8)
    bg = np.zeros((h, w, 3), dtype=np.uint8)
    bg[chk == 0] = (46, 48, 54)
    bg[chk == 1] = (68, 71, 79)
    return bg


def build_gate1_sheet(out_path: Path):
    items = [
        ("hand_point.png", "S1 Hand Pull / Point"),
        ("hand_red_pen.png", "S3 Hand + Red Pen (Follow-Path)"),
        ("rubber_stamp_prop.png", "S2 Wooden Rubber Stamp"),
        ("hydrogen_cloud_vellum.png", "S6 Translucent Vellum Cloud"),
        ("bigear_reflector_fg.png", "S2 Big Ear Reflector Silhouette"),
        ("wow_scan_closeup.jpg", "S1/S3/S7 Authentic Wow! Scan"),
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
        cv2.putText(sheet, label, (x0 + 8, y0 + ch - 14), cv2.FONT_HERSHEY_SIMPLEX, 0.62, (235, 228, 210), 2, cv2.LINE_AA)

    Image.fromarray(sheet).save(out_path)
    print("Saved Gate 1 contact sheet:", out_path)


def main():
    # 1. Shared verified textures & GSAP
    for fn in [
        "gsap.min.js", "parchment_bg.jpg", "crt_desk_bg.jpg",
        "tape_strip.png", "paper_frame.png", "hand_point.png",
        "tex_news_swap_1.jpg", "tex_news_swap_2.jpg", "tex_news_swap_3.jpg", "tex_news_swap_4.jpg",
    ]:
        shutil.copy2(UFO_ASSETS / fn, ASSETS / fn)

    # 2. Authentic Big Ear 1977 printout scans & 1995 telescope photo
    shutil.copy2(RAW / "bigear" / "wowcl.jpg", ASSETS / "wow_scan_closeup.jpg")
    # Convert grayscale WowL.jpg to warm archival RGB
    wowl = Image.open(RAW / "bigear" / "WowL.jpg").convert("RGB")
    wowl.save(ASSETS / "wow_scan_full.jpg", quality=93)

    # Vertical 6EQUJ5 column highlight strip from wowcl.jpg
    wowcl = Image.open(RAW / "bigear" / "wowcl.jpg").convert("RGB")  # 1024x578
    # Crop centered around red circle & 6EQUJ5 + Wow!
    col_crop = wowcl.crop((320, 70, 620, 415))
    col_crop.save(ASSETS / "wow_6equj5_col.jpg", quality=94)

    # Handwritten "Aug 15, 1977" corner strip from WowL.jpg
    date_crop = wowl.crop((865, 58, 1005, 175))
    date_crop.save(ASSETS / "wow_aug15_hand.jpg", quality=92)

    shutil.copy2(RAW / "bigear" / "BigEar2L.jpg", ASSETS / "bigear_1995.jpg")
    build_bigear_foreground_cutout(RAW / "bigear" / "BigEar2L.jpg", ASSETS / "bigear_reflector_fg.png")

    # 3. Hand + red pen cutout adapted cleanly from verified studio hand_pencil.png
    pen_tip = build_hand_red_pen(UFO_ASSETS / "hand_pencil.png", ASSETS / "hand_red_pen.png")

    # 4. Translucent vellum paper cloud cutout
    build_vellum_cloud(ASSETS / "parchment_bg.jpg", ASSETS / "hydrogen_cloud_vellum.png")

    if not (ASSETS / "rubber_stamp_prop.png").exists():
        # 5. Wooden rubber stamp cutout (mask out bottom paper museum tag, then run birefnet-general sequentially)
        stamp_raw = Image.open(RAW / "wiki" / "Stamp_AM.jpg").convert("RGB")
        sw, sh = stamp_raw.size
        s_arr = np.asarray(stamp_raw).copy()
        bg_sample = np.median(s_arr[int(sh * 0.85) : int(sh * 0.95), 40:180], axis=(0, 1)).astype(np.uint8)
        s_arr[int(sh * 0.822) :, :] = bg_sample
        stamp_clean = Image.fromarray(s_arr)

        sess = new_session("birefnet-general", providers=["CPUExecutionProvider"])
        matte = remove(stamp_clean, session=sess)
        rgba = keep_main_contour_and_erode(np.asarray(matte.convert("RGBA")), alpha_thresh=110, erode_px=2)
        rgba = trim_alpha_bbox(rgba, pad=18)
        Image.fromarray(rgba, "RGBA").save(ASSETS / "rubber_stamp_prop.png")
        print("Saved rubber_stamp_prop.png:", rgba.shape)

    # Save tip metadata
    ufo_meta = json.loads((UFO_ASSETS / "props_meta.json").read_text(encoding="utf-8"))
    (ASSETS / "props_meta.json").write_text(json.dumps({
        "hand_point_tip": ufo_meta["hand_point_tip"],
        "hand_red_pen_tip": pen_tip,
    }, indent=2), encoding="utf-8")

    # 6. Build Gate 1 contact sheet
    build_gate1_sheet(AUDIT / "gate1_sheet.png")


if __name__ == "__main__":
    main()
