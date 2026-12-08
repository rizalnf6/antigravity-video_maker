# QC Report — MODUL CERITA 6: "KURSI PLASTIK DI DEPAN RUMAH"

- **Judul**: Kursi Plastik di Depan Rumah
- **Kreator / Watermark**: `rizalfarhannn`
- **Suara Narator**: ElevenLabs `Nara - Clear, Professional` (`kpuGiOkiaFKT5KG9iFbD`, `eleven_v4`, kecepatan alami `1.0x`)
- **Resolusi & Frame Rate**: `1080x1920` (`9:16`), `30 fps`, `H.264 High (yuv420p)`, `AAC LC 48000 Hz stereo`
- **Durasi Final**: `81.40 detik` (`2.442` frame video; target `78–82 detik`)
- **Ukuran File**: `17.538.506 bytes` (`~16.73 MiB`)

---

## 1. Lima Deliverable Wajib

1. **Model Sheet & Properti Terkunci**:
   - [model_sheet.md](file:///e:/agentic_video/projects/kursi-plastik-di-depan-rumah/model_sheet.md)
   - [model_sheet_visual.png](file:///e:/agentic_video/projects/kursi-plastik-di-depan-rumah/model_sheet_visual.png)
   - [assets_rig.js](file:///e:/agentic_video/projects/kursi-plastik-di-depan-rumah/assets_rig.js)
2. **Prompt Visual 10 Shot**:
   - [prompts.md](file:///e:/agentic_video/projects/kursi-plastik-di-depan-rumah/prompts.md)
3. **Caption Forced Alignment per Kata**:
   - [captions_aligned.md](file:///e:/agentic_video/projects/kursi-plastik-di-depan-rumah/captions_aligned.md)
   - [timeline_data.json](file:///e:/agentic_video/projects/kursi-plastik-di-depan-rumah/timeline_data.json)
4. **Video Final MP4**:
   - [kursi-plastik-di-depan-rumah.mp4](file:///e:/agentic_video/projects/kursi-plastik-di-depan-rumah/kursi-plastik-di-depan-rumah.mp4)
5. **Laporan QC & Revisi**:
   - [qc_report.md](file:///e:/agentic_video/projects/kursi-plastik-di-depan-rumah/qc_report.md)

---

## 2. Tabel Audit QC 10 Poin

| # | Kriteria QC | Target Ketat | Hasil Pengukuran / Observasi | Status |
|---|---|---|---|---|
| 1 | **G1 Zona Aman** (`y 0-160`, `y 1720-1920`, `x 920-1080` bawah) | `0` pelanggaran di watermark, opening caption, label topik, bubble, caption | `qc_audit.py` di seluruh 13 snapshot mencatat `0` pelanggaran (watermark `y=184`, caption `y=1454..1546`, topic pills aman `y >= 244`). | **LULUS** |
| 2 | **G2/G13 Konsistensi Model & Tanpa Animasi Mulut** | Referensi terkunci `assets_rig.js`, outline `#1A1A1A` 6–8 px, nol animasi mulut, 5 jari (`G15`) | 2 karakter (`kakek` `1.66m`, `aldi` `1.34m`) identik di seluruh `13` snapshot, mulut statis garis tertutup, seluruh lengan bertangan 5 jari. | **LULUS** |
| 3 | **G3/G14 Titik Rawan (2 Kursi Identik, Jarum Jam, Kertas Tak Tertutup Selotip, Kakek Tak Berlebihan)** | Dua kursi merah `#D93025` identik, jam `14:40` (S4) & `14:50→14:55` (S7) terbaca, selotip hanya di sudut kertas, Kakek tenang hangat (G14) | Diverifikasi visual pada `01`, `05_s4_peek_clock1440.png`, `06_s5_schedule_circle.png`, `09_s7_chat_clock1455.png`, `11_s8_kakek_street.png`, `12_s9_raise_tea.png`. | **LULUS** |
| 4 | **G4 Luminansi Wajah (`>= 35.0%`)** | Seluruh karakter terbaca `>= 35.0%` pada cahaya sore `3000K` | Rentang across 12 snapshot karakter: **`54.2%` (`10_s8_aldi_prepares`) s.d. `65.6%` (`03_s2_wave_bubble`)**. | **LULUS** |
| 5 | **G5 Framing (`W: 18-35%`, `M: 45-70%`) & Head Clipping** | Semua `[W]` & `[M]` masuk rasio + `0` kepala terpotong | `Head Clipping: LULUS`. Semua 12 snap karakter lulus: `[W]` `30.0%–34.0%` (`01, 02, 09, 11, 12, 13`), `[M]` `47.7%–53.2%` (`03, 04, 05, 07, 08, 10`). | **LULUS** |
| 6 | **G8 Caption Forced Alignment & Highlight** | `Montserrat ExtraBold`, 1 kata aktif (`-80 ms`), nol tanda baca, biru=`Aldi/Kakek`, oranye=`dua/lima/14.45` | `129 kata` ter-align pada `2.08 WPS` dari audio Nara, nol tanda baca, highlight biru `#2F6BFF` (`Aldi`, `Kakek`) & oranye `#FF8A1F` (`dua`, `lima`). | **LULUS** |
| 7 | **Spidol Kuning `14.45` (S5) & Durasi Tahan Teks `>= 4.0s`** | Kertas `"JADWAL PULANG ALDI / SENIN - JUMAT: 14.45"` tampil utuh `>= 4.0s` + spidol kuning melingkari `14.45` (`34.0–35.2s`) | Insert S5 tampil **`5.40s`** (`31.6–37.0s >= 4.0s`) dengan lingkaran spidol kuning penuh terlihat jelas di `06_s5_schedule_circle.png` (`t=35.10s`). | **LULUS** |
| 8 | **Durasi 78–82 dtk, Dolly-in 8% (S1) & Crane-up 6% + Hold 1,0s (S10)** | Total `78–82s`; S1 dolly-in `8%`; S10 crane-up `6%` & hold `>= 1.0s` | Durasi MP4 `ffprobe`: **`81.40s`** (`S1: 0-5.8`, `S2: 5.8-13.6`, `S3: 13.6-22.6`, `S4: 22.6-31.6`, `S5: 31.6-40.6`, `S6: 40.6-50.4`, `S7: 50.4-60.2`, `S8: 60.2-70.0`, `S9: 70.0-76.2`, `S10: 76.2-81.4` incl. `1.2s` final hold). | **LULUS** |
| 9 | **Musik Gitar Akustik + Piano `68 BPM F major` & SFX** | `68 BPM` `F major` tenang hangat + SFX kursi plastik, detak jam, spidol, gelas teh bersulang | Diproduksi di `build_audio.py` (`make_bgm_guitar_piano_fmaj` + ducking `-14.9 dB` + `sfx_bus.wav`). | **LULUS** |
| 10 | **Loudness Final MP4 (`ffmpeg loudnorm`)** | `-14.0 LUFS` (`+/-0.5`), True Peak `<= -1.0 dBTP`, tanpa clipping | Pengukuran langsung pada `kursi-plastik-di-depan-rumah.mp4`: **`input_i = -14.38 LUFS`**, **`input_tp = -1.20 dBTP`**, `input_lra = 5.50 LU` (`0` clipping). | **LULUS** |

---

## 3. Log Perbaikan Shot Sebelum Render Final (2 Siklus Minor < 3 Batas Maks)

1. **S1 & S2 (`01`, `03`)**: Posisi masuk Aldi di jalan digeser agar wajah, topi merah, dan ransel oranye `#F28C28` terbaca utuh di dalam frame sejak `S1` (`t=1.0s`) dan saat melambai cepat di `S2`.
2. **S4 (`05_s4_peek_clock1440.png`)**: Jam dinding analog dinaikkan ke `y=2.08` agar jarum `14:40` terpisah bersih di atas peci Kakek, dan kamera `[M]` ditarik ringan agar Aldi yang mengintip dari balik pagar besi hijau juga masuk penuh dalam frame.
3. **S5 `I` (`06_s5_schedule_circle.png`) & `M` (`07_s5_aldi_touched.png`)**: Skala zoom kertas jadwal disesuaikan ke `1.30` (`z=-0.86..-0.96`) agar teks `"JADWAL PULANG ALDI / SENIN - JUMAT: 14.45"` dan lingkaran kuning punya margin kiri-kanan luas; pada fase `M`, lengan kanan Aldi diberi foreshortening (`scale.y=0.56`, `rotation.z=-2.35`) sehingga tangan 5 jari menutup mulut tepat di bawah mata terbelalak.
4. **S8 `W` (`11_s8_kakek_street.png`) & S9 (`12_s9_raise_tea.png`)**: Kakek ditempatkan di tepi jalan (`x=1.38, z=-0.05`) di depan dinding pembatas rumah Aldi (`[W] = 34.0%`, bebas z-fighting) membawa kantong belanja dengan mata berkaca ringan; di S9 sudut lengan Kakek & Aldi dirapikan agar masing-masing mengangkat gelas tehnya tanpa saling menyilang.

---

## 4. Catatan Asumsi Paling Ketat

1. **Teks Jadwal Tidak Tertutup Selotip**: Selotip digambar tipis di dua sudut atas kertas jadwal sehingga seluruh huruf `"JADWAL PULANG ALDI / SENIN - JUMAT: 14.45"` 100% utuh dan terbaca.
2. **Nada Tenang & Kakek Tidak Menangis Berlebihan (G14)**: Di S8 saat Kakek berhenti melihat kursi disiapkan Aldi, ekspresi `menangis` dibatasi pada kilau mata lembut (`tears = 0.45`) sambil menyentuh dada dengan tenang, serta dialog S3 tetap hangat sehingga tidak muncul kesan keluarga yang menelantarkan secara negatif.
