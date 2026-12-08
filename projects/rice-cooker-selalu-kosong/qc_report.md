# Laporan QC Produksi — "Rice Cooker Selalu Kosong"

**Tanggal:** 2026-12-08  
**Kreator (`[USERNAME_KREATOR]`):** `rizalfarhannn`  
**Font Caption (`[FONT_CAPTION]`):** `Montserrat ExtraBold` (cadangan: `Poppins ExtraBold`, `Arial Black`)  
**Suara Narator (`[SUARA_NARATOR]`):** ElevenLabs `Nara - Clear, Professional` (`kpuGiOkiaFKT5KG9iFbD`, model `eleven_v4`, `language_code = "id"`, kecepatan alami `1.0x`)

---

## Ringkasan Deliverable (5 Output Wajib)

1. **Model Sheet & Lembar Properti (Terkunci):**
   - [model_sheet.md](file:///e:/agentic_video/projects/rice-cooker-selalu-kosong/model_sheet.md)
   - [model_sheet_visual.png](file:///e:/agentic_video/projects/rice-cooker-selalu-kosong/model_sheet_visual.png)
   - Implementasi rig kanonis: [assets_rig.js](file:///e:/agentic_video/projects/rice-cooker-selalu-kosong/assets_rig.js)
2. **10 Prompt Visual Shot:**
   - [prompts.md](file:///e:/agentic_video/projects/rice-cooker-selalu-kosong/prompts.md)
3. **Daftar Caption Forced Alignment (121 Kata):**
   - [captions_aligned.md](file:///e:/agentic_video/projects/rice-cooker-selalu-kosong/captions_aligned.md)
   - Timeline JSON: [timeline_data.json](file:///e:/agentic_video/projects/rice-cooker-selalu-kosong/timeline_data.json)
4. **Video Final MP4:**
   - [rice-cooker-selalu-kosong.mp4](file:///e:/agentic_video/projects/rice-cooker-selalu-kosong/rice-cooker-selalu-kosong.mp4) (`1080x1920`, `30 fps`, `2.370 frame`, `79,00 detik`, `19.557.257 byte`)
5. **Laporan QC (Dokumen Ini):**
   - [qc_report.md](file:///e:/agentic_video/projects/rice-cooker-selalu-kosong/qc_report.md)
   - Skrip audit & snapshot: [qc_audit.py](file:///e:/agentic_video/projects/rice-cooker-selalu-kosong/qc_audit.py), [snaps/qc_probes.json](file:///e:/agentic_video/projects/rice-cooker-selalu-kosong/snaps/qc_probes.json)

---

## Tabel QC 10 Poin

| # | Kriteria QC (Aturan Master & Modul) | Status | Bukti Timestamp & Angka Terukur |
|---|---|---|---|
| 1 | **Spesifikasi Teknis Video** (`1080x1920`, `30 fps`, durasi modul `78-82 dtk`, maks `83 dtk`) | **LULUS** | `ffprobe`: `h264 (High)`, `1080x1920`, `r_frame_rate = 30/1`, `nb_frames = 2370`, `duration = 79.000000s` (`00:01:19.00`). |
| 2 | **G1 Zona Safe & Watermark** (margin `y 0-160` & `y 1660-1920` kosong; margin X `64 px`; Zona Atas A `y 240-440` tidak tumpang; Zona Caption `y 1440-1560`; watermark `rizalfarhannn` `y 180-220`, `right 64px`, `70%`; bubble di luar zona A & caption) | **LULUS** | `qc_audit.py` + `qc_probes.json` pada 15 snapshot (`t = 0.90s .. 76.20s`): watermark `x=815..1016`, `y=184..218` (`right=1016`, margin `64px`, `opacity: 0.70`); opening cap `t=0.90s` (`y=288..373`); label topik (`y=244..317`) tampil terpisah setelah `2,0s`; caption (`y=1454..1546`); seluruh bubble di luar `y 240-440` dan `y 1440-1560`. |
| 3 | **G2 Teks In-World & Waktu Tahan Bukti** (menempel 3D, utuh tanpa terpotong tepi, `>= 35%` lebar frame, tahan `>= 2,0s + 0,4s / 3 kata`, ejaan literal modul) | **LULUS** | S3 sticky note `"4 GELAS BIAR TITO KEBAGIAN"` (`t = 12.0-17.5s`, snapshot `05_s3_sticky_4gelas.png` `t=16.95s`): utuh 100%, lebar `~55%` frame, highlight oval pada `"4 GELAS"`, tahan `5,5s` (`> 2,67s`). S7 tutup `"TITO"` (`t=50.5-53.5s`, `11_s7_lunchbox_tito.png` `t=52.10s`): utuh `> 75%` lebar, tahan `3,0s`. S8 sticky note `"KEBANYAKAN LAUK. HABISIN YA!"` (`t=57.0-66.0s`, `13_s8_sticky_lauk.png` `t=61.20s`): utuh `~60%` lebar, tahan `9,0s`. S10 sticky note `"TERIMA KASIH, KAK"` (`t=73.0-79.0s`, `15_s10_terima_kasih.png` `t=76.20s`): utuh `~40%` lebar, tahan `6,0s`. |
| 4 | **G3 Non-Occlusion & Properti Teks Utuh** (insert `<= 10%` wajah fokus; tidak ada tangan/lengan/tutup melintasi wajah; tangan 5 jari `G15`) | **LULUS** | Diperiksa visual di 15 snapshot `01..15`: `05_s3_sticky_4gelas.png` & `11_s7_lunchbox_tito.png` tampil sebagai shot insert sendiri; `13_s8_sticky_lauk.png` & `15_s10_terima_kasih.png` menempatkan sticky note di meja/rice cooker depan tanpa menutupi wajah Tito/Maya (`0%` oklusi); `10_s6`, `12_s7`, `14_s9` bebas oklusi lengan/tutup atas wajah ayah/ibu/tito/maya; `model_sheet_visual.png` memastikan tangan 5 jari. |
| 5 | **G4 Kecerahan Wajah Karakter Fokus** (luminansi rata-rata wajah minimal `35%`, termasuk adegan malam S5 `22:40`) | **LULUS** | `qc_audit.py` pada 12 snapshot berkarakter: min `47,7%` (`14_s9_family_laugh.png`, `t=69.00s`), maks `71,4%` (`09_s5_maya_noodles.png`, `t=34.50s` adegan malam 22:40), seluruhnya jauh di atas batas `>= 35,0%`. |
| 6 | **G5 Framing W/M/C/I & Head Clipping** (`W 18-35%`, `M 45-70%`, `W+M >= 75%` durasi, `C+I <= 25%`, maks 2 segmen `C/I` berurutan, kepala tidak terpotong) | **LULUS** | `qc_audit.py`: `Head Clipping: LULUS` pada semua 12 frame berkarakter; `W` = `29,5%` (S1 open), `30,9%` (S1 empty), `33,4%` (S4 W), `32,7%` (S9 W), `32,9%` (S10 W); `M` = `53,5% - 62,3%` (S2, S3 M, S4 M, S5, S6 M, S7 M, S8). Total durasi `I` = `5,5s` (S3) + `3,0s` (S7) = `8,5s` (`10,8% <= 25%`, `W+M = 89,2% >= 75%`, maks 1 segmen `I` berurutan). |
| 7 | **G6 Gerak, Sikap & Konsistensi Gaya 3D + 2D** (ruang 3D bercahaya/bayangan nyata + 2D outline `#1A1A1A` 6-8 px, tanpa animasi mulut, min. 2 gerak karakter + gerak sekunder lingkungan + kamera per shot) | **LULUS** | Diverifikasi di `assets_rig.js` + `index.html` + `snaps/01..15`: mulut tetap garis/ekspresi statis (ekspresi murni lewat mata, alis, kelopak, air mata di S10, dan lengan/bahu); tiap shot menggerakkan tirai jendela/uap/jarum jam sebagai gerak sekunder serta kamera easing in-out. |
| 8 | **G8 & Forced Alignment Caption** (forced alignment ElevenLabs timestamps, `-80 ms` lead time, tanpa tanda baca, highlight biru `Tito/Maya` `#2F6BFF` & oranye `empat/dua/sembilan/satu` `#FF8A1F`, kecepatan narasi `1.0x` alami) | **LULUS** | `build_audio.py` -> `captions_aligned.md`: `121 kata`, `2.01 WPS`, onset segmen `+0,14s <= 0,30s` di semua 10 shot, tidak ada time-stretch/percepatan audio narasi. |
| 9 | **Kontinuitas Jam Dinding & Titik Rawan Modul** (`21:07`, `21:10`, `05:00`, `17:30->20:45`, `22:40`, `07:15`, `17:00`, `21:05`, `21:20`, `07:00`; level nasi turun di S4; mi instan S5) | **LULUS** | Orientasi jam dinding diperbaiki (`makeWallClock3D` planar `CircleGeometry`) dan diverifikasi visual pada `01` (`21:07`), `05/06` (`05:00`), `07/08` (`19:50` -> `20:45`), `09` (`22:40`), `10` (`07:15`), `11/12` (`17:00`), `13` (`21:05`), `14` (`21:20`), `15` (`07:00`). S4 memperlihatkan `riceLevel` turun `0.95 -> 0.58 -> 0.28 -> 0.08` dan mangkuk mi panas mengepul di `09_s5_maya_noodles.png`. |
| 10 | **Mix Audio, Loudness & True Peak** (`-14,0 LUFS +/-0,5`, true peak `<= -1,0 dBTP`, tanpa clipping, ducking BGM `76 BPM C major` `>= 14 dB`, hard cut di akhir) | **LULUS** | Verifikasi langsung pada `rice-cooker-selalu-kosong.mp4` (`ffmpeg -af loudnorm`): `input_i = -14.26 LUFS` (masuk rentang `-14,5 .. -13,5`), `input_tp = -1.50 dBTP` (`<= -1,0 dBTP`), `input_lra = 5.50 LU`, audio `44100 Hz stereo aac`. |

---

## Catatan Pengulangan Shot (Maks. 3 Iterasi per Shot)

Selama QC visual dan audit probe, perbaikan terarah dilakukan pada shot terdampak sebelum render MP4 final:
1. **Iterasi 1 (`S4`, `S9`, `S10` + properti jam bersama di `assets_rig.js`, `S3`, `S5`, `S6`, `S7`):**
   - Audit probe awal melaporkan tinggi karakter `W` melampaui `35%` pada `S4 W` (`36,9%`), `S9 W` (`36,5%`), dan `S10 W` (`39,4%`). Kamera dimundurkan ke `z=6.15` (`S4`), `5.95->6.35` (`S9`), dan `6.65->6.15` (`S10`) -> menjadi `33,4%`, `32,7%`, `32,9%` (**LULUS**).
   - Inspeksi visual awal menemukan UV cap `CylinderGeometry` jam dinding terputar 90° (`12` di posisi angka 3); diganti ke `CircleGeometry` datar (+Z) sehingga semua jam akurat (`01..15`).
   - Inspeksi `05_s3_sticky_4gelas.png` awal menemukan tepi kanan `"4 GELAS BIAR TITO KEBAGIAN"` terpotong bingkai; posisi & skala sticky note + FOV disetel ulang agar tampil utuh (`>= 55%` lebar frame).
   - Penyesuaian pose lengan & posisi tutup rice cooker pada `S3 M`, `S5`, `S6`, `S7 M`, `S9`, serta perluasan oval highlight `S10` agar tidak memotong huruf `"T"`.
2. **Iterasi 2 (`S3`, `S6`, `S7 M`):**
   - Menyesuaikan pusat/radius oval kuning `S3` ke `(250, 230, 145, 48)` agar mengitari `"4 GELAS"` tanpa menyentuh baris `"TITO"`, merilekskan lengan Ayah/Ibu di `S6` agar tidak mendekati wajah Tito/Ibu, serta menaikkan sudut tos `S7 M` menjadi `+/-2.75 rad`.
3. **Iterasi 3 (`S7 M`):**
   - Menyetel sudut tos akhir `+/-2.88 rad` dan memajukan `tito.root.position.z` ke `-1.01` (`-1.05` pada Maya) untuk menghilangkan z-fighting tipis di persilangan lengan; terkonfirmasi bersih pada `12_s7_highfive.png` dan tidak melebihi batas 3 iterasi.

---

## Asumsi Produksi (Pilihan Terketat)

1. **Label Pembuka vs Label Topik (G1):** Teks pembuka `"Ilustrasi cerita, Desember 2026"` tampil ketat `0,0 - 2,0 dtk`, lalu hilang sebelum label topik merah S1 `"RICE COOKER KOSONG LAGI"` muncul pada `2,05 dtk` agar tidak pernah tampil bersamaan di Zona Atas A (`y 240-440`).
2. **Kompensasi Durasi Subtitel & Timing Shot:** Modul meminta durasi total `78-82 dtk`. Tanpa mempercepat atau memotong audio narasi alami Nara (`tempo = 1.0x`), seluruh 10 segmen narasi masuk utuh di jendela dasar masing-masing shot (`79,00 dtk` total, sesuai rentang `78-82 dtk`) dengan hold akhir `1,0 dtk` di `S10` (`78,0 - 79,0 dtk`).
3. **Orientasi Teks In-World (`S10`):** Spesifikasi `"TERIMA KASIH, KAK"` sebagai sticky note di rice cooker tetap diutamakan agar memenuhi syarat G2 (`>= 35%` lebar frame dan terbaca di layar 6 inci) dengan menempatkannya terpusat di depan meja/rice cooker (`0%` oklusi wajah Tito maupun Maya) disertai animasi lingkaran spidol kuning.
