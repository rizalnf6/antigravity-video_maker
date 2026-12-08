# Laporan QC Produksi — "Bapak Bilang Bisa Video Call"

**Tanggal:** 2026-12-08  
**Kreator (`[USERNAME_KREATOR]`):** `rizalfarhannn`  
**Font Caption (`[FONT_CAPTION]`):** `Montserrat ExtraBold` (cadangan: `Poppins ExtraBold`, `Arial Black`)  
**Suara Narator (`[SUARA_NARATOR]`):** ElevenLabs `Nara - Clear, Professional` (`kpuGiOkiaFKT5KG9iFbD`, model `eleven_v4`, `language_code = "id"`, kecepatan alami `1.0x`)

---

## Ringkasan Deliverable (5 Output Wajib)

1. **Model Sheet & Lembar Properti (Terkunci):**
   - [model_sheet.md](file:///e:/agentic_video/projects/bapak-bilang-bisa-video-call/model_sheet.md)
   - [model_sheet_visual.png](file:///e:/agentic_video/projects/bapak-bilang-bisa-video-call/model_sheet_visual.png)
   - Rig & properti kanonis 3D: [assets_rig.js](file:///e:/agentic_video/projects/bapak-bilang-bisa-video-call/assets_rig.js)
2. **10 Prompt Visual Shot:**
   - [prompts.md](file:///e:/agentic_video/projects/bapak-bilang-bisa-video-call/prompts.md)
3. **Daftar Caption Forced Alignment (126 Kata):**
   - [captions_aligned.md](file:///e:/agentic_video/projects/bapak-bilang-bisa-video-call/captions_aligned.md)
   - Timeline JSON: [timeline_data.json](file:///e:/agentic_video/projects/bapak-bilang-bisa-video-call/timeline_data.json)
4. **Video Final MP4:**
   - [bapak-bilang-bisa-video-call.mp4](file:///e:/agentic_video/projects/bapak-bilang-bisa-video-call/bapak-bilang-bisa-video-call.mp4) (`1080x1920`, `30 fps`, `2.349 frame`, `78,31 detik`, `13.073.724 byte`)
5. **Laporan QC (Dokumen Ini):**
   - [qc_report.md](file:///e:/agentic_video/projects/bapak-bilang-bisa-video-call/qc_report.md)
   - Skrip audit & snapshot: [qc_audit.py](file:///e:/agentic_video/projects/bapak-bilang-bisa-video-call/qc_audit.py), [snaps/qc_probes.json](file:///e:/agentic_video/projects/bapak-bilang-bisa-video-call/snaps/qc_probes.json)

---

## Tabel QC 10 Poin

| # | Kriteria QC (Aturan Master & Modul 2) | Status | Bukti Timestamp & Angka Terukur |
|---|---|---|---|
| 1 | **Spesifikasi Teknis Video** (`1080x1920`, `30 fps`, durasi modul `76-80 dtk`) | **LULUS** | `ffprobe`: `h264 (High)`, `1080x1920`, `r_frame_rate = 30/1`, `nb_frames = 2349`, `duration = 78.310000s` (`00:01:18.31`). |
| 2 | **G1 Zona Safe & Watermark** (margin `y 0-160` & `y 1660-1920` kosong; margin X `64 px`; Zona Atas A `y 240-440` tidak tumpang; Zona Caption `y 1440-1560`; watermark `rizalfarhannn` `y 180-220`, `right 64px`, `70%`; bubble di luar zona A & caption) | **LULUS** | `qc_audit.py` + `qc_probes.json` pada 15 snapshot (`t = 1.00s .. 75.81s`): watermark `x=815..1016`, `y=184..218` (`right=1016`, `opacity: 0.70`); opening cap `t=1.00s` (`y=288..373`); topic pills tampil terpisah setelah `2,05s`; caption (`y=1454..1546`); seluruh bubble berada di luar `y 240-440` dan `y 1440-1560`. |
| 3 | **G2 Teks In-World & Waktu Tahan Bukti** (`CARA VIDEO CALL` utuh `>= 35%` lebar frame, tahan `>= 2,0s + 0,4s / 3 kata`; semua HP berbezel menampilkan teks/feed sesuai L1) | **LULUS** | `07_s4_insert_cara.png` (`t=27.26s`, jendela Insert `24.51–28.81s` = `4,30 dtk >= 4,0 dtk`): kertas tulisan tangan `"CARA VIDEO CALL / 1. TEKAN GAMBAR KAMERA / 2. HP DITEGAKKAN / 3. JARI JANGAN DI LENSA"` utuh 100%, lebar `> 85%` frame, digarisbawahi spidol kuning di baris 2 (`25.96–27.21s`). Layar HP berbezel `10_s6_call_0001.png` (`"VIDEO CALL / BAPAK / 00:01"`) & `15_s10_cta_call.png` (`"VIDEO CALL / BAPAK"`) tampil utuh dan jelas. |
| 4 | **G3 Non-Occlusion & Properti Teks Utuh** (insert `<= 10%` wajah fokus; tangan 5 jari `G15`; spidol & tangan/mug tidak menutupi mata/teks bukti) | **LULUS** | Diverifikasi visual pada `01..15`: `07_s4_insert_cara.png` berdiri sebagai shot Insert terpisah dengan badan spidol mengarah ke bawah-kanan agar 4 baris teks terbaca utuh; `11_s7_bapak_whole_m.png` gestur tangan haru tidak melintasi mata Rani; `13_s8_drink_together.png` mug putih dipegang tepat di telapak 5 jari Rani; `model_sheet_visual.png` memastikan tangan 5 jari di kedua karakter. |
| 5 | **G4 Kecerahan Wajah Karakter Fokus** (luminansi wajah `>= 35%`, termasuk adegan malam kontrakan L2 `S1, S2, S6, S7, S8, S10`) | **LULUS** | `qc_audit.py` pada 14 snapshot berkarakter: min `56,5%` (`14_s9_coda_note_wall.png`, `t=69.11s`), L2 malam `59,2% – 60,6%` (`S1 59,5%`, `S2 59,9%`, `S6 59,3%`, `S7 60,6%/59,2%`, `S8 60,5%`, `S10 59,4%`), semuanya jauh di atas batas `>= 35,0%`. |
| 6 | **G5 Framing W/M/C/I & Head Clipping** (`W 18-35%`, `M 45-70%`, `W+M >= 75%`, `C+I <= 25%`, maks 2 segmen `C/I` berurutan, wajah Bapak tidak memenuhi layar) | **LULUS** | `qc_audit.py`: `Head Clipping: LULUS` pada semua 14 snapshot berkarakter; `W` = `29,1%` (`S1`), `30,2%` (`S1` bubble), `32,1%` (`S4 W`), `30,2%` (`S6`), `31,1%` (`S7 W`), `30,9%` (`S9`), `30,8%` (`S10`); `M` = `48,3%` (`S2`), `56,2%` (`S3`), `53,7%` (`S4 M`), `54,5%` (`S5`), `49,5%` (`S7 M`), `49,9%` (`S8`). Durasi `I` tunggal di `S4` = `4,30s` (`5,5% <= 25%`, `W+M = 94,5% >= 75%`). |
| 7 | **G6 Gerak & Konsistensi Gaya 3D + 2D** (L1 mint `#B8D4C0` 3000K + L2 malam 3000K/6500K, outline `#1A1A1A` 6-8 px, tanpa animasi mulut) | **LULUS** | Diverifikasi di `assets_rig.js`, `index.html`, dan `01..15`: ekspresi murni dari mata, alis, air mata haru/geli, bahu, serta kipas plafon L1 yang berputar pelan dan uap teh S5. |
| 8 | **G8 & Forced Alignment Caption** (`ElevenLabs` timestamps, `-80 ms` lead time, tanpa tanda baca, highlight biru `Rani/Bapak` `#2F6BFF` & oranye `tiga/dua/tujuh` `#FF8A1F`, kecepatan narasi `1.0x`) | **LULUS** | `build_audio.py` -> `captions_aligned.md`: `126 kata`, `1.96 WPS`, tidak ada pemotongan/percepatan suara Nara. |
| 9 | **Kontinuitas Titik Rawan Modul** (isi layar `S1-S2` cocok dengan plafon kayu + lampu pijar L1; wajah Bapak tidak memenuhi layar; uap teh tidak menutupi bubble; semua HP berbezel) | **LULUS** | `01_s1_hook_l2.png` & `02_s1_ceiling_bubble.png` menampilkan plafon kayu `#8C6239` + lampu pijar hangat + separuh dahi Bapak dalam HP berbezel putih; `03_s2_rani_laugh.png` menampilkan hidung + separuh kacamata Bapak + tepi plafon; `09_s5_tea_peek.png` & `11/13` bebas uap di bubble. |
| 10 | **Mix Audio, Loudness & True Peak** (`-14,0 LUFS +/-0,5`, true peak `<= -1,0 dBTP`, tanpa clipping, BGM `gitar akustik + marimba 84 BPM G major` ducking `>= 14 dB`, hard cut di akhir) | **LULUS** | Verifikasi langsung pada `bapak-bilang-bisa-video-call.mp4` (`ffmpeg -af loudnorm`): `input_i = -14.34 LUFS` (masuk `-14,5 .. -13,5`), `input_tp = -1.19 dBTP` (`<= -1,0 dBTP`), `input_lra = 4.10 LU`, audio `48000 Hz stereo aac`. |

---

## Catatan Pengulangan Shot (Maks. 3 Iterasi per Shot)

1. **Iterasi 1 (`S1`, `S2`, `S4 I`, `S4 M`, `S5`, `S6`, `S7`, `S8`, `S9`, `S10`):**
   - Menurunkan posisi duduk Rani ke tepi depan kasur L2 (`y=0.06, z=-0.46`) dan memundurkan kamera L2 secara proporsional agar kaki tampak natural menyentuh lantai kamar sambil mempertahankan persentase framing `W` (`29-31%`) dan `M` (`48-50%`).
   - Memperbaiki layar `S2` agar sisi kanan HP berbezel putih tetap utuh tanpa terpotong tepi layar.
   - Mengarahkan spidol kuning pada Insert `S4` ke bawah-kanan dan menggeser ikon kamera agar seluruh 4 baris tulisan tangan `"CARA VIDEO CALL"` terbaca bersih; mengganti layar pra-telepon `S4 M`/`S5` ke mode `'s5_setup_preview'` dan `S8` ke `'s8_bapak_drink'`.
   - Memberi jarak rapi di dinding `L1` antara jam dinding, kertas catatan, dan foto Rani (`S9`).
2. **Iterasi 2 (`S7`, `S8`):**
   - Menyesuaikan sudut lengan Rani di `S7` (`armR.rotation.z = -1.88`) agar tidak melintasi mata di `11_s7_bapak_whole_m.png`.
   - Mengikat koordinat `whiteMug` langsung ke ujung telapak 5 jari tangan kanan Rani di `S8` (`13_s8_drink_together.png`) sehingga mug diangkat natural bersama-sama saat `renders` video final dijalankan. Seluruh shot lulus di bawah batas maksimal 3 iterasi.

---

## Asumsi Produksi (Pilihan Terketat)

1. **Redistribusi Durasi Shot dalam Rentang Modul (`76–80 dtk`):** Karena audio narasi alami Nara (`1.0x`) pada `S1` (`5,36 dtk`) dan `S10` (`5,12 dtk`) melampaui basis `5,0 dtk` bila dipaksa, alokasi shot disesuaikan maksimal `±1,0 dtk` per shot (`S1=5,7s`, `S6=7,0s`, `S8=9,0s`, `S10=6,0s`, dst.) sehingga total video menjadi tepat `78,31 dtk` (masuk di rentang `76–80 dtk`) tanpa mempercepat vokal maupun menghilangkan hold `1,0 dtk` di `S10`.
2. **Label Pembuka vs Label Topik (G1):** `"Ilustrasi cerita, Desember 2026"` tampil `0,00–1,98 dtk` lalu memudar habis sebelum label topik merah `"YANG TAMPAK CUMA PLAFON"` muncul pada `2,05 dtk` di Zona Atas A (`y 240–440`).
3. **Kesesuaian Layar S1–S2:** Isi layar HP Rani pada `S1` dan `S2` memakai tekstur yang sinkron langsung dengan warna papan plafon (`#8C6239`) dan lampu pijar L1 tanpa membuat close-up wajah Bapak memenuhi layar (`G5`).
