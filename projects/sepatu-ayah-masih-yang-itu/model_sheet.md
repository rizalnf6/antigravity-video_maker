# Model Sheet Karakter & Properti Terkunci — "Sepatu Ayah Masih yang Itu"

Seluruh desain karakter (3 sudut: depan, 3/4, samping + 6 ekspresi baku), kostum per lokasi, dan 7 properti 3D dikunci pada modul bersama [assets_rig.js](file:///e:/agentic_video/projects/sepatu-ayah-masih-yang-itu/assets_rig.js) yang diimpor langsung oleh [model_sheet.html](file:///e:/agentic_video/projects/sepatu-ayah-masih-yang-itu/model_sheet.html) dan [index.html](file:///e:/agentic_video/projects/sepatu-ayah-masih-yang-itu/index.html) demi konsistensi penuh (G7).

- **Referensi Visual:** [model_sheet_visual.png](file:///e:/agentic_video/projects/sepatu-ayah-masih-yang-itu/model_sheet_visual.png)

## 1. Spesifikasi Karakter Baku
1. **AYAH (Pak Harjo, 50 tahun):**
   - Proporsi: tinggi `1,68 m` (`100%`), kurus, sedikit bungkuk.
   - Kepala & Wajah: kulit `#B9794B`, rambut cepak beruban di pelipis (`#2D3139` + `#9CA3AF`), kumis tipis (statis), outline `#1A1A1A` (`6–8 px`), tanpa animasi mulut, tangan 5 jari (G15).
   - Kostum Baku (semua lokasi): jaket parasut abu pudar `#8E959C` (polos tanpa logo merek) dengan tambalan kotak biru `#2563EB` di siku kiri, kaus dalam putih kekuningan `#F3EED9`, celana bahan hitam `#23272F`, handuk kecil kuning di leher, helm bogo hijau lumut `#5E6B4A`.
   - Varian Sepatu & Hujan:
     - Sepatu lama (S1–S8): hitam, ujung dilapisi lakban perak, sol sedikit menganga.
     - Jas hujan transparan sobek di bahu kiri: hanya di S7–S8.
     - Sepatu baru (S9–S11): hitam mengilap tanpa lakban.
2. **BIMA (17 tahun):**
   - Proporsi: tinggi `105%` Ayah (`1,76 m`), tegap.
   - Kepala & Wajah: kulit `#C99062`, rambut hitam jambul pendek (`#23262E`), outline `#1A1A1A` (`6–8 px`), tangan 5 jari (G15).
   - Kostum per Lokasi:
     - Sekolah (S1, S3, S10, S11): kemeja putih lengan pendek, celana abu-abu, ikat pinggang hitam, ransel biru tua `#1F3C88`, sepatu putih sekolah.
     - Rumah/Malam (S4–S9): kaus biru muda `#8EC5FF`, celana training abu, tanpa ransel. Jaket abu berkerudung dibawa/dipakai di S7–S8.
3. **RAFI (17 tahun, hanya S3 dan S10):**
   - Proporsi: kurus tinggi (`1,78 m`), rambut keriting hitam, kaus basket merah `#D93025` di bawah kemeja seragam putih tak dikancing, celana abu-abu, ransel merah, tangan 5 jari (G15).
4. **Karakter Tambahan:** Tidak ada (G7).

## 2. Lembar Properti Baku 3D (HP Tidak Diperlukan)
1. **Motor bebek tua krem `#D9C7A0` (`makeOldMotorbike`):** bercak karat, jok sobek dilapis plastik, tanpa logo atau plat terbaca.
2. **Buku catatan (`makeNotebook3D`):** buku tulis kotak-kotak sampul biru kusam, tulisan tangan pensil tebal (`TARGET HARI INI: Rp100.000` / `SISIH SEKOLAH BIMA: Rp20.000` / `SEPATU AYAH: NANTI DULU`).
3. **Kotak sepatu (`makeShoeBox3D`):** kardus cokelat, tali rafia merah, tulisan spidol hitam (`UNTUK AYAH` / `DARI TABUNGAN JAJAN BIMA`).
4. **Sepatu lama & baru (`makeShoeProp3D`):** lama (lakban perak berlapis, sol menganga, benang mencuat) vs baru (hitam mengilap tanpa lakban).
5. **Bungkus nasi (`makeRiceWrap3D`):** kertas cokelat berminyak, isi nasi putih dan sedikit lauk.
6. **Papan jadwal pos ojek (`makeScheduleBoard3D`):** papan tripleks cokelat, tulisan cat putih tangan (`NARIK` / `04.30 - 22.00` / `SETIAP HARI`).
7. **Payung hitam polos (`makePlainBlackUmbrella`).**
