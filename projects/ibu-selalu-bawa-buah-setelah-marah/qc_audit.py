import json
from pathlib import Path
from PIL import Image
import numpy as np

PROJ_DIR = Path(r"e:\agentic_video\projects\ibu-selalu-bawa-buah-setelah-marah")
SNAPS_DIR = PROJ_DIR / "snaps"

probes = json.loads((SNAPS_DIR / "qc_probes.json").read_text(encoding="utf-8"))
tdata = json.loads((PROJ_DIR / "timeline_data.json").read_text(encoding="utf-8"))

g1_fails = []
g4_results = []
g5_results = []
g5_head_fails = []

W_SNAPS = {
    "01_s1_door_w",
    "06_s5_ketuk_lorong_w",
    "07_s5_mundur_w",
    "13_s10_kursi_w",
    "14_s10_final_hold",
}
M_SNAPS = {
    "02_s2_nervous_m",
    "04_s3_presentasi_m",
    "05_s4_apel_meja_m",
    "08_s6_dapur_m",
    "09_s7_lorong_garpu_m",
    "10_s8_apology_1_m",
    "11_s8_apology_2_m",
    "12_s9_batas_naya_m",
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
        if name in {"10_s8_apology_1_m", "11_s8_apology_2_m", "13_s10_kursi_w", "14_s10_final_hold"}:
            g1_fails.append(f"{name}: forbidden label at S8 bubble or S10 closing")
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

print("=== 1. G1 SAFE ZONE & NO-S8-LABEL/NO-S10-CTA AUDIT ===")
print("LULUS" if not g1_fails else "\n".join(g1_fails))
print("\n=== 4. G4 FACE LUMINANCE AUDIT (Target >= 35.0%) ===")
for name, t, lum, ok in g4_results:
    print(f"  {name:24s} t={t:5.2f}s  face_lum={lum:5.1f}%  {'LULUS' if ok else 'GAGAL'}")
print("\n=== 5. G5 FRAMING & HEAD CLIPPING AUDIT ===")
print("Head Clipping:", "LULUS" if not g5_head_fails else "\n".join(g5_head_fails))
for name, ftype, val, ok in g5_results:
    print(f"  {name:24s} [{ftype}] val={val:5.1f}%  {'LULUS' if ok else 'CEK/OUT'}")
print(f"\n=== 10. AUDIO SUMMARY ===")
print(f"  Duration={tdata['duration']}s | Words={tdata['word_count']} | WPS={tdata['wps']} | LUFS={tdata['loudness_lufs']} | TP={tdata['true_peak_dbtp']} dBTP")
