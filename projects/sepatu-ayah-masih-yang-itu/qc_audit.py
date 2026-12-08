import json
from pathlib import Path
from PIL import Image
import numpy as np

PROJ_DIR = Path(r"e:\agentic_video\projects\sepatu-ayah-masih-yang-itu")
SNAPS_DIR = PROJ_DIR / "snaps"

probes = json.loads((SNAPS_DIR / "qc_probes.json").read_text(encoding="utf-8"))
tdata = json.loads((PROJ_DIR / "timeline_data.json").read_text(encoding="utf-8"))

g1_fails = []
g4_results = []
g5_results = []
g5_head_fails = []

# Framing target per snapshot based on shot spec
W_SNAPS = {
    "01_s1_hook_open", "02_s1_label_red", "04_s2_pos_subuh", "07_s3_lorong_masuk",
    "10_s4_sofa_nasi", "13_s5_intip_teras", "19_s7_tidur_motor", "27_s10_match_gerbang", "28_s11_coda_crane"
}
M_SNAPS = {
    "06_s2_makan_bangku", "08_s3_rafi_bubble", "09_s3_bima_menunduk",
    "11_s4_bima_meledak", "12_s4_ayah_maaf", "14_s5_pijat_betis",
    "16_s6_ambil_buku", "18_s6_bima_menangis", "20_s7_bima_payung",
    "21_s8_selimut_jaket", "22_s8_peluk_bubble", "24_s9_sodorkan_box", "26_s9_sepatu_baru"
}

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
    if len(tps) > 2:
        g1_fails.append(f"{name}: >2 topicPills simultaneous ({len(tps)})")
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

    # G4 Face Luminance (0-100%) from rendered PNG pixels
    fb = p.get("faceBox")
    if fb and fb["w"] > 10 and fb["h"] > 10:
        img = np.asarray(Image.open(SNAPS_DIR / f"{name}.png").convert("RGB"), dtype=np.float64)
        x1 = max(0, fb["x"]); y1 = max(0, fb["y"])
        x2 = min(1080, fb["x"] + fb["w"]); y2 = min(1920, fb["y"] + fb["h"])
        if x2 > x1 + 4 and y2 > y1 + 4:
            crop = img[y1:y2, x1:x2]
            lum = (0.2126 * crop[:, :, 0] + 0.7152 * crop[:, :, 1] + 0.0722 * crop[:, :, 2]) / 2.55
            skin_mask = lum > 18.0
            mean_lum = float(np.mean(lum[skin_mask])) if np.any(skin_mask) else float(np.mean(lum))
            g4_results.append((name, round(t, 2), round(mean_lum, 1), mean_lum >= 35.0))

    # G5 Framing & Head Clipping
    cb = p.get("charBox")
    if cb:
        if cb["yTop"] < 0:
            g5_head_fails.append(f"{name}: head clipped at yTop={cb['yTop']}")
        hp = cb["heightPct"]
        if name in W_SNAPS:
            ok = (17.5 <= hp <= 36.0)
            if name == "28_s11_coda_crane":
                ok = (17.5 <= hp <= 26.0)
            g5_results.append((name, "W", hp, ok))
        elif name in M_SNAPS:
            g5_results.append((name, "M", hp, 43.0 <= hp <= 72.0))
        elif name == "23_s8_cu_ayah" and fb:
            head_pct = round((fb["h"] * 1.45 / 1920.0) * 100.0, 1)
            g5_results.append((name, "C(head%)", head_pct, head_pct <= 55.0))

print("=== 1. G1 SAFE ZONE AUDIT ===")
print("LULUS" if not g1_fails else "\n".join(g1_fails))

print("\n=== 4. G4 FACE LUMINANCE AUDIT (Target >= 35.0%) ===")
for name, t, lum, ok in g4_results:
    print(f"  {name:24s} t={t:5.2f}s  face_lum={lum:5.1f}%  {'LULUS' if ok else 'GAGAL'}")

print("\n=== 5. G5 FRAMING & HEAD CLIPPING AUDIT ===")
print("Head Clipping:", "LULUS" if not g5_head_fails else "\n".join(g5_head_fails))
for name, ftype, val, ok in g5_results:
    print(f"  {name:24s} [{ftype:9s}] val={val:5.1f}%  {'LULUS' if ok else 'CEK/OUT'}")

print(f"\n=== 10. AUDIO SUMMARY ===")
print(f"  Duration={tdata['duration']}s | Words={tdata['word_count']} | WPS={tdata['wps']} | LUFS={tdata['loudness_lufs']} | TP={tdata['true_peak_dbtp']} dBTP")
