# Model & Property Sheet Terkunci — "Jangan Kirim Video Itu" (MODUL 5)

Semua shot wajib merujuk ke aset kanonik yang dikunci pada [assets_rig.js](file:///e:/agentic_video/projects/jangan-kirim-video-itu/assets_rig.js) dan tervisualisasi di [model_sheet_visual.png](file:///e:/agentic_video/projects/jangan-kirim-video-itu/model_sheet_visual.png).

## 1. Spesifikasi Gaya Baku
- **Ruang 3D**: Pencahayaan & bayangan nyata (`L1 Ruang Tamu` sore `3500K` / hari berikutnya `3200K` dengan bayangan panjang; `L2 Kamar Salma` dinding pink pudar, seprai bintang, lampu meja `3000K`).
- **Karakter 2D Kartun**: Outline `#1A1A1A` `6–8 px`, warna flat kontras.
- **Tanpa Animasi Mulut (G13)**: Mulut statis garis tertutup di seluruh 10 shot; ekspresi hanya melalui mata, alis, air mata tipis (bila ada), serta gestur tangan 5 jari (`G15`) dan bahu/kepala.
- **Anti-Mocking Rule (G14)**: Ayah dan Ibu tidak boleh tampil mengejek di S3 maupun S9; tawa mereka di S3 hangat/geli melihat kepolosan rekaman.

## 2. Daftar 4 Karakter Baku

| Karakter | Tinggi & Proporsi | Palet & Kostum Baku | Dominan | 6 Ekspresi Terkunci |
|---|---|---|---|---|
| **RIO (19, kakak)** | `1.68 m` (100% referensi) | Kulit `#C68B59`, rambut hitam sebahu diikat, hoodie hijau army `#4F6B3A`, jins `#3B5B8C`, earphone putih melingkar di leher | Hijau Army | Netral, Senyum Hangat, Terkejut/Canggung, Sedih/Menyesal, Berkaca-kaca, Lega |
| **SALMA (14, adik)** | **`1.43 m` (`85%` tinggi Rio)** | Kulit `#C99062`, rambut kepang dua berpita merah `#D93025`, kemeja putih, rompi navy `#1F3C88`, rok abu `#64748B` | Navy-Putih | Netral (serius/gugup), Senyum Hangat, Terkejut, Sedih, Berkaca-kaca, Lega |
| **AYAH (Pak Teguh, 48)** | `1.68 m`, perut sedikit buncit | Kulit `#B9794B`, kumis, kaus polo cokelat tua `#6B4423`, celana gelap | Cokelat Tua | Netral, Senyum Hangat, Terkejut, Sedih/Menyesal, Berkaca-kaca, Lega |
| **IBU (Bu Wulan, 45)** | `1.56 m` | Kulit `#C98F5C`, rambut hitam digelung, daster tosca `#2AA198` | Tosca | Netral, Senyum Hangat, Terkejut, Sedih/Menyesal, Berkaca-kaca, Lega |

## 3. Lembar Properti & Teks In-World Terkunci
1. **Kertas Pidato**: bertuliskan `"PIDATO: MASA DEPAN KITA"` (`makeSpeechPaper3D()`).
2. **HP Berbezel (`makePhoneBezel3D()`)**:
   - Mode `record`: tampilan rekaman kamera (`REC`).
   - Mode `group_laugh`: header `"GRUP KELUARGA"`, pesan Ibu `"HAHAHA LUCU BANGET"`, pesan Ayah `"WKWKWK TERUSKAN KE NENEK"`.
   - Mode `delete_confirm`: layar `"HAPUS VIDEO?"` dengan tombol `"HAPUS"`.
   - Mode `deleted_notice`: layar bersih `"VIDEO TERHAPUS"`.
   - Mode `group_apology`: header `"GRUP KELUARGA"`, pesan Rio `"VIDEO ITU SUDAH KAKAK HAPUS. TOLONG JANGAN DITERUSKAN. MAAF."`, animasi spidol kuning menggarisbawahi `"TOLONG JANGAN DITERUSKAN"`, balasan Ibu `"MAAF YA, SALMA"` dan Ayah `"BAPAK JUGA MINTA MAAF"`.
   - Mode `facedown`: HP telungkup di meja kopi S8–S10 (punggung casing & kamera terlihat; layar tidak terlihat).
