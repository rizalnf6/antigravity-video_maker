# Laporan QC Produksi — "Kamar Yang Katanya Kosong"

**Tanggal:** 2026-12-08  
**Kreator (`[USERNAME_KREATOR]`):** `rizalfarhannn`  
**Font Caption (`[FONT_CAPTION]`):** `Montserrat ExtraBold` (cadangan: `Poppins ExtraBold`, `Arial Black`)  
**Suara Narator (`[SUARA_NARATOR]`):** ElevenLabs `Nara - Clear, Professional` (`kpuGiOkiaFKT5KG9iFbD`, model `eleven_v4`, `language_code = "id"`, kecepatan alami `1.0x`)

---

## Ringkasan Deliverable (5 Output Wajib)

1. **Model Sheet & Lembar Properti (Terkunci):**
   - [model_sheet.md](file:///e:/agentic_video/projects/kamar-yang-katanya-kosong/model_sheet.md)
   - [model_sheet_visual.png](file:///e:/agentic_video/projects/kamar-yang-katanya-kosong/model_sheet_visual.png)
   - Rig & properti kanonis 3D: [assets_rig.js](file:///e:/agentic_video/projects/kamar-yang-katanya-kosong/assets_rig.js)
2. **10 Prompt Visual Shot:**
   - [prompts.md](file:///e:/agentic_video/projects/kamar-yang-katanya-kosong/prompts.md)
3. **Daftar Caption Forced Alignment (136 Kata):**
   - [captions_aligned.md](file:///e:/agentic_video/projects/kamar-yang-katanya-kosong/captions_aligned.md)
   - Timeline JSON: [timeline_data.json](file:///e:/agentic_video/projects/kamar-yang-katanya-kosong/timeline_data.json)
4. **Video Final MP4:**
   - [kamar-yang-katanya-kosong.mp4](file:///e:/agentic_video/projects/kamar-yang-katanya-kosong/kamar-yang-katanya-kosong.mp4) (`1080x1920`, `30 fps`, `2.415 frame`, `80,50 detik`, `14.220.135 byte`)
5. **Laporan QC (Dokumen Ini):**
   - [qc_report.md](file:///e:/agentic_video/projects/kamar-yang-katanya-kosong/qc_report.md)
   - Skrip audit & snapshot: [qc_audit.py](file:///e:/agentic_video/projects/kamar-yang-katanya-kosong/qc_audit.py), [snaps/qc_probes.json](file:///e:/agentic_video/projects/kamar-yang-katanya-kosong/snaps/qc_probes.json)

---

## Tabel QC 10 Poin

| # | Kriteria QC (Aturan Master & Modul 3) | Status | Bukti Timestamp & Angka Terukur |
|---|---|---|---|
| 1 | **Spesifikasi Teknis Video** (`1080x1920`, `30 fps`, durasi modul `78-82 dtk`) | **LULUS** | `ffprobe`: `h264 (High)`, `1080x1920`, `r_frame_rate = 30/1`, `nb_frames = 2415`, `duration = 80.500000s` (`00:01:20.50`). |
| 2 | **G1 Zona Safe & Watermark** (margin `y 0-160` & `y 1660-1920` kosong; margin X `64 px`; Zona Atas A `y 240-440` tidak tumpang; Zona Caption `y 1440-1560`; watermark `rizalfarhannn` `y 180-220`, `right 64px`, `70%`; bubble di luar zona A & caption) | **LULUS** | `qc_audit.py` + `qc_probes.json` pada 14 snapshot (`t = 1.00s .. 78.20s`): watermark `x=815..1016`, `y=184..218` (`right=1016`, `opacity: 0.70`); opening cap `t=1.00s` (`y=288..373`); topic pills tampil terpisah setelah `2,05s`; caption (`y=1454..1546`); seluruh bubble di luar `y 240-440` dan `y 1440-1560`. |
| 3 | **G2 Teks In-World & Waktu Tahan Bukti** (teks 3D utuh `>= 35%` lebar frame, tahan `>= 2,0s + 0,4s / 3 kata`, tidak terlipat kain) | **LULUS** | S4 Insert (`26.2–31.2s` = `5,0s >= 2,67s`, `06_s4_box_dibuang.png`): kardus `"BARANG NISA - JANGAN DIBUANG"` utuh `> 85%` lebar frame + oval kuning melingkari `"JANGAN DIBUANG"` + piala/kelinci/buku harian. S5 Insert (`35.1–40.5s` = `5,4s >= 2,67s`, `08_s5_tag_nisa.png`): kertas datar tak tertekuk `"UNTUK NISA - TAHUN BARU"` utuh `> 85%` lebar frame + oval kuning di `"NISA"`. S7 (`48.5–58.5s`, `10_s7_drawer_w.png` & `11_s7_laci_nisa_m.png`): `"LACI NISA"` utuh & jelas di atas zona caption. |
| 4 | **G3 Non-Occlusion & Manekin Tanpa Wajah (G14/G15)** (insert `<= 10%` wajah fokus; manekin tanpa wajah tidak menutupi wajah; Ibu tidak tampil jahat; tangan 5 jari) | **LULUS** | Diperiksa visual di `01..14`: `04_s3_mannequin_conflict.png` menempatkan manekin putih tanpa wajah rendah di antara Nisa & Ibu (`0%` oklusi wajah); `03_s2_ibu_fabric.png` & `09_s6_hold_hands.png` memakai alis canggung/haru lembut pada Ibu (`G14`); `model_sheet_visual.png` memastikan tangan 5 jari. |
| 5 | **G4 Kecerahan Wajah Karakter Fokus** (luminansi wajah `>= 35%`, termasuk malam L1 teras S4 & malam lampu kecil S8) | **LULUS** | `qc_audit.py` pada 12 snapshot berkarakter: min `48,4%` (`10_s7_drawer_w.png`, `t=51.70s`), S4 malam `56,3%`, S8 lampu kecil hangat `53,0%`, maks `70,7%` (`03_s2_ibu_fabric.png`), seluruhnya `>= 35,0%`. |
| 6 | **G5 Framing W/M/C/I & Head Clipping** (`W 18-35%`, `M 45-70%`, `W+M >= 75%`, `C+I <= 25%`, maks 2 segmen `C/I` berurutan, kepala utuh) | **LULUS** | `qc_audit.py`: `Head Clipping: LULUS` pada semua 12 frame berkarakter; `W` = `27,0% – 32,2%` (`S1, S3 W, S5 W, S7 W, S8, S9, S10`); `M` = `49,0% – 51,7%` (`S2, S4 M, S6, S7 M`). Total `I` (`5,0s` S4 + `5,4s` S5 = `10,4s` = `12,9% <= 25%`, `W+M = 87,1% >= 75%`, maks 1 segmen `I` berurutan). |
| 7 | **G6 Gerak, L2 Poster Mark & Konsistensi Gaya 3D + 2D** (persegi pucat bekas poster jelas di S1; outline `#1A1A1A` 6-8 px; tanpa animasi mulut) | **LULUS** | `01_s1_hook_door.png` & `02_s1_poster_mark.png` memperlihatkan persegi pucat bekas poster `#DCE8F5` jelas di dinding biru pastel `#BBD1E8`; tidak ada animasi mulut; kasur lipat tergelar hangat di `12_s8_sleep_warm.png`. |
| 8 | **G8 & Forced Alignment Caption** (`ElevenLabs` timestamps, `-80 ms` lead time, tanpa tanda baca, highlight biru `Nisa/Ibu` `#2F6BFF` & oranye `dua/satu` `#FF8A1F`, kecepatan narasi `1.0x`) | **LULUS** | `build_audio.py` -> `captions_aligned.md`: `136 kata`, `2.04 WPS`, tanpa pemotongan/percepatan suara Nara. |
| 9 | **Kontinuitas BGM Transisi A minor -> C major (`72 BPM`, piano + biola tipis) & Hold S10** | **LULUS** | `build_audio.py` (`make_bgm_piano_violin_am_to_cmaj`): `72 BPM` A minor pada `S1..S6` beralih harmonis ke C major tepat pada `S7` (`t = 48.50s`) hingga hard cut di `80.50s`, ducking `~14,9 dB >= 14 dB`; hold tenang `1,0s` di akhir S10. |
| 10 | **Mix Audio, Loudness & True Peak** (`-14,0 LUFS +/-0,5`, true peak `<= -1,0 dBTP`, tanpa clipping) | **LULUS** | Verifikasi langsung pada `kamar-yang-katanya-kosong.mp4` (`ffmpeg -af loudnorm`): `input_i = -14.38 LUFS` (masuk `-14,5 .. -13,5`), `input_tp = -1.22 dBTP` (`<= -1,0 dBTP`), `input_lra = 3.60 LU`, audio `48000 Hz stereo aac`. |

---

## Catatan Pengulangan Shot (Maks. 3 Iterasi per Shot)

1. **Iterasi 1 (`S2`, `S4 M/I`, `S5 I`, `S6`, `S7`, `S8`, `S9`, `S10` + `resetFrameState`):**
   - Audit & inspeksi visual awal mendeteksi `resetFrameState()` belum mengembalikan `cabinet.group.position` ke sudut belakang, sehingga lemari menutupi kasur di `S8` (menyebabkan `face_lum` awal `32,7%`) dan meja jahit di `S9`; posisi & skala lemari/karakter direset penuh per frame -> `S8 face_lum` naik menjadi `53,0%` (`LULUS`).
   - Memundurkan posisi Ibu ke belakang meja jahit di `S2`, `S6`, dan `S9` agar tubuh Ibu tampil utuh di atas meja; menurunkan Nisa ke sofa depan di `S4 M` dan menaikkan Ibu di jendela L1; memperlebar oval spidol di `S4 I` (`"JANGAN DIBUANG"`) dan `S5 I` (`"NISA"`).
2. **Iterasi 2 (`S7`):**
   - Menaikkan lemari sedikit pada `S7 M` (`y=0.34`) dan menggeser Ibu (`x=1.22`) pada `S7 W` agar label `"LACI NISA"` tampil bersih sepenuhnya di atas zona caption (`y 1440-1560`) dan Ibu tampil utuh di kanan; terkonfirmasi bersih pada `10_s7_drawer_w.png` dan `11_s7_laci_nisa_m.png`.

---

## Asumsi Produksi (Pilihan Terketat)

1. **Penyesuaian Durasi Shot (`78–82 dtk`):** Dengan kecepatan narasi alami `1.0x` suara Nara, basis shot disesuaikan maksimal `±0,9 dtk` per shot (`S1=5,6s`, `S2=7,6s`, `S3=8,8s`, `S4=9,2s`, `S5=9,3s`, `S8=9,5s`, `S10=5,5s`) sehingga durasi total menjadi `80,50 dtk` (tepat di tengah rentang `78–82 dtk`) dengan hold tenang `1,5 dtk` (`>= 1,0 dtk`) di akhir `S10`.
2. **Pemisahan Zona Atas A (G1):** `"Ilustrasi cerita, Desember 2026"` tampil ketat `0,00–1,98 dtk` dan padam sebelum label topik merah S1 `"KAMARNYA JADI RUANG JAHIT"` muncul pada `2,05 dtk`.
3. **Pemisahan Insert & Bubble di S5:** Bubble `"IBU JAHIT BUAT NISA?"` tampil di fase `S5 W` (`31,8–35,0 dtk`), sebelum beralih ke shot Insert `"UNTUK NISA - TAHUN BARU"` (`35,1–40,5 dtk`) agar teks bukti pada manekin bebas dari overlay apa pun (`G2`).
