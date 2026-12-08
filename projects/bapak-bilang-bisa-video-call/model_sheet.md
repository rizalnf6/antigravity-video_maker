# Model Sheet & Lembar Properti Terkunci — "Bapak Bilang Bisa Video Call"

Semua shot (`S1..S10`) wajib mengimpor rig kanonis dan properti dari [assets_rig.js](file:///e:/agentic_video/projects/bapak-bilang-bisa-video-call/assets_rig.js) sesuai [model_sheet_visual.png](file:///e:/agentic_video/projects/bapak-bilang-bisa-video-call/model_sheet_visual.png).

## 1. Spesifikasi Visual Baku (G7 & G15)
- **Gaya:** Ruang 3D pencahayaan dan bayangan nyata (`L1 RUANG TAMU KAMPUNG` 3000K hangat; `L2 KAMAR KONTRAKAN RANI` malam 3000K hangat + aksen lampu kota 6500K biru), diisi karakter 2D kartun outline `#1A1A1A` tebal `6-8 px` warna flat.
- **Mulut:** Tanpa animasi mulut (ekspresi murni lewat mata, alis, kelopak, air mata geli/haru, bahu, dan gestur lengan).
- **Tangan (G15):** Selalu 5 jari konsisten (`drawFiveFingerHand`), termasuk saat mengangkat gelas, memegang HP, menyandarkan jari, atau memberi jempol.

## 2. Daftar Karakter Baku
1. **BAPAK (Pak Anwar, 58):**
   - Proporsi & warna: tinggi sedang (`1.66`), kurus, bahu agak turun (`slump`) lalu tegak saat rapi (`upright`), kulit `#B9794B`, dominan putih-cokelat.
   - Atribut tetap: kacamata bulat tipis, peci hitam, kemeja koko putih kusam (`#E5E1D5`), sarung kotak cokelat `#8B5E3C`, sandal jepit biru tua-putih.
   - 6 Ekspresi terkunci: `netral`, `senyum_tipis`, `kaget` (canggung), `sedih`, `menangis`, `lega` (girang).
2. **RANI (26):**
   - Proporsi & warna: tinggi `1.62`, rambut hitam sebahu dengan jepit putih di sisi kanan-atas rambut, kulit `#C99062`, kardigan lavender `#9B8FD6`, kaus dalam putih, celana santai gelap, dominan lavender.
   - Properti melekat: mug putih (`S8`).
   - 6 Ekspresi terkunci: `netral`, `senyum_tipis` (geli), `kaget`, `sedih` (rindu), `menangis` (air mata haru / tertawa geli), `lega`.

## 3. Lokasi & Pencahayaan
- **L1 RUANG TAMU KAMPUNG:** Dinding mint pudar `#B8D4C0`, kursi rotan, meja kayu bertaplak renda putih, plafon papan kayu (`#8C6239`) dengan 1 lampu pijar menyala & kipas plafon berputar pelan, jam dinding terbaca, foto Rani berbingkai di dinding. Cahaya 3000K hangat.
- **L2 KAMAR KONTRAKAN RANI (malam):** Kasur, rak buku kecil, lampu meja 3000K lembut (memastikan wajah Rani `>= 35%` luminansi), jendela menampilkan lampu kota biru 6500K di luar.

## 4. Lembar Properti & Teks In-World Terkunci (G2)
- **HP Bapak casing biru tua & HP Rani casing putih** (keduanya berbezel tebal gelap `#0F172A` + notch):
  - Layar S1: plafon papan kayu + lampu pijar L1 + separuh dahi/peci Bapak (cocok 1:1 dengan L1).
  - Layar S2: separuh kacamata bulat + hidung Bapak + tepi plafon.
  - Layar S4: ubin lantai karena sudut kaleng biskuit terlalu rendah.
  - Layar S6 & S10: `"VIDEO CALL"` / `"BAPAK"` / `"00:01"` (S6) & `"VIDEO CALL"` / `"BAPAK"` (S10).
  - Layar S7 & S8: Bapak duduk tegak rapi berpeci + berkoko, 2 gelas teh mengepul, jempol terangkat.
- **Teko enamel putih bergaris biru**, **dua gelas kaca bening**, **kaleng biskuit bundar merah**, **tumpukan koran**, **mug putih**.
- **Kertas catatan tulisan tangan:** `"CARA VIDEO CALL"` / `"1. TEKAN GAMBAR KAMERA"` / `"2. HP DITEGAKKAN"` / `"3. JARI JANGAN DI LENSA"` (utuh >= 35% lebar frame, digarisbawahi spidol kuning di `S4`, ditempel dekat foto Rani di `S9`).
