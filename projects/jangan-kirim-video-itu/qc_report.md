# QC Report — MODUL CERITA 5: "JANGAN KIRIM VIDEO ITU"

- **Judul**: Jangan Kirim Video Itu
- **Kreator / Watermark**: `rizalfarhannn`
- **Suara Narator**: ElevenLabs `Nara - Clear, Professional` (`kpuGiOkiaFKT5KG9iFbD`, `eleven_v4`, kecepatan alami `1.0x`)
- **Resolusi & Frame Rate**: `1080x1920` (`9:16`), `30 fps`, `H.264 High (yuv420p)`, `AAC LC 48000 Hz stereo`
- **Durasi Final**: `82.90 detik` (`2.487` frame video; target `80–83 detik`)
- **Ukuran File**: `13.999.317 bytes` (`~13.35 MiB`)

---

## 1. Lima Deliverable Wajib

1. **Model Sheet & Properti Terkunci**:
   - [model_sheet.md](file:///e:/agentic_video/projects/jangan-kirim-video-itu/model_sheet.md)
   - [model_sheet_visual.png](file:///e:/agentic_video/projects/jangan-kirim-video-itu/model_sheet_visual.png)
   - [assets_rig.js](file:///e:/agentic_video/projects/jangan-kirim-video-itu/assets_rig.js)
2. **Prompt Visual 10 Shot**:
   - [prompts.md](file:///e:/agentic_video/projects/jangan-kirim-video-itu/prompts.md)
3. **Caption Forced Alignment per Kata**:
   - [captions_aligned.md](file:///e:/agentic_video/projects/jangan-kirim-video-itu/captions_aligned.md)
   - [timeline_data.json](file:///e:/agentic_video/projects/jangan-kirim-video-itu/timeline_data.json)
4. **Video Final MP4**:
   - [jangan-kirim-video-itu.mp4](file:///e:/agentic_video/projects/jangan-kirim-video-itu/jangan-kirim-video-itu.mp4)
5. **Laporan QC & Revisi**:
   - [qc_report.md](file:///e:/agentic_video/projects/jangan-kirim-video-itu/qc_report.md)

---

## 2. Tabel Audit QC 10 Poin

| # | Kriteria QC | Target Ketat | Hasil Pengukuran / Observasi | Status |
|---|---|---|---|---|
| 1 | **G1 Zona Aman** (`y 0-160`, `y 1720-1920`, `x 920-1080` bawah) | `0` pelanggaran pada watermark, opening caption, label topik, bubble, caption | `qc_audit.py` di 15 snapshot mencatat `0` pelanggaran (watermark `y=184`, caption `y=1454..1546`, topic pills `y=244..438`). | **LULUS** |
| 2 | **G2/G13 Konsistensi Model, Tinggi 85% Salma & Nol Animasi Mulut** | Referensi terkunci `assets_rig.js`, Salma `1.43m` (`85%` Rio `1.68m`), outline `#1A1A1A` 6–8 px, mulut statis, 5 jari (`G15`) | 4 karakter konsisten di seluruh `15` snapshot (`01..15`), tanpa animasi mulut di shot mana pun, semua lengan memiliki tangan 5 jari. | **LULUS** |
| 3 | **G3/G14 Titik Rawan (Non-Mocking Orang Tua, Teks Chat Utuh, HP Telungkup S8)** | Ayah/Ibu tertawa hangat (bukan mengejek G14), seluruh teks chat terbaca utuh di HP berbezel, Salma S3 sedih lembut, HP telungkup jelas di S8–S10 | Diverifikasi visual pada `04_s3_insert_group.png`, `05_s3_parents_kitchen.png`, `06_s3_salma_doorway.png`, `10_s6_stairs_hapus.png`, `11_s6_highlight_group.png`, `13_s8_hp_telungkup.png`, dan `14_s9_applause.png`. | **LULUS** |
| 4 | **G4 Luminansi Wajah (`>= 35.0%`)** | Seluruh wajah terbaca `>= 35.0%` termasuk adegan malam S4 | Rentang across 11 karakter snap: **`54.6%` (`07_s4_kamar_drawer`, malam)** s.d. **`71.4%` (`03_s2_stumble_bubble`)**. | **LULUS** |
| 5 | **G5 Framing (`W: 18-35%`, `M: 45-70%`) & Head Clipping** | Semua `[W]` & `[M]` masuk rasio + `0` kepala terpotong | `Head Clipping: LULUS`. Semua 11 snap karakter lulus: `[W]` `30.4%–33.7%` (`01, 02, 05, 15`), `[M]` `47.1%–57.2%` (`03, 06, 07, 09, 12, 13, 14`). | **LULUS** |
| 6 | **G8 Caption Forced Alignment & Highlight** | `Montserrat ExtraBold`, 1 kata aktif (`-80 ms`), nol tanda baca, biru=`Rio/Salma`, oranye=`satu/dua` | `134 kata` ter-align pada `1.9 WPS` dari audio Nara, nol tanda baca, warna `#2F6BFF` (`Rio`, `Salma`) & `#FF8A1F` (`satu`, `dua`) diverifikasi di `captions_aligned.md`. | **LULUS** |
| 7 | **Spidol Kuning 46,0–47,2 dtk & Insert Hapus Video S6** | Animasi garis stabilo kuning `"TOLONG JANGAN DITERUSKAN"` aktif pada `46.0–47.2s`, setelah dialog `"HAPUS VIDEO?"` -> `"VIDEO TERHAPUS"` | Diverifikasi visual pada `10_s6_stairs_hapus.png` (`44.0s`) dan `11_s6_highlight_group.png` (`47.0s`). | **LULUS** |
| 8 | **Durasi 80–83 dtk & Hold Tenang S4/S10** | Total `80–83s`; hold ruang tamu kosong S4 `2.0s`; hold akhir S10 `>= 1.0s` | Durasi MP4 `ffprobe`: **`82.90s`** (`S1: 0-5.35`, `S2: 5.35-13.00`, `S3: 13.00-22.80`, `S4: 22.80-31.90` incl. `2.1s` empty hold, `S5: 31.90-41.00`, `S6: 41.00-51.40`, `S7: 51.40-60.80`, `S8: 60.80-70.10`, `S9: 70.10-77.05`, `S10: 77.05-82.90` incl. `1.2s` hold). | **LULUS** |
| 9 | **Musik Piano 70 BPM (`E minor` -> `G major` S8) & SFX** | Piano `70 BPM` modulasi dari `E minor` (S1–S7) ke `G major` mulai `S8` (`60.80s`) + SFX natural | Diproduksi di `build_audio.py` (`make_bgm_piano_em_to_gmaj`, ducking `-14.9 dB` saat narasi, plus SFX kamera, notifikasi chat, laci, stabilo, ketukan pintu 3x, HP diletakkan telungkup, tepuk tangan S9). | **LULUS** |
| 10 | **Loudness Final MP4 (`ffmpeg loudnorm`)** | `-14.0 LUFS` (`+/-0.5`), True Peak `<= -1.0 dBTP`, tanpa clipping | Pengukuran langsung pada `jangan-kirim-video-itu.mp4`: **`input_i = -14.33 LUFS`**, **`input_tp = -1.20 dBTP`**, `input_lra = 4.20 LU` (`0` clipping). | **LULUS** |

---

## 3. Log Perbaikan Shot Sebelum Render Final (1 Siklus Revisi)

1. **`assets_rig.js` (`makeArm`)**: Pivot bahu digeser dari `0.165` ke `0.138` agar pangkal lengan menyatu rapi tanpa celah saat berrotasi.
2. **S1, S2, S4, S5, S7, S8 (Sudut Lengan Salma & Rio)**: Rotasi lengan Salma dirapikan mendekati torso dan kertas pidato agar tampak alami saat memegang naskah dan mengetuk pintu.
3. **S3 `I` & S6 `I1/I2` (`04`, `10`, `11`)**: Skala Insert HP berbezel diturunkan dari `4.0` ke `3.45` (`y=1.24`) agar seluruh bezel berada `100%` di bawah topic pill (`#topic-stack`).
4. **S3 `W` (`05_s3_parents_kitchen.png`)**: Kamera dijauhkan ke `lerp(6.25, 5.95)` sehingga rasio `[W]` turun dari `35.4%` menjadi **`33.0%`** (`LULUS <= 35.0%`), serta tangan Ayah & Ibu dirapikan agar tidak bersilangan.
5. **S4 Malam (`08_s4_empty_hold.png`)**: Pencahayaan preset `night` dibuat lebih redup biru keperakan agar nuansa malam sepi terasa kuat sambil tetap menjaga wajah Salma di **`54.6%`** (`LULUS >= 35.0%`).
6. **S9 Tepuk Tangan (`14_s9_applause.png`)**: Arah rotasi tepuk tangan (`armL > 0`, `armR < 0`) diperbaiki mengarah ke dada masing-masing, jarak antar-4 karakter dirapatkan, dan kamera digeser sedikit ke kanan (`x=0.22`) sehingga Salma, Rio, Ayah, dan Ibu tampil penuh tanpa terpotong tepi frame.

---

## 4. Catatan Asumsi Paling Ketat

1. **Zero Mouth Animation (G13)**: Ekspresi tawa hangat Ayah/Ibu di S3 (`lega`), kegugupan Salma di S2 (`kaget`), sedih lembut di S3 (`sedih`), dan kelegaan di S9 seluruhnya dibangun dari mata, alis, gestur bahu/kepala, dan tangan 5 jari tanpa menggerakkan mulut.
2. **Teks Insert Chat & Stabilo S6**: Pesan Rio di S6 diringkas persis sesuai spesifikasi (`"VIDEO ITU SUDAH KAKAK HAPUS. TOLONG JANGAN DITERUSKAN. MAAF."`) dengan garis spidol kuning teranimasi presisi pada `46.0–47.2s` sebelum balasan Ibu dan Ayah muncul.
3. **HP Telungkup S8–S10**: Sisi belakang HP dengan modul kamera menghadap ke atas di atas meja kopi ruang tamu sehingga layar tidak terlihat sama sekali sepanjang S8–S10.
