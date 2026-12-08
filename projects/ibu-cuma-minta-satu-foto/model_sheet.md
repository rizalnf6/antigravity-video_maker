# Model & Property Sheet Terkunci — "Ibu Cuma Minta Satu Foto" (MODUL 7)

Semua shot wajib merujuk ke aset kanonik yang dikunci pada [assets_rig.js](file:///e:/agentic_video/projects/ibu-cuma-minta-satu-foto/assets_rig.js) dan tervisualisasi di [model_sheet_visual.png](file:///e:/agentic_video/projects/ibu-cuma-minta-satu-foto/model_sheet_visual.png).

## 1. Spesifikasi Gaya Baku
- **Ruang 3D**: `L1 Ruang Tamu` dihias balon pastel, spanduk `"HUT NENEK KE-70"`, sofa panjang, karpet, meja kue tart, tripod hitam + HP berbezel (`3500K` cerah, semua wajah terang G4) dan `L2 Toko Cetak Foto` (`4000K`, counter kaca, mesin cetak berlampu hijau, hanya tangan kasir tanpa karakter).
- **Karakter 2D Kartun**: Outline `#1A1A1A` `6–8 px`, warna flat kontras.
- **Tanpa Animasi Mulut (G13) & Tangan 5 Jari (G15)**: Seluruh 5 karakter memakai mulut garis tertutup statis (lipstik merah Ibu berupa garis tertutup statis `#DC2626`).

## 2. Daftar 5 Karakter Baku

| Karakter | Tinggi & Proporsi | Palet & Kostum Baku | Dominan | Ekspresi Terkunci |
|---|---|---|---|---|
| **IBU (Bu Tuti, 45)** | `1.56 m` | Kulit `#C98F5C`, kebaya brokat teal `#2AA198` + kain batik, sanggul kecil, lipstik merah statis | Teal | Netral, Senyum, Kaget, Khawatir, Air Mata Tawa (`menangis`), Lega |
| **AYAH (Pak Eko, 48)** | `1.68 m`, perut buncit | Kulit `#B9794B`, kemeja batik cokelat `#8B5E3C` lengan panjang, peci hitam, kumis tebal | Cokelat Batik | Netral, Senyum, Melotot (`kaget`), Merem (`merem` Foto 1), Lega |
| **KAKAK (Dewi, 20)** | `1.60 m` | Kulit `#C99062`, blus pink pastel `#F4A6C0`, rambut hitam panjang tergerai, jins `#3B5B8C` | Pink Pastel | Netral, Senyum, Kaget, Rambut Miring (`messyHair` Foto 3), Lega |
| **BUNGSU (Rafa, 7)** | `1.16 m` | Kulit `#C99062`, jambul, kemeja biru `#2F6BFF` kecil dengan dasi kupu-kupu merah `#D93025` | Biru Cerah | Netral, Senyum, Kaget, Pipi Krim Kue, Tertawa Beneran (`lega`) |
| **NENEK (Nenek Yati, 70)** | `1.50 m` | Kulit `#C99062`, kebaya putih `#F8FAFC`, kerudung krem `#F5E6C8`, kacamata bulat, tongkat | Putih-Krem | Netral, Senyum, Melotot (`kaget` Foto 3), Lega |

## 3. Lembar Properti & Teks In-World Terkunci
1. **HP Berbezel (`makePhotoPhone3D`)**: hitung mundur `"10"` dan `"3, 2, 1"`, plus Foto 1 (Ayah merem), Foto 2 (Rafa di pojok kiri), Foto 3 (semua berantakan tertawa) + animasi spidol kuning melingkari wajah yang tertawa (`43.0–44.5s`).
2. **Tripod Hitam Kecil (`makeTripod3D`)**: menopang HP, miring di S4 sambil ditahan oleh 5 titik kontak karakter tanpa jatuh/terluka (`0%` overlap wajah!).
3. **Kue Tart Ulang Tahun**, **Lembaran Foto Cetak**, dan **Bingkai Besar + Plakat `"FOTO KELUARGA 2026 (YANG KETIGA)"`**.
