# Prompts Visual 10 Shot — "Ibu Katanya Nggak Suka Ayam"

## Referensi Wajib & Desain Karakter Baku (Disalin Utuh ke Setiap Prompt)
- **Model & Property Sheet**: [model_sheet.md](file:///e:/agentic_video/projects/ibu-katanya-nggak-suka-ayam/model_sheet.md) | [model_sheet_visual.png](file:///e:/agentic_video/projects/ibu-katanya-nggak-suka-ayam/model_sheet_visual.png)
- **Gaya & Aturan Tetap**: Ruang 3D dengan pencahayaan & bayangan nyata, diisi 2 karakter 2D outline `#1A1A1A` 6-8 px warna flat, tanpa animasi mulut, ekspresi lewat mata/alis/gestur, tangan 5 jari (`G15`). Garis 180 derajat konstan S1–S10: **Dika & piring biru selalu di KIRI frame, Ibu & piring krem selalu di KANAN frame**.
- **Desain Karakter**:
  - **IBU (Bu Ningsih, 43)**: tinggi 1.56m, kulit `#B9794B`, sanggul rendah, daster hijau sage `#748B66`, celemek krem `#D8C3A5`, sandal cokelat.
  - **DIKA (13)**: tinggi 1.46m, kulit `#C99062`, rambut hitam cepak satu jambul, kaus biru pudar `#547CA6`, celana abu, tas merah bata `#A85442` (HANYA di S3).
- **Negative Prompt Baku (semua 10 shot)**:
  `siluet hitam penuh, mulut bergerak, karakter ekstra, kerumunan, logo merek, teks overlay ganda, teks terpotong, wajah tertutup objek, tangan cacat, jumlah jari salah, kostum berubah, wajah terlalu gelap, close-up memenuhi layar, tulisan tidak terbaca, objek menembus karakter`

---

### SHOT 1 | 00:00–00:08 | W | Hook
- **Karakter**: DIKA (kiri, tanpa tas, melirik dua piring penasaran) & IBU (kanan, cekatan hangat).
- **Lokasi & Cahaya**: L1 dapur rumah makan malam, lampu `2900K` hangat merata, wajah `>= 35%`.
- **Aksi & Framing (W)**: Dika menarik kursinya di kiri dan melirik dua piring; Ibu menggeser piring biru berisi satu paha ayam utuh ke depan Dika (kiri), lalu menyendok bayam ke piring kremnya (kanan). Uap nasi hangat naik tipis.
- **Kamera**: Dolly-in 8% easing in-out.
- **Teks Overlay**: Pembuka `"Ilustrasi cerita, Desember 2026"` (`0.00–1.98s`), label merah `#D93025` `"IBU SELALU PILIH SAYUR"` (`2.05–6.80s`).

### SHOT 2 | 00:08–00:16 | M | Kebiasaan
- **Karakter**: DIKA (kiri, mengangkat garpu/ayam menawarkan) & IBU (kanan, tersenyum hangat menggeleng).
- **Lokasi & Cahaya**: L1 dapur `2900K`.
- **Aksi & Framing (M)**: Dika mendorong piring birunya sedikit ke arah Ibu; Ibu menggeleng pelan dan mendorong kembali piring Dika dengan dua jari. Tirai jendela bergerak tipis.
- **Kamera**: Geser kanan (truck-right) 6% easing in-out.
- **Teks Overlay**: Balon Ibu `"IBU LAGI PENGIN BAYAM."` (`2.2s+` dalam S2).

### SHOT 3 | 00:16–00:24 | W | Pulang lebih awal
- **Karakter**: DIKA (kiri ambang pintu, bawa tas merah bata `#A85442` lalu menurunkannya ke lantai) & IBU (kanan meja, membelakangi/menghadap sedikit ke kanan agar garis 180 tetap terjaga).
- **Lokasi & Cahaya**: L1 dapur sore berikutnya, cahaya jendela hangat + fill lembut di wajah `>= 35%`.
- **Aksi & Framing (W)**: Dika membuka pintu di sisi kiri, menurunkan tas ke lantai dan berhenti; Ibu membelakangi pintu, menggeser piring ke tepi meja, lalu mengangkat tudung saji anyaman dari ayam goreng utuh. Uap naik dari panci bayam.
- **Kamera**: Dolly-in 6% easing in-out.
- **Teks Overlay**: Label biru `#1E4FD8` `"PULANG SEBELUM MAKAN"` (`0.8s+` dalam S3).

### SHOT 4 | 00:24–00:32 | M | Petunjuk
- **Karakter**: IBU (kanan meja, mencuil kulit renyah & mencicipi sambil tersenyum lepas tanpa animasi mulut) & DIKA (kiri tepi pintu tanpa tas terpakai, memegang gagang pintu memiringkan kepala tersenyum geli).
- **Lokasi & Cahaya**: L1 dapur sore hangat jendela + soft key wajah.
- **Aksi & Framing (M)**: Ibu mencuil potongan kecil kulit renyah dari paha atas ayam utuh (menyisakan bagian kulit tercuil permanen setelahnya!), mendekatkan cuilan ke mulut, lalu ekspresi tersenyum paling lepas + SFX **kriuk** (ruang di BGM!). Tirai bergerak tipis.
- **Kamera**: Dorong pelan (push-in) 6% easing in-out.

### SHOT 5 | 00:32–00:40 | M -> I | Untuk Dika
- **Karakter**: IBU (kanan meja, bagian `M` `00:32–00:36`).
- **Lokasi & Cahaya**: L1 dapur sore hangat.
- **Aksi & Framing**:
  - `00:32–00:36` (**M**): Ibu memindahkan sisa paha ayam (dengan cuilan kulit masih hilang!) ke piring biru kiri, menutupnya dengan tudung saji anyaman, lalu menaruh kartu putih di depan piring. Kamera geser kiri 5%.
  - `00:36–00:40` (**I — satu-satunya insert 4,0 dtk**): Hard cut ke insert kartu karton putih `"UNTUK DIKA"` (spidol hitam, tanpa teks lain, `>= 35%` lebar frame, tahan penuh 4,0 dtk), sudut kertas bergetar tipis kena angin kipas.

### SHOT 6 | 00:40–00:48 | M | Pertanyaan
- **Karakter**: DIKA (kiri, melangkah masuk tanpa tas, menunjuk piring biru & menatap Ibu) & IBU (kanan, memegang centong berhenti mengaduk panci bayam, menoleh sedikit tersipu mengangguk).
- **Lokasi & Cahaya**: L1 dapur sore hangat -> menjelang senja lembut.
- **Aksi & Framing (M)**: Dika masuk menunjuk piring bertudung di kiri; Ibu menoleh dari panci bayam dan mengangguk lembut agak malu. Uap panci naik menjauh dari wajah.
- **Kamera**: Dorong 5% easing in-out.
- **Teks Overlay**: Balon Dika `"IBU SUKA KULITNYA, YA?"` (`1.6s+` dalam S6).

### SHOT 7 | 00:48–00:56 | M | Keputusan
- **Karakter**: DIKA (kiri, mengangkat tudung saji, menahan ayam berkulit tercuil dengan garpu lalu membagi di sambungan sendi dengan sendok menjadi 2 bagian) & IBU (kanan, meraih piring kremnya lalu berhenti kaget).
- **Lokasi & Cahaya**: L1 dapur menjelang malam, lampu dapur menyala `3000K`.
- **Aksi & Framing (M)**: Paha ayam terbelah di sambungan sendi menjadi 2 potong (`split = true`). Uap bayam masih terlihat.
- **Kamera**: Turun (crane-down) 5% easing in-out.

### SHOT 8 | 00:56–01:04 | M | Berbagi
- **Karakter**: DIKA (kiri, memindahkan paha atas berkulit paling renyah ke piring krem Ibu, lalu menyendok bayam ke piring birunya) & IBU (kanan, menatap piring kremnya haru dan mendekatkannya sedikit).
- **Lokasi & Cahaya**: L1 dapur menjelang malam, lampu dapur menyala.
- **Aksi & Framing (M)**: Ayam pertama kalinya masuk ke piring Ibu! Kedua piring kini sama-sama berisi ayam + bayam. Tirai berayun.
- **Kamera**: Geser kiri (truck-left) 6% easing in-out.
- **Teks Overlay**: Balon Dika `"YANG KRIUK BUAT IBU."` (`1.4s+` dalam S8).

### SHOT 9 | 01:04–01:12 | M | Balasan Ibu
- **Karakter**: IBU (kanan, memutar piring krem, mencuil separuh kulit renyah dan menaruhnya ke piring biru Dika) & DIKA (kiri, terkejut lalu mengangkat alis tersenyum).
- **Lokasi & Cahaya**: L1 dapur menjelang malam, lampu dapur menyala.
- **Aksi & Framing (M)**: Ibu membalas dengan mencuil separuh kulit renyah ke piring Dika. Uap nasi menipis.
- **Kamera**: Dorong 4% easing in-out.
- **Teks Overlay**: Balon Ibu `"KAMU JUGA SUKA, KAN?"` (`2.2s+` dalam S9).

### SHOT 10 | 01:12–01:20 | W | Penutup (Match Cut S1)
- **Karakter**: DIKA (kiri) & IBU (kanan), posisi & garis 180° identik dengan S1.
- **Lokasi & Cahaya**: L1 dapur malam, lampu dapur menyala hangat.
- **Aksi & Framing (W)**: Match cut ke komposisi S1: kedua piring kini berisi ayam dan bayam. Dika menyuap bayam, Ibu mendekatkan potongan kulit ayam lalu reaksi senyum lepas + SFX **kriuk** dua kali bergantian (tanpa animasi mulut!), lalu saling pandang dan tertawa kecil (mata bulan sabit bahu bergoyang halus). Tirai bergoyang.
- **Kamera**: Mundur (dolly-out) 5%, lalu tahan frame akhir `1,0 detik` bersih. **TIDAK ADA label maupun CTA** pada shot penutup ini.
