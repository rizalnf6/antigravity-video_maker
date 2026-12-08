# Model Sheet Karakter & Properti Terkunci — "Ibu Sudah Makan, Nak"

Seluruh karakter, 6 ekspresi baku, dan 5 properti 3D di bawah ini dikunci pada modul bersama [assets_rig.js](file:///h:/printing_video/projects/ibu-sudah-makan-nak/assets_rig.js) yang diimpor langsung oleh [model_sheet.html](file:///h:/printing_video/projects/ibu-sudah-makan-nak/model_sheet.html) dan [index.html](file:///h:/printing_video/projects/ibu-sudah-makan-nak/index.html) sehingga 100% konsisten antar semua shot (G7).

- **Visual Reference Sheet:** [model_sheet_visual.png](file:///h:/printing_video/projects/ibu-sudah-makan-nak/model_sheet_visual.png)

## 1. Spesifikasi Karakter Baku
1. **DINO (24 tahun):**
   - Proporsi: tinggi sedang (`1,72 m` / `100%`), bahu sedikit bungkuk karena lelah.
   - Kepala & Rambut: kulit `#C68B59`, rambut hitam keriting pendek berponi (`#23262E` dengan sorot abu gelap agar bukan blok hitam solid), outline `#1A1A1A` (`6–8 px`).
   - Pakaian: hoodie mustard `#E8B730`, celana kargo krem `#D9C7A0`, ransel hitam `#2B2B2B` (dengan aksen abu), lanyard ID kantor di leher (**hanya di L1 Kamar Kontrakan**).
   - Sudut terkunci: tampak depan, 3/4, dan samping.
   - 6 Ekspresi terkunci (tanpa animasi mulut): `netral`, `senyum tipis`, `kaget`, `sedih`, `menangis`, `lega`.
2. **IBU (55 tahun):**
   - Proporsi: tinggi `80%` Dino (`1,38 m`), tubuh kecil dan bulat, pipi sedikit cekung.
   - Kepala & Hijab: kulit `#C98F5C`, hijab instan abu muda `#BFC5CC`, outline `#1A1A1A` (`6–8 px`).
   - Pakaian: daster batik motif parang biru `#3F6FA8` dan putih `#F2F2F2`, celemek polos krem `#F5ECD7`, sandal jepit hijau `#22A055`.
   - Sudut terkunci: tampak depan, 3/4, dan samping.
   - 6 Ekspresi terkunci (tanpa animasi mulut): `netral`, `senyum tipis`, `kaget`, `sedih`, `menangis`, `lega`.
3. **Karakter Tambahan:** Tidak ada (G7 & G14). Pada lapak ayam goreng di S4 hanya tampak tangan dan bungkus tanpa tokoh berkarakter.

## 2. Lembar Properti Baku 3D (Identik Antar Shot)
1. **HP Hitam Berbezel 3D (`makeBezeledPhone`):** Bezel hitam membulat (`#14171F`) + bingkai metalik + notch kamera + refleksi kaca diagonal halus. Semua teks layar menempel sebagai tekstur 3D (G11).
2. **Toples Kaca Bening Bertutup Merah (`makeGlassJarWithEnvelopes`):** Tabung kaca bening + tutup merah `#DC2626` + 12 amplop cokelat polos bertulisan `JAN`–`DES` + kertas catatan tangan `"UANG DINO / JANGAN DIPAKAI / BUAT MODAL USAHA DINO / Rp12.000.000"`.
3. **Piring Seng Putih Bergaris Biru (`makeEnamelPlate`):** Piring seng putih `#F7F8FA` dengan garis biru `#1D4ED8` di tepi (mode `rice_salt`: nasi putih bundar + butiran garam + setetes kecap tanpa lauk; mode `chicken`: nasi putih + potongan ayam goreng).
4. **Kantong Plastik Putih Ayam Goreng (`makeChickenBag`):** Kantong plastik putih semi-transparan dengan dua gagang + kotak kertas cokelat di dalam + efek uap hangat.
5. **Tiket Bus Malam (`makeBusTicket3D`):** Kertas tiket 3D bertulisan `"TIKET BUS MALAM"`, `"24 DES 2026 - 21:00"`, `"KURSI 12B"`.
