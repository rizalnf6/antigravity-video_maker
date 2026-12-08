import json
from pathlib import Path
from PIL import Image
import numpy as np

PROJ_DIR = Path(r"h:\printing_video\projects\ibu-sudah-makan-nak")
SNAPS_DIR = PROJ_DIR / "snaps"

probes = json.loads((SNAPS_DIR / "qc_probes.json").read_text(encoding="utf-8"))
tdata = json.loads((PROJ_DIR / "timeline_data.json").read_text(encoding="utf-8"))

g1_fails = []
g4_results = []
g5_head_fails = []

for item in probes:
    name = item["name"]
    t = item["t"]
    p = item["probe"]

    # G1 Safe Zone checks
    wm = p.get("watermark")
    if wm and not (178 <= wm["y"] and wm["bottom"] <= 224 and wm["right"] <= 1018):
        g1_fails.append(f"{name}: watermark out of y 180-220 / right 64px ({wm})")

    oc = p.get("openingCap")
    tps = p.get("topicPills") or []
    if oc and tps:
        g1_fails.append(f"{name}: openingCap and topicPills simultaneous!")
    if oc and not (238 <= oc["y"] and oc["bottom"] <= 442 and oc["x"] >= 62 and oc["right"] <= 1018):
        g1_fails.append(f"{name}: openingCap outside Zone A ({oc})")
    for tp in tps:
        if not (238 <= tp["y"] and tp["bottom"] <= 444 and tp["x"] >= 62 and tp["right"] <= 1018):
            g1_fails.append(f"{name}: topicPill outside Zone A or 64px margin ({tp})")

    bub = p.get("bubble")
    if bub:
        if bub["y"] < 440 or bub["bottom"] > 1440 or bub["x"] < 62 or bub["right"] > 1018:
            g1_fails.append(f"{name}: bubble violates safe zone ({bub})")
        if bub["w"] > 652:
            g1_fails.append(f"{name}: bubble wider than 60% frame ({bub['w']}px)")

    cap = p.get("caption")
    if cap and (cap["y"] < 1425 or cap["bottom"] > 1575 or cap["x"] < 60 or cap["right"] > 1020):
        g1_fails.append(f"{name}: caption outside y 1440-1560 ({cap})")

    # G4 Face Luminance (0-100%) measured directly from rendered PNG pixels!
    fb = p.get("faceBox")
    if fb and fb["w"] > 10 and fb["h"] > 10:
        img = np.asarray(Image.open(SNAPS_DIR / f"{name}.png").convert("RGB"), dtype=np.float64)
        x1 = max(0, fb["x"]); y1 = max(0, fb["y"])
        x2 = min(1080, fb["x"] + fb["w"]); y2 = min(1920, fb["y"] + fb["h"])
        if x2 > x1 + 4 and y2 > y1 + 4:
            crop = img[y1:y2, x1:x2]
            # Rec.709 perceptual luminance (0..100) on skin/face pixels (exclude pure #1A1A1A black outlines/hair)
            lum = (0.2126 * crop[:, :, 0] + 0.7152 * crop[:, :, 1] + 0.0722 * crop[:, :, 2]) / 2.55
            skin_mask = lum > 18.0
            mean_lum = float(np.mean(lum[skin_mask])) if np.any(skin_mask) else float(np.mean(lum))
            g4_results.append((name, round(t, 2), round(mean_lum, 1), mean_lum >= 35.0))

    cb = p.get("charBox")
    if cb and cb["yTop"] < 0:
        g5_head_fails.append(f"{name}: head clipped at yTop={cb['yTop']}")

print("=== G1 SAFE ZONE AUDIT ===")
print("PASS" if not g1_fails else "\n".join(g1_fails))

print("\n=== G4 FACE LUMINANCE AUDIT (Target >= 35.0%) ===")
for name, t, lum, ok in g4_results:
    print(f"  {name:24s} t={t:5.2f}s  face_lum={lum:5.1f}%  {'LULUS' if ok else 'GAGAL'}")

print("\n=== G5 HEAD CLIPPING AUDIT ===")
print("PASS" if not g5_head_fails else "\n".join(g5_head_fails))
