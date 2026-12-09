# Laporan Quality Control (10/10) — "Uang Patungan Yang Nggak Sama" (MODUL CERITA 8)

## Status Akhir: **10/10 LULUS**

- **Video Final**: [uang-patungan-yang-nggak-sama.mp4](file:///e:/agentic_video/projects/uang-patungan-yang-nggak-sama/uang-patungan-yang-nggak-sama.mp4) (`1080x1920`, `30 fps`, `H.264 + AAC`, `81.19s`, `16.73 MB`)
- **Model Sheet**: [model_sheet.md](file:///e:/agentic_video/projects/uang-patungan-yang-nggak-sama/model_sheet.md) & [model_sheet_visual.png](file:///e:/agentic_video/projects/uang-patungan-yang-nggak-sama/model_sheet_visual.png)
- **Prompts Visual**: [prompts.md](file:///e:/agentic_video/projects/uang-patungan-yang-nggak-sama/prompts.md)
- **Caption Forced Alignment**: [captions_aligned.md](file:///e:/agentic_video/projects/uang-patungan-yang-nggak-sama/captions_aligned.md) (`154` kata, `2.01` kata/detik)

---

## Audit 10 Butir QC (ATURAN MASTER + MODUL CERITA 8)

| # | Butir Audit | Status | Bukti & Pengukuran |
|---:|---|---|---|
| 1 | **Zona aman (G1)** | **LULUS** | `qc_audit.py` di 16 snapshot: watermark `[815, 184..218, right=1016]`; pembuka `"Ilustrasi cerita, Desember 2026"` `[175..905, 288..373]` (`0.00–1.98s`), terpisah dari pill label (`y >= 244, bottom <= 444`); bubble clamped ketat di `y 446..1385`; caption di `y 1454..1546`. Tidak ada elemen di `y 0–160` maupun `y 1660–1920`. |
| 2 | **Teks in-world (G2)** | **LULUS** | Seluruh properti teks tampil utuh `>= 35%` lebar frame dengan tahan minimal cukup: HP daftar patungan (`S1a`, `0.00–2.15s`), Buku Resep `"BOLU PANDAN IBU / 5 TELUR, 200 GR GULA / JANGAN PELIT TELUR!"` (`S4a`, `21.84–26.28s`, `4.44s`), Struk `"TOTAL Rp186.000"` (`S5a`, `30.84–35.44s`, `4.60s`), Tabel `"PATUNGAN KEMAMPUAN / TOTAL: Rp1.036.000"` (`S7b`, `51.94–57.54s`, `5.60s`), spanduk `"SELAMAT ULANG TAHUN, BU!"` (`S8–S10`) utuh di dinding atas tengah tanpa tertimpa bubble maupun label topik. |
| 3 | **Tumpang tindih & anatomi (G3, G15)** | **LULUS** | Tangan selalu 5 jari (`drawFiveFingerHand`), `ctx.stroke()` sebelum `ctx.clip()` mencegah bocor garis, jarak X/Z antar karakter berdekatan (`S2, S7, S8, S9, S10`) terpisah rapi tanpa menembus tubuh. Objek insert (`S1a, S4a, S5a, S7b`) ditempatkan di panggung insert bersih tanpa menutupi wajah. |
| 4 | **Kecerahan & partikel (G4, G16)** | **LULUS** | Luminansi rata-rata wajah fokus terukur di seluruh 11 snapshot berkarakter `>= 35%`: `39.8%` (`S1b`), `35.8%–66.6%` (`S2`), `63.4%` (`S3` malam `23:10`), `66.0%` (`S4b` dapur malam), `38.6%` (`S5b` dapur malam + rim biru 6500K), `64.6%` (`S6` dapur malam), `68.6%` (`S8`), `50.3%` (`S9`), `47.8%` (`S10`). |
| 5 | **Framing (G5)** | **LULUS** | Total `I` (`S1a` `2.15s` + `S4a` `5.48s` + `S5a` `4.60s` + `S7b` `5.60s` = `17.83s` / `22.0%` `<= 25%`), total `W+M` = `78.0% >= 75%`, maks `2` segmen `I` berurutan, head clipping `0` (`yTop >= 0`), semua framing `W` (`25.0–32.2%`) dan `M` (`45.2–54.0%`) masuk rentang baku. |
| 6 | **Gerak (G6)** | **LULUS** | Tiap shot memiliki `>= 2` gerak karakter (menunjuk HP, mengayak tepung, mengusap bahu, mencicipi adonan, menulis bagan, tepuk tangan, berpelukan), `>= 1` gerak sekunder (tirai ruang tamu, nyala lilin kue pandan, ayunan balon, efek spidol melingkari), kamera dolly/push-in/truck easing in-out, serta hold bersih `1.08 detik` di akhir `S10` (`80.11–81.19s`). |
| 7 | **Konsistensi & perilaku (G7, G14)** | **LULUS** | 4 karakter memakai model sheet terkunci (`assets_rig.js`): celemek bunga & noda tepung Tara hanya muncul saat di dapur (`S3–S6`), tas laptop Bagas di `S3/S5/S6`, Ibu hanya di `S9–S10`, kue gosong rapi non-menjijikkan (`S4`), total `Rp1.036.000` konsisten. Tidak ada karakter jahat atau kemarahan ekstrem; Bagas digambarkan tegas lalu sadar dan penuh empati. |
| 8 | **Caption, label, bubble (G8–G10)** | **LULUS** | 1 kata per chip `Montserrat ExtraBold` `92px` outline `8px` (`-80ms` forced alignment), highlight biru (`Bagas, Ayu, Tara, Ibu`) & oranye tepat frasa (`seratus delapan puluh enam ribu` di `S5`), tanpa tanda baca. Pill label `42px` bold (`>= 2.0s` tiap label), bubble `46px` (`<= 7 kata`, `>= 2.0s`, tanpa nama pembicara). |
| 9 | **Perangkat & transisi (G11)** | **LULUS** | HP `S1` berbezel 3D hitam sudut membulat + refleksi halus (`makeContributionPhone3D`). Transisi bersih hard cut terstruktur sesuai modul. |
| 10 | **Audio, durasi, larangan (G12, G13, G17)** | **LULUS** | Narasi tunggal Nara (`1.0x`, `2.01 wps` dalam rentang `1.8–2.6`), durasi `81.19s` (`80–83s`), loudness akhir `-14.36 LUFS`, true peak `-1.19 dBTP`, BGM `76 BPM` piano+gitar `D minor` (`S1–S8`) ke `F major` (`S9–S10`) tanpa melodi/lirik lagu ulang tahun, ducked `~15 dB` saat narasi, SFX `pop` label + `ding` spidol, nol animasi mulut & nol merek nyata. |

---

## Catatan Asumsi & Iterasi Perbaikan Shot
- **Asumsi Penyesuaian Durasi (G17)**: Audio narasi ElevenLabs `1.0x` untuk `S1` (`6.40s`), `S7` (`11.28s`), dan `S9` (`8.16s`) sedikit lebih panjang dari durasi dasar sketsa; selisih diseimbangkan secara ketat pada `S2` (`7.45s`), `S3` (`7.80s`), `S5` (`8.40s`), `S6` (`6.85s`), dan `S8` (`8.20s`) sehingga setiap shot menampung kalimat narasinya utuh tanpa pemotongan, menyisakan `1.08s` hold di `S10`, dan menjaga durasi total tepat `81.19 detik` (target `80–83s`).
- **Highlight Frasa Angka (G8)**: Kata `"Tiga"` berdiri sendiri di `"Tiga saudara"` (`S1`) dibiarkan putih netral agar hanya frasa tertera (`lima puluh ribu`, `tiga ratus ribu`, `seratus delapan puluh enam ribu`) yang diberi blok oranye `#FF8A1F`.
- **Iterasi Perbaikan Snapshot (2 siklus < batas maks 3)**:
  1. `S1a, S4a, S5a`: Meja dapur `L2` sempat menutupi insert buku resep (`06_s4_resep_i`), kue gosong (`07_s4_gosong_i`), dan struk (`09_s5_struk_i`) -> diperbaiki dengan panggung insert bersih (`L2.visible = false; insertStage.visible = true`) serta memperbesar skala HP `S1a`.
  2. `S2b, S4b, S6, S7b, S8, S9b, S10`: Jarak kamera `M` didekatkan agar ketinggian karakter memenuhi `45–54%` (`LULUS G5`), spanduk `"SELAMAT ULANG TAHUN, BU!"` dinaikkan ke `y=2.46m` dan posisi kamera `S6`/`S9b` disesuaikan agar spanduk dan bubble tidak bertabrakan, serta pusat elips kuning pada `"KUE"` (`S7b`) & `"Rp186.000"` (`S5a`) dihitung via `ctx.measureText()`.
