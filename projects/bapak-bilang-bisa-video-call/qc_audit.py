import json
from pathlib import Path
from PIL import Image
import numpy as np

PROJ_DIR = Path(r"e:\agentic_video\projects\bapak-bilang-bisa-video-call")
SNAPS_DIR = PROJ_DIR / "snaps"

probes = json.loads((SNAPS_DIR / "qc_probes.json").read_text(encoding="utf-8"))
tdata = json.loads((PROJ_DIR / "timeline_data.json").read_text(encoding="utf-8"))

g1_fails = []
g4_results = []
g5_results = []
g5_head_fails = []

# Strict G5 W (18-35%) and M (45-70%) sets per snapshot!
W_SNAPS = {
    "01_s1_hook_l2",
    "02_s1_ceiling_bubble",
    "05_s4_try_teapot",
    "06_s4_tin_floor",
    "10_s6_call_0001",
    "12_s7_bapak_whole_w",
    "14_s9_coda_note_wall",
    "15_s10_cta_call",
}
M_SNAPS = {
    "03_s2_rani_laugh",
    "04_s3_bapak_photo",
    "08_s4_tin_ready",
    "09_s5_tea_peek",
    "11_s7_bapak_whole_m",
    "13_s8_drink_together",
}

for item in probes:
    name, t, p = item["name"], item["t"], item["probe"]

    wm = p.get("watermark")
    if wm and not (178 <= wm["y"] and wm["bottom"] <= 224 and wm["right"] <= 1018):
        g1_fails.append(f"{name}: watermark ({wm})")
    oc = p.get("openingCap")
    tps = p.get("topicPills") or []
    if oc and tps:
        g1_fails.append(f"{name}: openingCap and topicPills simultaneous")
    if oc and not (238 <= oc["y"] and oc["bottom"] <= 442 and oc["x"] >= 62 and oc["right"] <= 1018):
        g1_fails.append(f"{name}: openingCap ({oc})")
    for tp in tps:
        if not (238 <= tp["y"] and tp["bottom"] <= 444 and tp["x"] >= 62 and tp["right"] <= 1018):
            g1_fails.append(f"{name}: topicPill ({tp})")
    bub = p.get("bubble")
    if bub and (bub["y"] < 440 or bub["bottom"] > 1440 or bub["x"] < 62 or bub["right"] > 1018 or bub["w"] > 652):
        g1_fails.append(f"{name}: bubble ({bub})")
    cap = p.get("caption")
    if cap and (cap["y"] < 1425 or cap["bottom"] > 1575 or cap["x"] < 60 or cap["right"] > 1020):
        g1_fails.append(f"{name}: caption ({cap})")

    fb = p.get("faceBox")
    if fb and fb["w"] > 10 and fb["h"] > 10:
        img = np.asarray(Image.open(SNAPS_DIR / f"{name}.png").convert("RGB"), dtype=np.float64)
        x1, y1 = max(0, fb["x"]), max(0, fb["y"])
        x2, y2 = min(1080, fb["x"] + fb["w"]), min(1920, fb["y"] + fb["h"])
        if x2 > x1 + 4 and y2 > y1 + 4:
            crop = img[y1:y2, x1:x2]
            lum = (0.2126 * crop[:, :, 0] + 0.7152 * crop[:, :, 1] + 0.0722 * crop[:, :, 2]) / 2.55
            skin_mask = lum > 18.0
            mean_lum = float(np.mean(lum[skin_mask])) if np.any(skin_mask) else float(np.mean(lum))
            g4_results.append((name, round(t, 2), round(mean_lum, 1), mean_lum >= 35.0))

    cb = p.get("charBox")
    if cb:
        if cb["yTop"] < 0:
            g5_head_fails.append(f"{name}: yTop={cb['yTop']}")
        hp = cb["heightPct"]
        if name in W_SNAPS:
            g5_results.append((name, "W", hp, 18.0 <= hp <= 35.0))
        elif name in M_SNAPS:
            g5_results.append((name, "M", hp, 45.0 <= hp <= 70.0))

print("=== 1. G1 SAFE ZONE AUDIT ===")
print("LULUS" if not g1_fails else "\n".join(g1_fails))
print("\n=== 4. G4 FACE LUMINANCE AUDIT (Target >= 35.0%) ===")
for name, t, lum, ok in g4_results:
    print(f"  {name:24s} t={t:5.2f}s  face_lum={lum:5.1f}%  {'LULUS' if ok else 'GAGAL'}")
print("\n=== 5. G5 FRAMING & HEAD CLIPPING AUDIT ===")
print("Head Clipping:", "LULUS" if not g5_head_fails else "\n".join(g5_head_fails))
for name, ftype, val, ok in g5_results:
    print(f"  {name:24s} [{ftype}] val={val:5.1f}%  {'LULUS' if ok else 'CEK/OUT'}")
print("\n=== 10. AUDIO SUMMARY ===")
print(f"  Duration={tdata['duration']}s | Words={tdata['word_count']} | WPS={tdata['wps']} | LUFS={tdata['loudness_lufs']} | TP={tdata['true_peak_dbtp']} dBTP")
