# Laporan Quality Control (10/10) — "Ibu Katanya Nggak Suka Ayam"

## Status Akhir: **10/10 LULUS**

- **Video Final**: [ibu-katanya-nggak-suka-ayam.mp4](file:///e:/agentic_video/projects/ibu-katanya-nggak-suka-ayam/ibu-katanya-nggak-suka-ayam.mp4) (`1080x1920`, `30 fps`, `H.264 + AAC`, `80.83s`, `15.52 MB`)
- **Model Sheet**: [model_sheet.md](file:///e:/agentic_video/projects/ibu-katanya-nggak-suka-ayam/model_sheet.md) & [model_sheet_visual.png](file:///e:/agentic_video/projects/ibu-katanya-nggak-suka-ayam/model_sheet_visual.png)
- **Prompts Visual**: [prompts.md](file:///e:/agentic_video/projects/ibu-katanya-nggak-suka-ayam/prompts.md)
- **Caption Forced Alignment**: [captions_aligned.md](file:///e:/agentic_video/projects/ibu-katanya-nggak-suka-ayam/captions_aligned.md) (`173` kata, `2.21` kata/detik)

---

## Audit 10 Butir QC (ATURAN MASTER + MODUL CERITA)

| # | Butir Audit | Status | Bukti & Pengukuran |
|---:|---|---|---|
| 1 | **Zona aman (G1)** | **LULUS** | `qc_audit.py` di 13 snapshot: watermark `[815, 184..218, right=1016]`; pembuka `"Ilustrasi cerita, Desember 2026"` (`0.00–1.98s`), terpisah dari label `S1` (`y=244..317`) & `S3`; bubble clamped ketat `y 446..1385`; caption `y 1443..1557`; **S10 penutup nol label & nol CTA**. |
| 2 | **Teks in-world (G2)** | **LULUS** | Kartu karton putih `"UNTUK DIKA"` spidol hitam tanpa teks tambahan tampil sebagai satu-satunya insert di `S5b` (`36.33–40.33s`, tahan `4,00 detik`), utuh seluruh keempat tepi bingkainya, lebar `>= 55%` frame, tidak bertumpuk dengan overlay. |
| 3 | **Tumpang tindih & anatomi (G3, G15)** | **LULUS** | Tangan selalu 5 jari (`drawFiveFingerHand`), leher menyambung rapi antara kepala dan torso (`assets_rig.js`), lengan mengayun di atas permukaan meja (`y > 0.72m`) tanpa memotong meja maupun menutupi wajah. |
| 4 | **Kecerahan (G4)** | **LULUS** | Luminansi wajah fokus di seluruh 12 snapshot berkarakter `>= 35%`: `67.0%` (`S1`), `64.4%` (`S2`), `43.0–48.4%` (`S3`), `67.7%` (`S4`), `68.2%` (`S5`), `70.5%` (`S6`), `68.6%` (`S7`), `67.5%` (`S8`), `64.6%` (`S9`), `66.5%` (`S10`). |
| 5 | **Framing (G5)** | **LULUS** | Satu-satunya `I` (`S5b` `4.00s` = `4.95% <= 25%`), total `W+M = 95.05% >= 75%`, tidak ada segmen `I/C` berurutan, nol head clipping (`yTop >= 0`), semua `W` (`24.3–28.4%`) dan `M` (`45.9–52.8%`) tepat dalam rentang. |
| 6 | **Gerak (G6)** | **LULUS** | Tiap shot memiliki `>= 2` gerakan karakter + `>= 1` gerak sekunder (tirai berayun, bilah kipas dinding berputar, uap bayam naik, sudut kartu `"UNTUK DIKA"` bergetar ringan) + kamera easing in-out + hold bersih `1.05 detik` di akhir `S10` (`79.78–80.83s`). |
| 7 | **Konsistensi & perilaku (G7, G14)** | **LULUS** | Hanya 2 karakter (`Ibu`, `Dika`), garis 180° dan sisi piring konstan (`Dika & piring biru di kiri -X`, `Ibu & piring krem di kanan +X`) di seluruh `S1–S10`, tas sekolah merah bata hanya muncul di `S3`, cuilan kulit ayam yang diambil Ibu di `S4` tetap hilang permanen pada `S4b–S7`, ayam baru masuk ke piring Ibu mulai `S8`. |
| 8 | **Caption & overlay (G8–G10)** | **LULUS** | `173` kata chip tunggal `Montserrat ExtraBold` `92 px` outline `8 px`, `-80 ms` forced alignment tanpa tanda baca, highlight biru (`Dika`, `Ibu`) & oranye (`dua`); label `42 px` bold (`>= 2,0 detik`); bubble `46 px` (`<= 7 kata`, `>= 1,8 detik`, tanpa nama pembicara). |
| 9 | **Transisi (G11)** | **LULUS** | Hard cut antarsegmen terstruktur & match cut komposisi `S10` identik dengan `S1`. |
| 10 | **Audio, durasi, larangan (G12, G13, G17)** | **LULUS** | Narasi Nara (`1.0x`, `2.21 wps`), durasi final **`80.83 detik`** (`78–82s`), BGM `74 BPM G mayor` gitar akustik & piano lembut mulai tipis di `S1`, duck `~15 dB` saat narasi & `-24 dB` ruang jeda kriuk di `S4` & `S10`, loudness **`-14.38 LUFS`**, true peak **`-1.62 dBTP`**, nol animasi mulut. |

---

## Catatan Asumsi & Iterasi Perbaikan Shot
- **Penyesuaian Waktu Shot (G17)**: Audio ElevenLabs `1.0x` paling panjang pada `S6` (`9.36s`), sehingga durasi per shot diseimbangkan (`S1=7.45s, S2=8.72s, S3=7.68s, S4=8.16s, S5=8.32s, S6=9.45s, S7=7.50s, S8=7.05s, S9=8.48s, S10=7.89s`) agar setiap narasi muat utuh, insert `S5b` bertahan tepat `4,00 detik`, `S10` menutup dengan `1,05 detik` hold, dan total tetap tepat **`80.83 detik`** (target `78–82s`).
- **Iterasi Perbaikan Snapshot (2 siklus < batas maks 3)**:
  1. **S5b (`07_s5_untuk_dika_i`) & S4 (`05_s4_kriuk_m`)**: Kamera `S5b` dimundurkan ke `z=2.08` agar keempat tepi kartu `"UNTUK DIKA"` tampil utuh tanpa terpotong frame; kamera `S4` disesuaikan ke `z=3.88` dan Dika digeser masuk ke `x=-0.82` sehingga kepala Dika tidak terpotong & framing `M` Ibu naik dari `43.9%` menjadi `45.9%`; tudung saji dipindah agar tidak berada di belakang leher Ibu.
  2. **Sambungan Leher, Lengan di Atas Meja, & Kecerahan S3 (`03_s3_tas_dika_w`)**: Leher digambar tersambung utuh dengan torso (`assets_rig.js`), sudut lengan dinaikkan melewati tepi meja (`1.18–2.05 rad`), serta fill wajah hangat `S3` ditambah dan Dika dimajukan ke `z=-0.96` sehingga luminansi wajah naik dari `32.7%` ke **`43.0%`**.
