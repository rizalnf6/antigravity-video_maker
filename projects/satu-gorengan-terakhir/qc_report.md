# QC Report — MODUL CERITA 4: "SATU GORENGAN TERAKHIR"

- **Judul**: Satu Gorengan Terakhir
- **Kreator / Watermark**: `rizalfarhannn`
- **Suara Narator**: ElevenLabs `Nara - Clear, Professional` (`kpuGiOkiaFKT5KG9iFbD`, `eleven_v4`, kecepatan alami `1.0x`)
- **Resolusi & Frame Rate**: `1080x1920` (`9:16`), `30 fps`, `H.264 High (yuv420p)`, `AAC LC 48000 Hz stereo`
- **Durasi Final**: `72.61 detik` (`2.178` frame video / `2.179` render ticks; target `70-74 detik`)
- **Ukuran File**: `19.503.912 bytes` (`~18.60 MiB`)

---

## 1. Lima Deliverable Wajib

1. **Model Sheet & Properti Terkunci**:
   - [model_sheet.md](file:///e:/agentic_video/projects/satu-gorengan-terakhir/model_sheet.md)
   - [model_sheet_visual.png](file:///e:/agentic_video/projects/satu-gorengan-terakhir/model_sheet_visual.png)
   - [assets_rig.js](file:///e:/agentic_video/projects/satu-gorengan-terakhir/assets_rig.js)
2. **Prompt Visual 9 Shot**:
   - [prompts.md](file:///e:/agentic_video/projects/satu-gorengan-terakhir/prompts.md)
3. **Caption Forced Alignment per Kata**:
   - [captions_aligned.md](file:///e:/agentic_video/projects/satu-gorengan-terakhir/captions_aligned.md)
   - [timeline_data.json](file:///e:/agentic_video/projects/satu-gorengan-terakhir/timeline_data.json)
4. **Video Final MP4**:
   - [satu-gorengan-terakhir.mp4](file:///e:/agentic_video/projects/satu-gorengan-terakhir/satu-gorengan-terakhir.mp4)
5. **Laporan QC & Revisi**:
   - [qc_report.md](file:///e:/agentic_video/projects/satu-gorengan-terakhir/qc_report.md)

---

## 2. Tabel Audit QC 10 Poin

| # | Kriteria QC | Target Ketat | Hasil Pengukuran / Observasi | Status |
|---|---|---|---|---|
| 1 | **G1 Zona Aman** (`y 0-160`, `y 1720-1920`, `x 920-1080` bawah) | `0` pelanggaran di seluruh UI, watermark, label, bubble, dan caption | `qc_audit.py` memeriksa seluruh probe di 12 snapshot (`y >= 160` untuk elemen atas termasuk watermark `y=184`, `bottom <= 1720` untuk caption). | **LULUS** |
| 2 | **G2/G13 Konsistensi Model & Tanpa Animasi Mulut** | Referensi terkunci `assets_rig.js`, outline `#1A1A1A` 6–8 px, nol animasi mulut, 5 jari (`G15`) | 5 karakter (`ayah`, `ibu`, `kakak`, `arka`, `nenek`), 6 ekspresi mata/alis, tangan 5-jari, mulut statis di semua shot (`01..12` terverifikasi visual). | **LULUS** |
| 3 | **G3 Oklusi Wajah & Tebar Teks In-World** | `0%` wajah terhalang gorden/bubble/lengan, label `"BAKWAN / NEK MIN"` menghadap depan (`+Z`) | Di S6 (`08_s6_nenek_beads.png`) gorden manik dibelah penuh; `"BAKWAN NEK MIN"` menghadap `+Z`; di S4 I (`06_s4_split_four_i.png`) 4 kuadran bakwan 100% bebas halangan; di S7 (`10_s7_laugh_hug_w.png`) seluruh 5 wajah terbuka `0%` tumpang tindih. | **LULUS** |
| 4 | **G4 Luminansi Wajah (`>= 35.0%`)** | Semua karakter di malam hujan `>= 35.0%` | Rentang observasi across 11 karakter snap (`01..05`, `07..12`): **`60.4%` (`11_s8_eat_rain_stop`) s.d. `75.4%` (`09_s7_basin_m`)**. | **LULUS** |
| 5 | **G5 Framing (`W: 18-35%`, `M: 45-70%`) & Head Clipping** | Semua shot berada dalam batas rasio tinggi karakter & kepala tidak terpotong | `Head Clipping: LULUS`. Semua 11 snap karakter lulus: `[W]` `27.5%–33.4%` (`01, 02, 04, 08, 10, 11, 12`), `[M]` `45.0%–48.4%` (`03: 48.0%`, `05: 48.4%`, `07: 45.0%`, `09: 47.9%`). | **LULUS** |
| 6 | **G8 Caption Forced Alignment & Highlight** | `Montserrat ExtraBold`, 1 kata aktif (`-80 ms`), tanpa tanda baca, biru=`Arka/Nenek`, oranye=`empat/satu` | `104 kata` ter-align dari TTS Nara (`1.95 WPS`), zero punctuation, warna `#2F6BFF` (`Arka`, `Nenek`) & `#FF8A1F` (`empat`, `satu`) diverifikasi di `captions_aligned.md`. | **LULUS** |
| 7 | **Kontinuitas Properti & Segmen Bakwan** | Bakwan dipotong simetris 4 kuadran di S4, berkurang bertahap di S5, penuh di baskom S6–S9 | Diverifikasi visual pada `04_s3_topdown_spin.png`, `06_s4_split_four_i.png`, `07_s5_shy_take.png`, `08_s6_nenek_beads.png`, `09_s7_basin_m.png`. | **LULUS** |
| 8 | **Durasi & Transisi Shot (S1–S9)** | `70-74 detik`, 9 shot presisi sesuai boundary narasi + whip-pan S5→S6 | Durasi MP4 `ffprobe`: `72.61s` (`S1: 0.0-5.81`, `S2: 5.81-13.41`, `S3: 13.41-20.91`, `S4: 20.91-29.91`, `S5: 29.91-38.71`, `S6: 38.71-47.71`, `S7: 47.71-57.31`, `S8: 57.31-65.31`, `S9: 65.31-72.61`). | **LULUS** |
| 9 | **Audio Mix & BGM/SFX** | BGM ukulele + pizzicato `104 BPM G major` ringan, SFX hujan/perut/langkah/tawa menyatu | Diproduksi via `build_audio.py` (`vo_full.mp3`, `bgm_bed.wav`, `sfx-bus.mp3`, `final-mix.mp3`), di-mux clean ke AAC stereo `48 kHz` `192 kbps`. | **LULUS** |
| 10 | **Loudness Final MP4 (`ffmpeg loudnorm`)** | `-14.0 LUFS` (`+/-0.5`), True Peak `<= -1.0 dBTP`, tanpa clipping | Pengukuran langsung pada `satu-gorengan-terakhir.mp4`: **`input_i = -14.42 LUFS`**, **`input_tp = -1.17 dBTP`**, `input_lra = 5.80 LU` (`0` clipping). | **LULUS** |

---

## 3. Log Perbaikan Shot Sebelum Render Final (Maksimal 3 Ulang = 1 Siklus)

Seluruh temuan dari siklus inspeksi snapshot pertama diselesaikan dalam **1 kali revisi terarah** sebelum render MP4 final:
1. **`assets_rig.js` (`makeBakwanBasin3D`)**: Orientasi `basinBody.rotation.y` diubah dari `-Math.PI / 2` menjadi `Math.PI` agar label `"BAKWAN / NEK MIN"` menghadap lurus ke kamera (`+Z`) di S6–S9.
2. **S2 (`03_s2_claim_full.png`)**: Kamera `[M]` didekatkan (`z: 3.75->3.55` menjadi `3.40->3.22`) sehingga rasio framing naik dari `44.8%` menjadi **`48.0%`** (`LULUS >= 45.0%`).
3. **S4 I (`06_s4_split_four_i.png`)**: Jendela speech bubble `"DIBAGI EMPAT, SEMUA KEBAGIAN!"` dimajukan (`S4.start + 3.0s` s.d. `S4.start + 5.6s`) agar saat shot Insert (`t = S4.start + 6.90s`) keempat potongan kuadran bakwan tampil `100%` bersih tanpa tertutup bubble.
4. **S5 (`07_s5_shy_take.png`)**: Sudut `ayah.armR`, `ibu.armR`, dan `kakak.armL` diperhalus ke meja agar gestur mengambil potongan bakwan terasa natural tanpa menyilang torso Ibu.
5. **S6 (`08_s6_nenek_beads.png`)**: Posisi duduk `ibu` (`-0.48`), `kakak` (`0.12`), dan `arka` (`1.16`) digeser teratur sehingga `nenek` (`x -> 0.72`) masuk melewati gorden manik yang terbuka tanpa `1 px` pun menutupi Kakak maupun Arka.
6. **S7 (`09_s7_basin_m.png`, `10_s7_laugh_hug_w.png`)**: Kamera `[M]` diperketat (`z: 3.65->3.48` menjadi `3.15->2.98`) sehingga tinggi karakter naik dari `43.3%` menjadi **`47.9%`** (`LULUS`), dan saat fase tawa bersama (`isLaugh`), `ibu` digeser ke `(-1.04, 0, -0.82)` sedangkan `ayah` di `(-0.46, 0, -1.48)` agar seluruh 5 wajah terlihat penuh.

---

## 4. Catatan Asumsi Paling Ketat (Kepatuhan ATURAN MASTER)

1. **Zero Mouth Animation vs Deskripsi S4/S5/S8/S9**: ATURAN MASTER menetapkan *"Tanpa animasi mulut. Ekspresi hanya lewat mata, alis, air mata, dan gestur tubuh"* secara mutlak. Oleh karena itu, detail *"lidah menjulur"* (S4) dan *"mengunyah"* (S5, S8, S9) diterjemahkan paling ketat tanpa menggerakkan mulut — fokus Arka di S4 disampaikan melalui mata terfokus + alis turun + kemiringan kepala dan gerakan sendok simetris, sedangkan momen makan di S5/S8/S9 disampaikan melalui tangan menyuap ke arah wajah, mata bulan sabit gembira (`senyum tipis`/`lega`), dan anggukan kepala ritmis.
2. **Pemisahan 4 Potongan Bakwan**: Potongan di S4/S5 menggunakan `4` kuadran simetris `CylinderGeometry` bersudut `90°` di atas piring seng putih bergaris biru agar posisi potongan yang tersisa di S5 akurat terhadap teks.
3. **Gorden Manik S6**: Gorden manik-manik pada pintu dapur berayun terbuka ke kiri dan kanan saat Nenek masuk sehingga syarat oklusi wajah `0%` (G3) tetap terpenuhi sepanjang shot.
