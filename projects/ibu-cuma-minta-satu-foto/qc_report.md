# QC Report — MODUL CERITA 7: "IBU CUMA MINTA SATU FOTO"

- **Judul**: Ibu Cuma Minta Satu Foto
- **Kreator / Watermark**: `rizalfarhannn`
- **Suara Narator**: ElevenLabs `Nara - Clear, Professional` (`kpuGiOkiaFKT5KG9iFbD`, `eleven_v4`, kecepatan alami `1.0x`)
- **Resolusi & Frame Rate**: `1080x1920` (`9:16`), `30 fps`, `H.264 High (yuv420p)`, `AAC LC 48000 Hz stereo`
- **Durasi Final**: `73.47 detik` (`2.204` frame video / `2.205` render ticks; target `70–74 detik`)
- **Ukuran File**: `11.699.338 bytes` (`~11.16 MiB`)

---

## 1. Lima Deliverable Wajib

1. **Model Sheet & Properti Terkunci**:
   - [model_sheet.md](file:///e:/agentic_video/projects/ibu-cuma-minta-satu-foto/model_sheet.md)
   - [model_sheet_visual.png](file:///e:/agentic_video/projects/ibu-cuma-minta-satu-foto/model_sheet_visual.png)
   - [assets_rig.js](file:///e:/agentic_video/projects/ibu-cuma-minta-satu-foto/assets_rig.js)
2. **Prompt Visual 9 Shot**:
   - [prompts.md](file:///e:/agentic_video/projects/ibu-cuma-minta-satu-foto/prompts.md)
3. **Caption Forced Alignment per Kata**:
   - [captions_aligned.md](file:///e:/agentic_video/projects/ibu-cuma-minta-satu-foto/captions_aligned.md)
   - [timeline_data.json](file:///e:/agentic_video/projects/ibu-cuma-minta-satu-foto/timeline_data.json)
4. **Video Final MP4**:
   - [ibu-cuma-minta-satu-foto.mp4](file:///e:/agentic_video/projects/ibu-cuma-minta-satu-foto/ibu-cuma-minta-satu-foto.mp4)
5. **Laporan QC & Revisi**:
   - [qc_report.md](file:///e:/agentic_video/projects/ibu-cuma-minta-satu-foto/qc_report.md)

---

## 2. Tabel Audit QC 10 Poin

| # | Kriteria QC | Target Ketat | Hasil Pengukuran / Observasi | Status |
|---|---|---|---|---|
| 1 | **G1 Zona Aman** (`y 0-160`, `y 1720-1920`, `x 920-1080` bawah) | `0` pelanggaran pada watermark, opening caption, label topik, bubble, caption | `qc_audit.py` pada 13 snapshot mencatat `0` pelanggaran (watermark `y=184`, caption `y=1454..1546`, topic pills aman `y >= 244`). | **LULUS** |
| 2 | **G2/G13 Konsistensi Model, Lipstik Ibu Statis & Tanpa Animasi Mulut** | Referensi terkunci `assets_rig.js`, outline `#1A1A1A` 6–8 px, nol animasi mulut, 5 jari (`G15`) | 5 karakter konsisten di `13` snapshot (`01..13`), lipstik merah Ibu berupa garis tertutup statis `#DC2626`, tangan 5 jari di seluruh lengan (termasuk tangan kasir S7). | **LULUS** |
| 3 | **G3/G14 Titik Rawan (S4 Tripod Miring 5-Titik Tanpa Overlap, L2 Hanya Tangan Kasir, Plakat S8 Utuh)** | Lima wajah di S4 & S5 tidak saling menutup (`0%` overlap), posisi tripod masuk akal fisik tanpa karakter jatuh, L2 hanya tangan kasir, plakat terbaca penuh | Diverifikasi visual pada `05_s4_tripod_m.png`, `06_s5_huddle_m.png`, `10_s7_print_shop_w.png`, `11_s7_cashier_hand_m.png`, `12_s8_framed_plaque.png`, `13_s9_pose_cta_w.png`. | **LULUS** |
| 4 | **G4 Luminansi Wajah (`>= 35.0%`)** | Semua wajah terbaca `>= 35.0%` di ruang tamu `3500K` & toko foto `4000K` | Rentang across 9 snapshot karakter: **`61.4%` (`12_s8_framed_plaque`) s.d. `69.5%` (`06_s5_huddle_m`)**. | **LULUS** |
| 5 | **G5 Framing (`W: 18-35%`, `M: 45-70%`) & Head Clipping** | `W+M >= 75%`, `C+I <= 25%`, maksimal `<= 1` `I` berurutan, `0` kepala terpotong | `Head Clipping: LULUS`. `[W]` `30.5%–33.7%` (`01, 02, 10, 13`), `[M]` `46.7%–56.5%` (`05, 06, 08, 11, 12`). Total `I` = `16.6s` (`22.6% <= 25%`), `W+M = 77.4% >= 75%`, `0` segmen `I` berturutan lintas shot. | **LULUS** |
| 6 | **G8 Caption Forced Alignment & Highlight** | `Montserrat ExtraBold`, 1 kata aktif (`-80 ms`), nol tanda baca, biru=`Ibu/Nenek/Rafa`, oranye=`satu/tiga/sepuluh` | `108 kata` ter-align pada `1.8 WPS` dari audio Nara, nol tanda baca, warna `#2F6BFF` (`Ibu`, `Nenek`, `Rafa`) & `#FF8A1F` (`satu`, `tiga`, `sepuluh`). | **LULUS** |
| 7 | **Hitung Mundur, Flash Foto 1–3, & Spidol Kuning `43,0–44,5s`** | Layar berbezel `"10"`/`"3, 2, 1"`, Foto 1 (Ayah merem), Foto 2 (Rafa di pojok mengunyah), Foto 3 + lingkaran spidol kuning `43.0–44.5s` | Diverifikasi pada `01`, `03_s2_insert_foto1.png`, `04_s3_insert_foto2.png`, `07_s5_insert_foto3.png`, dan `09_s6_marker_foto3.png` (`t=44.30s`). | **LULUS** |
| 8 | **Durasi 70–74 dtk, Hening 1,0s S5 & Hold 1,0s S9** | Total `70–74s`; jeda hening `1.0s` di S5 sebelum tawa; hold akhir S9 `>= 1.0s` | Durasi MP4 `ffprobe`: **`73.47s`** (`S5 silent = 34.96–36.01s`, S9 `tts=5.12s` dalam shot `6.19s` -> hold `1.01s` di akhir). | **LULUS** |
| 9 | **Musik Ukulele + Pizzicato `108 BPM C major` & SFX Komedi** | `108 BPM C major` ceria + `boing` (tripod S4), `cekrek` (shutter S2/S3/S4), `whoosh` (S2/S3), beep, bel toko foto | Diproduksi di `build_audio.py` (`make_bgm_ukulele_pizzicato_cmaj` menjeda musik saat beat hening S5 + ducking `-14.9 dB`). | **LULUS** |
| 10 | **Loudness Final MP4 (`ffmpeg loudnorm`)** | `-14.0 LUFS` (`+/-0.5`), True Peak `<= -1.0 dBTP`, tanpa clipping | Pengukuran langsung pada `ibu-cuma-minta-satu-foto.mp4`: **`input_i = -14.33 LUFS`**, **`input_tp = -1.20 dBTP`**, `input_lra = 3.70 LU` (`0` clipping). | **LULUS** |

---

## 3. Log Perbaikan Shot Sebelum Render Final (2 Siklus Minor < 3 Batas Maks)

1. **`assets_rig.js` (`drawFamilyPhotoScene`)**: Ukuran font spanduk mini `"HUT NENEK KE-70"` dalam kanvas Foto 1–3 dikecilkan menjadi `5.6%` tinggi foto agar seluruh huruf tampil `100%` di dalam spanduk merah.
2. **S1 (`01_s1_hook_family.png`)**: Kamera `[W]` ditarik ke `lerp(6.35, 5.95)` sehingga rasio `[W]` turun aman ke `32.6%–33.6%`, dan sudut `ibu.armL` (`-0.45`) diarahkan ke tripod di kiri.
3. **S4, S5, S6 (`05`, `06`, `08`)**: Spasi `spread` dikencangkan ke `0.42` & kamera `[M]` ditarik ke `3.45–3.85` agar kelima wajah tampil penuh tanpa terpotong tepi kiri-kanan maupun bersilangan tangan.
4. **S8 & S9 (`12_s8_framed_plaque.png`, `13_s9_pose_cta_w.png`)**: Spanduk pesta `"HUT NENEK KE-70"` dimatikan untuk latar seminggu kemudian (`sn >= 8`) sehingga bingkai besar Foto 3 dan plakat **`"FOTO KELUARGA 2026 (YANG KETIGA)"`** dapat digantung di `y=2.28` di atas kepala seluruh keluarga (`100%` terbaca utuh tanpa tertutup).
5. **`positionFamilyRow` Z-Stagger**: Penambahan offset Z bergantian (`-0.04, +0.02, -0.02, +0.03, +0.05`) menghilangkan `100%` garis z-fighting antar-lengan bersebelahan.
6. **Perbaikan Wajah Kakak & Outline Batik (`assets_rig.js`, `index.html`)**: Menghapus lekukan rambut `messyHair` yang sempat melintasi pangkal hidung/mata Kakak pada S4–S6 dan mengganti efek Foto 3 ke sisi pelipis luar; sekaligus memindahkan `ctx.stroke()` sebelum `ctx.clip()` di `drawIbuBody`/`drawAyahBody` agar motif batik tidak ter-stroke lingkaran hitam di tepi baju serta outline `#1A1A1A` luar tetap utuh.

---

## 4. Catatan Asumsi Paling Ketat

1. **Zero Mouth Animation (G13) vs Lipstik Merah & Rafa Mengunyah / Tawa Pecah**: Sesuai ATURAN MASTER, bibir merah Ibu berupa garis tertutup statis `#DC2626`, momen Rafa di pojok Foto 2 ditunjukkan melalui bercak krim di pipi tanpa menggerakkan mulut, serta ledakan tawa S5/S6/S9 ditunjukkan melalui mata bulan sabit gembira, bahu/lonjakan ceria Rafa, dan SFX tawa.
2. **S5–S6 Urutan `M → I → M → I`**: Pembagian sub-segmen memastikan tidak pernah ada lebih dari `1` segmen `I` berurutan (memenuhi batas G5 maksimal `2` C/I berurutan lintas shot sekaligus total `I = 22.6% <= 25%`).
