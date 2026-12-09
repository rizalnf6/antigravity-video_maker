import json
import shutil
import subprocess
import sys
from pathlib import Path
import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageEnhance

ROOT = Path(r"e:\agentic_video")
SCRIPTS_DIR = ROOT / ".agents/plugins/documentary-collage-motion/skills/documentary-collage-motion/scripts"
sys.path.insert(0, str(SCRIPTS_DIR))

import roto_studio as rs
import tactile_studio as ts

PROJ = ROOT / "projects/ufo-kelihatan-masuk-laut"
RAW = PROJ / "raw_assets"
ASSETS = PROJ / "assets"
AUDIT = PROJ / "audit"
ASSETS.mkdir(parents=True, exist_ok=True)
AUDIT.mkdir(parents=True, exist_ok=True)

FFMPEG = str(ROOT / ".venv/Scripts/ffmpeg.exe")
BRAIN = Path(r"C:\Users\rizal\.gemini\antigravity\brain\d228ccb0-cb9c-4aef-b138-892a36c67c0f")


def cut_ir_clip(start_s: float, dur_s: float, out_name: str, scale_w: int = 880):
    out_p = ASSETS / out_name
    # Crop out left/right black pillarboxes (166..1748 => 1582x1072), keep full HUD & background, normal 1.0x speed, -g 1
    vf = f"crop=1580:1072:166:4,scale={scale_w}:-2:flags=lanczos,fps=30"
    subprocess.run([
        FFMPEG, "-y", "-v", "error",
        "-ss", f"{start_s:.2f}", "-t", f"{dur_s:.2f}",
        "-i", str(RAW / "aaro_puerto_rico.mp4"),
        "-an", "-vf", vf,
        "-c:v", "libx264", "-g", "1", "-crf", "17", "-pix_fmt", "yuv420p",
        str(out_p),
    ], check=True)
    print(f"[clip] {out_name} ({start_s}s + {dur_s}s) -> {out_p.stat().st_size // 1024} KB")


def prepare_clips():
    # S1: 3 sequential IR clips (no splash/split FX, normal 1.0x speed)
    cut_ir_clip(12.5, 2.30, "clip_s1_1.mp4")   # flying over airport buildings
    cut_ir_clip(38.5, 2.30, "clip_s1_2.mp4")   # two objects apparent separation
    cut_ir_clip(131.5, 2.60, "clip_s1_3.mp4")  # ocean backdrop / contrast drop
    # S6: wide unzoomed clip showing ocean entering background
    cut_ir_clip(127.0, 5.80, "clip_s6_open.mp4")
    # S8: replay of final part with space for background, no extra zoom
    cut_ir_clip(131.0, 6.40, "clip_s8_replay.mp4")


def prepare_pdf_figures():
    pdf_ext = RAW / "pdf_extract"
    # Figure 1 map
    fig1 = cv2.imread(str(pdf_ext / "p02_img01_xref4.jpeg"))
    cv2.imwrite(str(ASSETS / "fig1_map.jpg"), fig1, [cv2.IMWRITE_JPEG_QUALITY, 94])

    # Figure 3 (971x622): split A (00:05.14), B (00:33.41), C (02:37.44)
    f3 = cv2.imread(str(pdf_ext / "p04_img02_xref14.jpeg"))
    cv2.imwrite(str(ASSETS / "fig3_a.jpg"), f3[2:620, 2:480], [cv2.IMWRITE_JPEG_QUALITY, 94])
    cv2.imwrite(str(ASSETS / "fig3_b.jpg"), f3[2:305, 490:969], [cv2.IMWRITE_JPEG_QUALITY, 94])
    cv2.imwrite(str(ASSETS / "fig3_c.jpg"), f3[315:620, 490:969], [cv2.IMWRITE_JPEG_QUALITY, 94])

    # Figure 4 (891x558): split Left (high contrast) and Right (low contrast)
    f4 = cv2.imread(str(pdf_ext / "p05_img01_xref18.jpeg"))
    cv2.imwrite(str(ASSETS / "fig4_a.jpg"), f4[2:556, 2:440], [cv2.IMWRITE_JPEG_QUALITY, 94])
    cv2.imwrite(str(ASSETS / "fig4_b.jpg"), f4[2:556, 448:889], [cv2.IMWRITE_JPEG_QUALITY, 94])
    print("[pdf] Saved fig1_map.jpg, fig3_a/b/c.jpg, fig4_a/b.jpg")


def trim_and_save(rgba: np.ndarray, out_path: Path, pad: int = 10):
    ys, xs = np.where(rgba[:, :, 3] > 8)
    if len(xs) > 0:
        y0, y1 = max(0, ys.min() - pad), min(rgba.shape[0], ys.max() + pad)
        x0, x1 = max(0, xs.min() - pad), min(rgba.shape[1], xs.max() + pad)
        rgba = rgba[y0:y1, x0:x1]
    Image.fromarray(rgba).save(out_path)
    return rgba


def prepare_cutouts():
    model = "isnet-general-use"
    # 1. Utility Pole (S4) - already cut with birefnet-general
    if not (ASSETS / "utility_pole.png").exists():
        pole_src = BRAIN / "utility_pole_1796788756195.jpg"
        pole_bgr = cv2.imread(str(pole_src))
        pole_rgb = cv2.cvtColor(pole_bgr, cv2.COLOR_BGR2RGB)
        pole_a = rs.extract_alpha_mask(pole_rgb, model_name=model, erode_px=1, feather_px=0.8)
        trim_and_save(np.dstack([pole_rgb, pole_a]), ASSETS / "utility_pole.png")

    # 2. Hand + Pencil (S3 Hand-Follow-Path)
    hp_src = BRAIN / "hand_pencil_topdown_1796788778519.jpg"
    hp_bgr = cv2.imread(str(hp_src))
    hp_rgb = cv2.cvtColor(hp_bgr, cv2.COLOR_BGR2RGB)
    hp_a = rs.extract_alpha_mask(hp_rgb, model_name=model, erode_px=1, feather_px=0.7)
    hp_rgba = trim_and_save(np.dstack([hp_rgb, hp_a]), ASSETS / "hand_pencil.png")
    ys, xs = np.where(hp_rgba[:, :, 3] > 120)
    min_x_idx = np.argmin(xs)
    nib_x = int(xs[min_x_idx])
    nib_y = int(ys[min_x_idx])
    ntip_x = nib_x / hp_rgba.shape[1]
    ntip_y = nib_y / hp_rgba.shape[0]
    print(f"[cutout] hand_pencil.png size={hp_rgba.shape[1]}x{hp_rgba.shape[0]} nib=({nib_x},{nib_y}) norm=({ntip_x:.4f},{ntip_y:.4f})")

    # 3. Pointing Hand (S2 - 1890 archival Cooper Hewitt drawing, clean cutout)
    hpt_src = RAW / "wiki/Drawing_pointing_left_hand_and_wrist_ca._1890_CH_18404489.jpg"
    hpt_bgr = cv2.imread(str(hpt_src))
    H, W = hpt_bgr.shape[:2]
    hpt_crop = hpt_bgr[int(H * 0.14):int(H * 0.86), int(W * 0.10):int(W * 0.88)]
    hpt_rgb = cv2.cvtColor(hpt_crop, cv2.COLOR_BGR2RGB)
    hpt_a = rs.extract_alpha_mask(hpt_rgb, model_name=model, erode_px=2, feather_px=0.8)
    hpt_rgba = np.dstack([hpt_rgb, hpt_a])
    hpt_rgba = np.fliplr(hpt_rgba)
    hpt_rgba = trim_and_save(hpt_rgba, ASSETS / "hand_point.png")
    ys2, xs2 = np.where(hpt_rgba[:, :, 3] > 110)
    idx2 = np.argmin(xs2)
    pt_ntip_x = int(xs2[idx2]) / hpt_rgba.shape[1]
    pt_ntip_y = int(ys2[idx2]) / hpt_rgba.shape[0]
    print(f"[cutout] hand_point.png size={hpt_rgba.shape[1]}x{hpt_rgba.shape[0]} tip_norm=({pt_ntip_x:.4f},{pt_ntip_y:.4f})")

    # 4. CBP Dash 8 Maritime Patrol Aircraft (S2/S4)
    pl_src = RAW / "wiki/CBP_Air_and_Marine_Dash_8_Flies_Over_Water_in_Florida_Keys_15124530566.jpg"
    pl_bgr = cv2.imread(str(pl_src))
    pH, pW = pl_bgr.shape[:2]
    pl_crop = pl_bgr[int(pH * 0.45):int(pH * 0.90), int(pW * 0.14):int(pW * 0.90)]
    pl_rgb = cv2.cvtColor(pl_crop, cv2.COLOR_BGR2RGB)
    pl_a = rs.extract_alpha_mask(pl_rgb, model_name=model, erode_px=1, feather_px=0.8)
    trim_and_save(np.dstack([pl_rgb, pl_a]), ASSETS / "cbp_plane.png")

    # 5. Real Sky Lantern Cutout + Paper-Cut Silhouette Specimen (S7)
    sl_src = RAW / "wiki/Chinese_lantern_(7914625430).jpg"
    sl_bgr = cv2.imread(str(sl_src))
    sl_bgr = sl_bgr[:-24, :]
    sl_rgb = cv2.cvtColor(sl_bgr, cv2.COLOR_BGR2RGB)
    sl_a = rs.extract_alpha_mask(sl_rgb, model_name=model, erode_px=1, feather_px=0.8)
    sl_rgba = trim_and_save(np.dstack([sl_rgb, sl_a]), ASSETS / "sky_lantern.png")

    # Create dark charcoal paper-cut silhouette of sky lantern from real alpha mask (for S7 "Siluet lampion kertas")
    sil_rgb = np.zeros((sl_rgba.shape[0], sl_rgba.shape[1], 3), dtype=np.uint8)
    sil_rgb[:, :] = (28, 25, 22)
    # Add subtle warm amber inner glow near lower fuel opening
    yy, xx = np.mgrid[0:sl_rgba.shape[0], 0:sl_rgba.shape[1]].astype(np.float32)
    cy, cx = sl_rgba.shape[0] * 0.72, sl_rgba.shape[1] * 0.48
    rad = np.hypot((xx - cx) / (sl_rgba.shape[1] * 0.28), (yy - cy) / (sl_rgba.shape[0] * 0.25))
    glow = np.clip(1.0 - rad, 0.0, 1.0) ** 2.0
    sil_rgb[:, :, 0] = np.clip(sil_rgb[:, :, 0] + glow * 175, 0, 255).astype(np.uint8)
    sil_rgb[:, :, 1] = np.clip(sil_rgb[:, :, 1] + glow * 95, 0, 255).astype(np.uint8)
    sil_rgb[:, :, 2] = np.clip(sil_rgb[:, :, 2] + glow * 28, 0, 255).astype(np.uint8)
    sil_rgba = np.dstack([sil_rgb, sl_rgba[:, :, 3]])
    Image.fromarray(sil_rgba).save(ASSETS / "sky_lantern_silhouette.png")

    # 6. Car Side Window Cutout (S4 - from real Window_with_a_View photo, cut transparent glass opening!)
    cw_src = RAW / "wiki/Window_with_a_View_50299878212.jpg"
    cw_bgr = cv2.imread(str(cw_src))
    cw_rgb = cv2.cvtColor(cw_bgr, cv2.COLOR_BGR2RGB)
    gray = cv2.cvtColor(cw_bgr, cv2.COLOR_BGR2GRAY)
    # Window opening is bright sky/mountains inside dark car trim; find connected components > threshold
    bright = (gray > 52).astype(np.uint8) * 255
    # Close tiny tree branches inside window opening
    bright = cv2.morphologyEx(bright, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (15, 15)))
    num_lbl, lbls, stats, _ = cv2.connectedComponentsWithStats(bright)
    win_mask = np.zeros_like(gray, dtype=np.uint8)
    for lid in range(1, num_lbl):
        if stats[lid, cv2.CC_STAT_AREA] > 8000:
            win_mask[lbls == lid] = 255
    # Dilate slightly so no bright sky fringe remains around car window trim
    win_mask = cv2.dilate(win_mask, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (7, 7)))
    win_alpha = 255 - cv2.GaussianBlur(win_mask, (5, 5), 1.2)
    cw_rgba = np.dstack([cw_rgb, win_alpha])
    Image.fromarray(cw_rgba).save(ASSETS / "car_window.png")

    # Save measured nib coordinates for JS
    meta = {
        "hand_pencil_tip": [round(ntip_x, 4), round(ntip_y, 4)],
        "hand_point_tip": [round(pt_ntip_x, 4), round(pt_ntip_y, 4)],
    }
    (ASSETS / "props_meta.json").write_text(json.dumps(meta, indent=2), encoding="utf-8")
    print("[cutouts] Saved all BiRefNet cutouts & props_meta.json")


def prepare_tactile_surfaces():
    # 1. Parchment desk base (Look B: 1080x1920)
    parch = ts.make_paper_base(1080, 1920, (226, 210, 180), grain_amp=10.5, warmth_grad=True, seed=11)
    parch.save(ASSETS / "parchment_bg.jpg", quality=93)

    # 2. Broadsheet/Ledger swaps (Look B subtle desk texture sheets)
    ts.cmd_broadsheet_swaps(type("Args", (), {
        "out_dir": str(ASSETS),
        "topic": "AGUADILLA 2013",
        "masthead_1": "CASE 25-P-0553",
        "masthead_2": "CBP SENSOR LOG",
        "masthead_3": "AARO ARCHIVE",
        "masthead_4": "FLIGHT TRACK",
    })())

    # 3. Dark studio CRT obsidian surface (Look A: 1080x1920)
    crt = ts.make_paper_base(1080, 1920, (16, 18, 22), grain_amp=5.0, warmth_grad=True, seed=77)
    crt.save(ASSETS / "crt_desk_bg.jpg", quality=93)

    # 4. Distant road/coastal horizon for S4 parallax (from real Road_to_Higher photo, desaturated editorial tone)
    road_bgr = cv2.imread(str(RAW / "wiki/Road_to_Higher.jpg"))
    road_rgb = cv2.cvtColor(road_bgr, cv2.COLOR_BGR2RGB)
    road_pil = ImageEnhance.Color(Image.fromarray(road_rgb)).enhance(0.45)
    road_pil = ImageEnhance.Contrast(road_pil).enhance(1.05)
    road_pil.resize((1600, 1000), Image.Resampling.LANCZOS).save(ASSETS / "coast_horizon_bg.jpg", quality=92)

    # 5. Translucent Masking Tape Strip (S2 "selotip ditekan")
    tw, th = 220, 68
    rng = np.random.default_rng(33)
    tape_rgb = np.zeros((th, tw, 3), dtype=np.float32)
    tape_rgb[:, :] = (232, 218, 178)
    tape_rgb += rng.normal(0, 5.0, (th, tw, 1))
    tape_a = np.full((th, tw), 215, dtype=np.uint8)
    # Jagged serrated left & right tear edges
    for y in range(th):
        xl = 8 + (y % 6) * 2
        xr = tw - 8 - ((th - y) % 6) * 2
        tape_a[y, :xl] = 0
        tape_a[y, xr:] = 0
    tape_a[:3, :] = 0
    tape_a[-3:, :] = 0
    Image.fromarray(np.dstack([np.clip(tape_rgb, 0, 255).astype(np.uint8), tape_a])).save(ASSETS / "tape_strip.png")

    # 6. Torn Archival Paper Frame with hollow transparent window (S1 / S8 IR monitor inset)
    fw, fh = 960, 740
    frame_img = ts.make_paper_base(fw, fh, (236, 226, 206), grain_amp=9.0, warmth_grad=False, seed=88).convert("RGBA")
    f_arr = np.array(frame_img)
    # Hollow window inside: margin 38px left/right, 40px top, 76px bottom (Polaroid/archival print mount)
    f_arr[40:fh - 76, 38:fw - 38, 3] = 0
    # Subtle inner border line around window
    cv2.rectangle(f_arr, (36, 38), (fw - 36, fh - 74), (110, 98, 82, 235), 2)
    cv2.rectangle(f_arr, (1, 1), (fw - 2, fh - 2), (168, 154, 134, 240), 2)
    Image.fromarray(f_arr).save(ASSETS / "paper_frame.png")

    print("[tactile] Saved parchment_bg, crt_desk_bg, coast_horizon_bg, tape_strip.png, paper_frame.png")


def build_gate1_sheet():
    inputs = [
        ASSETS / "hand_point.png",
        ASSETS / "hand_pencil.png",
        ASSETS / "utility_pole.png",
        ASSETS / "car_window.png",
        ASSETS / "cbp_plane.png",
        ASSETS / "sky_lantern.png",
        ASSETS / "sky_lantern_silhouette.png",
        ASSETS / "tape_strip.png",
        ASSETS / "paper_frame.png",
    ]
    ts.cmd_gate1_sheet(type("Args", (), {
        "output": str(AUDIT / "gate1_sheet.png"),
        "inputs": [str(p) for p in inputs],
        "cols": 3,
    })())


if __name__ == "__main__":
    if not (ASSETS / "clip_s8_replay.mp4").exists():
        prepare_clips()
    if not (ASSETS / "fig4_b.jpg").exists():
        prepare_pdf_figures()
    prepare_cutouts()
    prepare_tactile_surfaces()
    build_gate1_sheet()
    print("=== PHASE 2 ASSETS COMPLETE ===")
