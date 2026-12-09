# Laporan Quality Control (10/10) — "Ibu Selalu Bawa Buah Setelah Marah"

## Status Akhir: **10/10 LULUS**

- **Video Final**: [ibu-selalu-bawa-buah-setelah-marah.mp4](file:///e:/agentic_video/projects/ibu-selalu-bawa-buah-setelah-marah/ibu-selalu-bawa-buah-setelah-marah.mp4) (`1080x1920`, `30 fps`, `H.264 + AAC`, `81.88s`, `12.17 MB`)
- **Model Sheet**: [model_sheet.md](file:///e:/agentic_video/projects/ibu-selalu-bawa-buah-setelah-marah/model_sheet.md) & [model_sheet_visual.png](file:///e:/agentic_video/projects/ibu-selalu-bawa-buah-setelah-marah/model_sheet_visual.png)
- **Prompts Visual**: [prompts.md](file:///e:/agentic_video/projects/ibu-selalu-bawa-buah-setelah-marah/prompts.md)
- **Caption Forced Alignment**: [captions_aligned.md](file:///e:/agentic_video/projects/ibu-selalu-bawa-buah-setelah-marah/captions_aligned.md) (`171` kata, `2.16` kata/detik)

---

## Audit 10 Butir QC (ATURAN MASTER + MODUL CERITA)

| # | Butir Audit | Status | Bukti & Pengukuran |
|---:|---|---|---|
| 1 | **Zona aman (G1)** | **LULUS** | `qc_audit.py` di 14 snapshot: watermark `[815, 184..218, right=1016]`; pembuka `"Ilustrasi cerita, Desember 2026"` (`0.00–1.98s`), terpisah dari pill label `S2 M` (`TADI SORE`); bubble clamped ketat `y 446..1385`; caption `y 1454..1546`; **nol label saat balon S8** & **tanpa label penutup di S10**. |
| 2 | **Teks in-world (G2)** | **LULUS** | Sampul buku catatan hijau `"BUKU NAYA"` tampil utuh tanpa tali karet menutup huruf pada insert `S2b` (`11.49–15.49s`, tahan `4,00 detik`, `>= 35%` lebar frame); isi catatan tidak pernah ditampilkan ke penonton. |
| 3 | **Tumpang tindih & anatomi (G3, G15)** | **LULUS** | Tangan selalu 5 jari (`drawFiveFingerHand`), leher tersambung utuh (`assets_rig.js`), bukaan pintu kamar berongga (`jambL/jambR/lintel`) sehingga bangku lorong (`S1`) dan Ibu di lorong (`S8–S9`) terlihat utuh tanpa terhalang bidang dinding maupun daun pintu. |
| 4 | **Kecerahan (G4)** | **LULUS** | Luminansi wajah fokus di 13 snapshot berkarakter `>= 35%`: `72.4%` (`S1`), `75.5%` (`S2`), `40.8%` (`S3`), `73.3%` (`S4`), `67.3–67.5%` (`S5`), `63.4%` (`S6`), `67.9%` (`S7`), `69.4–69.5%` (`S8` di lorong), `66.5%` (`S9`), `71.2%` (`S10`). |
| 5 | **Framing (G5)** | **LULUS** | Satu insert `I` (`S2b` `4.00s` = `4.89% <= 25%`), total `W+M = 95.11% >= 75%`, nol segmen `I/C` berurutan, nol head clipping (`yTop >= 0`), semua `W` (`25.9–29.6%`) dan `M` (`49.4–61.3%`) masuk rentang baku. |
| 6 | **Gerak (G6)** | **LULUS** | Tiap shot memiliki `>= 2` gerak karakter (meremas lengan, melepas karet buku, menarik buku ke dada, mengetuk pintu dua kali identik, mengusap tepi piring, mencuci pisau, menggeser kursi kedua, makan dengan dua garpu) + gerak sekunder (tirai berayun, tetes air keran) + kamera easing in-out + hold akhir `1.05s` di `S10` (`80.83–81.88s`). |
| 7 | **Konsistensi & perilaku (G7, G14)** | **LULUS** | Hanya 2 karakter (`Naya`, `Ibu`), ketukan dua kali di `S1` & `S5` identik (`0.28s` interval), celemek krem Ibu dipakai konsisten saat dapur & lorong malam (`S5–S10`) dan dilepas pada adegan kamar sore (`S2–S3`), di `S8–S9` Ibu tetap di luar ambang pintu hingga Naya mengundang lewat gestur kursi di `S10`, apel berubah agak kecokelatan di `S10`, penutup tanpa pelukan. |
| 8 | **Caption & overlay (G8–G10)** | **LULUS** | `171` kata chip tunggal `Montserrat ExtraBold` `92 px` outline `8 px`, `-80 ms` forced alignment tanpa tanda baca, highlight biru (`Naya`, `Ibu`) & oranye (`dua`); label `42 px` bold `TADI SORE` (`>= 2,0s`); seluruh bubble `46 px` `<= 2 baris`, `<= 648 px`, `>= 1,8s`, tanpa nama pembicara. |
| 9 | **Transisi (G11)** | **LULUS** | Hard cut terstruktur & match cut posisi tangan ketukan pintu dari `S5` ke `S8`. |
| 10 | **Audio, durasi, larangan (G12, G13, G17)** | **LULUS** | Narasi tunggal Nara (`1.0x`, `2.16 wps`), durasi final **`81.88 detik`** (`78–82s`), BGM piano lembut `68 BPM` turun saat ketukan pintu (`S1/S5/S8`) dan menjaga kejelasan permintaan maaf & jeda `S8–S9`, loudness **`-14.30 LUFS`**, true peak **`-1.58 dBTP`**, nol animasi mulut. |

---

## Catatan Asumsi & Iterasi Perbaikan Shot
- **Asumsi Celemek Ibu di Adegan Malam (`S5–S10`)**: Mengacu pada instruksi dapur (`celemek krem saat di dapur`) serta detail `S5` (`Ujung celemek bergerak kena angin dari dapur`), Ibu mengenakan blus terakota tanpa celemek pada kilas balik kamar sore (`S2–S3`) dan memakai celemek krem konsisten sepanjang rangkaian adegan malam dapur–lorong (`S5–S10`).
- **Penyesuaian Waktu Shot (G17)**: Durasi tiap shot diselaraskan agar kalimat narasi `1.0x` utuh tanpa pemotongan (`S1=7.44s, S2=8.05s [4.05s M + 4.00s I], S3=7.84s, S4=8.48s, S5=8.24s, S6=8.00s, S7=7.60s, S8=8.67s, S9=8.32s, S10=9.24s [termasuk 1.05s hold akhir]`), total tepat **`81.88 detik`**.
- **Iterasi Perbaikan Snapshot (3 siklus <= batas maks 3)**:
  1. **Model Sheet (`assets_rig.js`)**: Menggeser tali karet penutup ke kanan (`x=0.114`) dan label sampul ke kiri agar teks `"BUKU NAYA"` utuh 100%, serta membalik orientasi alis `sedih` vs `tegas` agar ekspresi cemas/menyesal terbaca tepat.
  2. **Kusen Pintu Berongga (`S1, S8, S9`) & Meja Dapur (`S6`)**: Mengubah dinding & kusen `L1` menjadi bukaan pintu tiga-sisi berengsel kanan (`rotation.y > 0`) agar bangku lorong + piring apel di `S1` serta sosok Ibu di luar lorong pada `S8–S9` tampil jelas (`face_lum` naik dari `22.7%` ke **`69.4%`**), dan menurunkan ketinggian meja dapur `L3` ke `0.59m` agar tubuh Ibu terlihat proporsional.
  3. **Balon Dialog `S8b` (`11_s8_apology_2_m`)**: Menggunakan `font-weight: 800`, `white-space: nowrap`, dan pemecahan baris eksplisit agar `"Maaf sudah meremehkan / rasa takutmu."` pada ukuran `46 px` tampil tepat 2 baris dalam batas `<= 648 px`.
