import json
import re
import subprocess
import wave
from pathlib import Path
import numpy as np

ROOT = Path(r"e:\agentic_video\series\everyday-science-id")
SFX_DIR = Path(r"e:\agentic_video\assets\sfx")
SCRIPTS_PATH = ROOT / "scripts_id.json"
TEMPLATE_PATH = ROOT / "template.html"
EPISODES_DIR = ROOT / "episodes"
FFMPEG = r"e:\agentic_video\.venv\Scripts\ffmpeg.exe"

LEAD_IN = 0.25
TAIL_OUT = 0.55

HIGHLIGHT_WORDS = {
    "klorofil", "kuning", "oranye", "merah", "penyerbukan", "nektar", "serbuk", "sari",
    "petrikor", "geosmin", "gelembung", "awan", "partikel", "hujan", "ngengat", "lampu",
    "lidah", "berongga", "tokek", "mikroskopis", "listrik", "potensial", "arus", "burung",
    "hantu", "senyap", "sutra", "medan", "biru", "senja", "jingga", "es", "kristal",
    "logam", "kayu", "panas", "cermin", "depan", "belakang", "kopi", "cincin", "tepi",
    "popcorn", "tekanan", "uap", "busa", "bawang", "enzim", "belerang", "apel", "oksigen",
    "lemon", "kulkas", "freezer", "pati", "sabun", "lemak", "minyak", "ritsleting", "huruf",
    "microwave", "gelombang", "piringan", "kacamata", "embun", "qr", "galat", "balon",
    "elektron", "negatif", "positif", "hidung", "aroma", "telinga", "eustachius", "pusing",
    "bulan", "cakrawala", "ilusi",
}

# Reused Foley cues mapped cleanly per category
SCENE_SFX = {
    "ALAM & CUACA": ("lumpia_snap.mp3", "ocean_ship.mp3"),
    "KEMAMPUAN HEWAN": ("whoosh_pop.mp3", "sparkle_happy.mp3"),
    "CAHAYA & MATERI": ("pop_chime.mp3", "ladle_scoop.mp3"),
    "KIMIA DAPUR": ("kitchen_prep.mp3", "wok_sizzle.mp3"),
    "BENDA SEHARI-HARI": ("pastry_split.mp3", "pop_chime.mp3"),
    "INDRA & RUANG": ("ocean_ship.mp3", "finale_ding.mp3"),
}


def make_captions(alignment, duration):
    chars = alignment["characters"]
    starts = alignment["character_start_times_seconds"]
    ends = alignment["character_end_times_seconds"]
    words = []
    cur, ws, we = [], None, None
    for ch, st, en in zip(chars, starts, ends):
        if ch.isspace():
            if cur:
                words.append(("".join(cur), ws + LEAD_IN, we + LEAD_IN))
                cur, ws, we = [], None, None
        else:
            if ws is None:
                ws = st
            we = en
            cur.append(ch)
    if cur:
        words.append(("".join(cur), ws + LEAD_IN, we + LEAD_IN))

    captions = []
    i = 0
    while i < len(words):
        chunk = []
        clen = 0
        while i < len(words) and len(chunk) < 3 and clen < 18:
            w, st, en = words[i]
            chunk.append((w, st, en))
            clen += len(w) + 1
            i += 1
            if w.endswith((".", "?", ",")):
                break
        st0 = round(chunk[0][1], 3)
        en0 = round(min(duration - 0.06, chunk[-1][2] + 0.08), 3)
        if captions and st0 < captions[-1][1]:
            captions[-1][1] = round(st0 - 0.01, 3)
        parts = []
        for w, _, _ in chunk:
            clean = re.sub(r"[^a-z0-9-]", "", w.lower())
            parts.append(f"<em>{w}</em>" if clean in HIGHLIGHT_WORDS else w)
        captions.append([st0, en0, " ".join(parts)])
    return captions


def make_ambient_pad(out_wav: Path, duration: float, seed: int):
    sr = 44100
    n = int(sr * duration)
    t = np.linspace(0, duration, n, endpoint=False)
    rng = np.random.default_rng(seed)
    white = rng.normal(0, 1, n)
    breeze = np.convolve(white, np.ones(160) / 160.0, mode="same")
    breeze = breeze / (np.max(np.abs(breeze)) + 1e-9) * 0.055
    # Subtle editorial harmonic bed notes timed gently across explanation beats
    freqs = [261.63, 329.63, 392.00]
    pad = np.zeros(n)
    for k, f in enumerate(freqs):
        center = duration * (0.25 + k * 0.25)
        env = np.exp(-0.5 * ((t - center) / 2.2) ** 2)
        pad += 0.055 * np.sin(2 * np.pi * f * t) * env
    mono = np.clip(breeze + pad, -0.85, 0.85)
    stereo = np.stack([mono, mono * 0.96], axis=1)
    with wave.open(str(out_wav), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes((stereo * 32767).astype(np.int16).tobytes())


def mix_audio(ep_dir: Path, category: str, duration: float, ep_id: int):
    bed_wav = ep_dir / "ambient_bed.wav"
    make_ambient_pad(bed_wav, duration, seed=100 + ep_id)
    sfx_a, sfx_b = SCENE_SFX.get(category, ("pop_chime.mp3", "sparkle_happy.mp3"))

    sfx_bus = ep_dir / "sfx-bus.mp3"
    final_mix = ep_dir / "final-mix.mp3"

    t_mid = int(round(duration * 0.38 * 1000))
    t_end = int(round(max(1.0, duration - 1.35) * 1000))
    fc_sfx = (
        f"[0:a]aformat=sample_rates=44100:channel_layouts=stereo,volume=0.80[bed];"
        f"[1:a]atrim=0:1.20,asetpts=PTS-STARTPTS,aformat=sample_rates=44100:channel_layouts=stereo,"
        f"loudnorm=I=-13:TP=-6.0:LRA=7,afade=t=in:st=0:d=0.04,afade=t=out:st=0.85:d=0.32,adelay=150|150[sa];"
        f"[2:a]atrim=0:1.50,asetpts=PTS-STARTPTS,aformat=sample_rates=44100:channel_layouts=stereo,"
        f"loudnorm=I=-13:TP=-6.0:LRA=7,afade=t=in:st=0:d=0.05,afade=t=out:st=1.05:d=0.40,adelay={t_mid}|{t_mid}[sb];"
        f"[3:a]atrim=0:1.25,asetpts=PTS-STARTPTS,aformat=sample_rates=44100:channel_layouts=stereo,"
        f"loudnorm=I=-14:TP=-6.5:LRA=7,afade=t=in:st=0:d=0.04,afade=t=out:st=0.85:d=0.35,adelay={t_end}|{t_end}[sc];"
        f"[bed][sa][sb][sc]amix=inputs=4:duration=first:normalize=0,alimiter=limit=0.50:level=disabled[sfx]"
    )
    subprocess.run(
        [FFMPEG, "-y", "-i", str(bed_wav),
         "-i", str(SFX_DIR / sfx_a), "-i", str(SFX_DIR / sfx_b), "-i", str(SFX_DIR / "finale_ding.mp3"),
         "-filter_complex", fc_sfx, "-map", "[sfx]", "-b:a", "192k", str(sfx_bus)],
        check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL
    )

    lead_ms = int(round(LEAD_IN * 1000))
    fc_mix = (
        f"[0:a]aformat=sample_rates=44100:channel_layouts=stereo[zero];"
        f"[1:a]aformat=sample_rates=44100:channel_layouts=stereo,adelay={lead_ms}|{lead_ms}[vo];"
        f"[zero][vo]amix=inputs=2:duration=first:normalize=0,asplit=2[vo_main][vo_sc];"
        f"[2:a]aformat=sample_rates=44100:channel_layouts=stereo[sfx];"
        f"[sfx][vo_sc]sidechaincompress=threshold=0.045:ratio=1.8:attack=20:release=180:makeup=1[sfx_ducked];"
        f"[vo_main][sfx_ducked]amix=inputs=2:duration=first:normalize=0,alimiter=limit=0.89:level=disabled[out]"
    )
    subprocess.run(
        [
            FFMPEG, "-y",
            "-f", "lavfi", "-t", f"{duration:.2f}", "-i", "anullsrc=r=44100:cl=stereo",
            "-i", str(ep_dir / "vo_raw.mp3"), "-i", str(sfx_bus),
            "-filter_complex", fc_mix, "-map", "[out]", "-b:a", "192k", str(final_mix),
        ],
        check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL
    )


def main():
    scripts = json.loads(SCRIPTS_PATH.read_text(encoding="utf-8"))
    template = TEMPLATE_PATH.read_text(encoding="utf-8")
    manifest = []

    for sc in scripts:
        eid = sc["id"]
        ep_dir = EPISODES_DIR / f"ep{eid:02d}"
        align_path = ep_dir / "alignment.json"
        meta_path = ep_dir / "vo_meta.json"
        if not align_path.exists() or not meta_path.exists():
            continue

        align = json.loads(align_path.read_text(encoding="utf-8"))
        meta = json.loads(meta_path.read_text(encoding="utf-8"))
        duration = round(LEAD_IN + float(meta["raw_dur"]) + TAIL_OUT, 2)
        captions = make_captions(align, duration)

        ep_data = {
            "id": eid,
            "slug": sc["slug"],
            "category": sc["category"],
            "title": sc["title"],
            "callouts": sc["callouts"],
            "scene": sc["scene"],
            "duration": duration,
            "captions": captions,
        }

        html = template.replace("<title>Sains Sehari-hari</title>", f"<title>EP{eid:02d}: {sc['title']}</title>")
        html = html.replace("/* __EPISODE_DATA__ */", f"const EPISODE_DATA = {json.dumps(ep_data, ensure_ascii=False)};")
        (ep_dir / "index.html").write_text(html, encoding="utf-8")

        mix_audio(ep_dir, sc["category"], duration, eid)
        manifest.append({"id": eid, "slug": sc["slug"], "scene": sc["scene"], "duration": duration})
        print(f"Built ep{eid:02d}_{sc['slug']} | {duration:.2f}s | scene={sc['scene']}")

    (ROOT / "episodes_manifest.json").write_text(json.dumps(manifest, indent=2), encoding="utf-8")
    print(f"DONE: {len(manifest)} episodes built.")


if __name__ == "__main__":
    main()
