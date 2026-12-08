# 11 Prompt Visual per Shot — "Sepatu Ayah Masih yang Itu"

Seluruh prompt mengacu pada Model Sheet terkunci ([model_sheet_visual.png](file:///e:/agentic_video/projects/sepatu-ayah-masih-yang-itu/model_sheet_visual.png) & [assets_rig.js](file:///e:/agentic_video/projects/sepatu-ayah-masih-yang-itu/assets_rig.js)), memakai gaya ruang 3D (gaya Blender/Unity) dengan pencahayaan & bayangan nyata + karakter 2D kartun outline tebal (`#1A1A1A`, `6–8 px`) berwarna flat tanpa animasi mulut (ekspresi hanya lewat mata, alis, air mata, dan gestur tubuh; tangan selalu 5 jari), serta menyalin **DESAIN KARAKTER** dan **NEGATIVE PROMPT** secara utuh di setiap shot.

---

### SHOT 1 (0:00–5.0s | hook | W)
**Desain Karakter Baku:**
- AYAH (Pak Harjo, 50 tahun): tinggi, kurus, sedikit bungkuk. Kulit #B9794B. Rambut cepak beruban di pelipis, kumis tipis. Jaket parasut abu pudar #8E959C dengan tambalan kotak biru di siku kiri, kaus dalam putih kekuningan, celana bahan hitam, handuk kecil kuning di leher, helm bogo hijau lumut #5E6B4A. Sepatu lama: hitam, ujung dilapisi lakban perak, sol sedikit menganga. Warna dominan abu-hijau lumut. Ekspresi dasar: tenang, tersenyum lelah.
- BIMA (17 tahun): tinggi sekitar 105% tinggi Ayah, tegap. Kulit #C99062. Rambut hitam jambul pendek. Warna dominan biru-putih. Ekspresi dasar: gelisah, cepat berubah.
- Kostum L2 Sekolah: Bima mengenakan kemeja putih lengan pendek, celana abu-abu, ikat pinggang hitam, ransel biru tua #1F3C88, sepatu putih sekolah. Ayah mengenakan kostum baku + helm bogo hijau lumut + sepatu lama berlakban perak.
- Tidak ada karakter lain (tanpa kerumunan atau siluet orang di latar).
**Lokasi & Pencahayaan:** L2 jalan depan gerbang sekolah (50 meter dari gerbang): cahaya pagi 4500K hangat, bayangan lembut, gerbang besi hijau dan papan nama `"SMA NUSA BAKTI"` tampil utuh di sepertiga kanan (luminansi wajah >= 45%).
**Aksi & Gerak Sekunder:** Motor bebek tua krem `#D9C7A0` (bercak karat, jok sobek dilapis plastik, tanpa logo/plat) berhenti di tepi jalan (sepertiga kiri). Bima turun dari jok membawa ransel biru tua, menoleh kiri-kanan gelisah, mengibaskan tangan menyuruh Ayah menjauh. Ayah tersenyum tipis, mengangguk, menahan motor dengan kaki bersepatu lakban perak, lalu tangan membetulkan helm bogo. Gerak sekunder: daun kering jatuh melayang, debu jalan tertiup pelan.
**Kamera & Transisi:** Slow dolly-in 8% sambil crane-down 4% (easing in-out) → dissolve 0,4 detik ke Shot 2.
**Teks In-World & Packaging:** Papan `"SMA NUSA BAKTI"` utuh di atas gerbang. Caption pembuka `"Ilustrasi cerita, Desember 2026"` pada 0,0–2,0 detik (zona atas A), lalu label merah `"TURUN JAUH DARI GERBANG"` mulai 2,0 detik (tidak bersamaan).
**Negative Prompt:** siluet hitam penuh, mulut bergerak, karakter ekstra, kerumunan, logo merek, teks overlay ganda, teks terpotong, wajah tertutup objek, tangan cacat, jumlah jari salah, kostum berubah, wajah terlalu gelap, close-up memenuhi layar, tulisan tidak terbaca, objek menembus karakter, hujan menutupi wajah.

---

### SHOT 2 (5.0–13.0s | turn flashback | W → I → M)
**Desain Karakter Baku:**
- AYAH (Pak Harjo, 50 tahun): tinggi, kurus, sedikit bungkuk. Kulit #B9794B. Rambut cepak beruban di pelipis, kumis tipis. Jaket parasut abu pudar #8E959C dengan tambalan kotak biru di siku kiri, kaus dalam putih kekuningan, celana bahan hitam, handuk kecil kuning di leher, helm bogo hijau lumut #5E6B4A. Sepatu lama: hitam, ujung dilapisi lakban perak, sol sedikit menganga. Warna dominan abu-hijau lumut. Ekspresi dasar: tenang, tersenyum lelah.
- Tidak ada karakter lain.
**Lokasi & Pencahayaan:** L1 Pos Ojek Pangkalan subuh (04.30): tenda terpal biru, bangku kayu panjang, papan jadwal di dinding, lampu neon pos hangat + cahaya subuh biru gelap 5500K, rim light lembut agar wajah Ayah tetap >= 40% luminansi.
**Aksi & Gerak Sekunder:** 5,0–7,5s (W): pos ojek di sepertiga kanan, Ayah menyalakan motor bebek tua krem `#D9C7A0` di sepertiga kiri sambil menggoyang setang dan mengencangkan pijakan kaki; neon pos berkedip halus. 7,5–10,5s (I): papan jadwal tripleks cokelat di dinding dengan teks cat putih tangan `"NARIK"` / `"04.30 - 22.00"` / `"SETIAP HARI"` utuh (>= 35% lebar frame, tahan 3,0 detik), spidol kuning 3D melingkari `"04.30 - 22.00"` pada 8,2–9,4 detik lalu lingkaran bertahan. 10,5–13,0s (M): Ayah duduk di bangku kayu, membuka bungkus nasi kertas cokelat berminyak, menyuap dua kali, melirik jam, bangkit, dan mengencangkan tali helm bogo. Gerak sekunder: uap knalpot naik tipis & nyamuk berputar di sekitar lampu neon.
**Kamera & Transisi:** Truck-right 6% (easing in-out) pada W → hard cut ke I → hard cut ke M → hard cut ke Shot 3.
**Teks In-World & Packaging:** Papan tripleks `"NARIK"` / `"04.30 - 22.00"` / `"SETIAP HARI"`. Label biru `"OJEK PANGKALAN"` pada 5,5 detik dan label biru `"TUJUH HARI SEMINGGU"` pada 9,0 detik (maksimal 2 label bersamaan di zona atas A).
**Negative Prompt:** siluet hitam penuh, mulut bergerak, karakter ekstra, kerumunan, logo merek, teks overlay ganda, teks terpotong, wajah tertutup objek, tangan cacat, jumlah jari salah, kostum berubah, wajah terlalu gelap, close-up memenuhi layar, tulisan tidak terbaca, objek menembus karakter, hujan menutupi wajah.

---

### SHOT 3 (13.0–22.0s | proof 1 | W → M → M)
**Desain Karakter Baku:**
- AYAH (Pak Harjo, 50 tahun): tinggi, kurus, sedikit bungkuk. Kulit #B9794B. Rambut cepak beruban di pelipis, kumis tipis. Jaket parasut abu pudar #8E959C dengan tambalan kotak biru di siku kiri, kaus dalam putih kekuningan, celana bahan hitam, handuk kecil kuning di leher, helm bogo hijau lumut #5E6B4A (dipegang di tangan/lengan). Sepatu lama: hitam, ujung dilapisi lakban perak, sol sedikit menganga. Warna dominan abu-hijau lumut. Ekspresi dasar: tenang, tersenyum lelah.
- BIMA (17 tahun): tinggi sekitar 105% tinggi Ayah, tegap. Kulit #C99062. Rambut hitam jambul pendek. Kostum L2 Sekolah: kemeja putih lengan pendek, celana abu-abu, ikat pinggang hitam, ransel biru tua #1F3C88, sepatu putih sekolah. Warna dominan biru-putih. Ekspresi dasar: gelisah, cepat berubah.
- RAFI (17 tahun, hanya S3 dan S10): kurus tinggi, rambut keriting hitam, kaus basket merah #D93025 di bawah kemeja seragam yang tidak dikancing, celana abu-abu, ransel merah. Warna dominan merah.
- Tidak ada karakter lain.
**Lokasi & Pencahayaan:** L2 lorong sekolah siang: jendela kaca, papan pengumuman, bangku panjang, cahaya 4500K terang merata, bayangan lembut (luminansi wajah >= 50%).
**Aksi & Gerak Sekunder:** 13,0–16,0s (W): Ayah berjalan masuk lorong membawa helm bogo, handuk kuning di leher, sepatu berlakban perak terlihat jelas; Bima dan Rafi berdiri di depan pintu kelas. 16,0–19,0s (M): Ayah mengelap telapak tangan ke celana bahan hitam lalu mengulurkan tangan 5 jari ke Rafi; Rafi menatap sepatu lakban Ayah sambil menahan tawa. 19,0–22,0s (M two-shot): Bima menunduk sedih, meremas tali ransel biru tuanya; Ayah tetap tersenyum tenang dan menepuk bahu Bima lembut. Gerak sekunder: kertas di papan pengumuman bergoyang tertiup angin, bayangan kisi jendela bergeser halus.
**Kamera & Transisi:** Tracking sejajar 8% (easing in-out) pada W → hard cut ke M → hard cut ke M two-shot → hard cut ke Shot 4.
**Teks In-World & Packaging:** Bubble Rafi (tanpa nama pembicara): `"BAPAKMU TUKANG OJEK YA?"` (16,2–18,8s). Label merah `"BIMA MALU"` pada 14,0 detik dan label merah `"DITERTAWAKAN TEMAN"` pada 17,0 detik.
**Negative Prompt:** siluet hitam penuh, mulut bergerak, karakter ekstra, kerumunan, logo merek, teks overlay ganda, teks terpotong, wajah tertutup objek, tangan cacat, jumlah jari salah, kostum berubah, wajah terlalu gelap, close-up memenuhi layar, tulisan tidak terbaca, objek menembus karakter, hujan menutupi wajah.

---

### SHOT 4 (22.0–31.0s | turn | W → M → M)
**Desain Karakter Baku:**
- AYAH (Pak Harjo, 50 tahun): tinggi, kurus, sedikit bungkuk. Kulit #B9794B. Rambut cepak beruban di pelipis, kumis tipis. Jaket parasut abu pudar #8E959C dengan tambalan kotak biru di siku kiri, kaus dalam putih kekuningan, celana bahan hitam, handuk kecil kuning di leher (helm diletakkan di samping sofa). Sepatu lama: hitam, ujung dilapisi lakban perak, sol sedikit menganga. Warna dominan abu-hijau lumut. Ekspresi: tenang, tersenyum lelah (tidak pernah marah/mengeluh).
- BIMA (17 tahun): tinggi sekitar 105% tinggi Ayah, tegap. Kulit #C99062. Rambut hitam jambul pendek. Kostum L3 Rumah/Malam: kaus biru muda #8EC5FF, celana training abu, tanpa ransel. Warna dominan biru-putih. Ekspresi: gelisah → marah/meledak.
- Tidak ada karakter lain.
**Lokasi & Pencahayaan:** L3 Rumah Kecil ruang tamu malam: dinding krem pudar `#D7C9A8`, sofa lusuh, bohlam kuning 2700K hangat, kipas angin kecil, rim light lembut menjaga luminansi wajah >= 48%.
**Aksi & Gerak Sekunder:** 22,0–25,0s (W): Ayah duduk di sofa lusuh makan bungkus nasi kertas cokelat dingin, Bima berdiri di sepertiga kanan dengan kedua tangan 5 jari terkepal dan dada terangkat. 25,0–28,0s (M): Bima menunjuk ke arah Ayah dengan bahu naik-turun emosional. 28,0–31,0s (M): Ayah meletakkan sendok pelan, menunduk tenang, lalu tersenyum lelah lembut dan kembali menyuap nasi. Gerak sekunder: bilah kipas angin kecil berputar kontinu, ngengat kecil mengitari bohlam 2700K.
**Kamera & Transisi:** Static pada awal W lalu push-in 6% (easing in-out) → hard cut M Bima → hard cut M Ayah → hard cut ke Shot 5.
**Teks In-World & Packaging:** Bubble Bima: `"AYAH BIKIN BIMA MALU!"` (25,2–27,8s). Bubble Ayah: `"MAAF, NAK..."` (28,3–30,6s). Label merah `"BIMA MELEDAK"` pada 23,0 detik.
**Negative Prompt:** siluet hitam penuh, mulut bergerak, karakter ekstra, kerumunan, logo merek, teks overlay ganda, teks terpotong, wajah tertutup objek, tangan cacat, jumlah jari salah, kostum berubah, wajah terlalu gelap, close-up memenuhi layar, tulisan tidak terbaca, objek menembus karakter, hujan menutupi wajah.

---

### SHOT 5 (31.0–40.0s | proof 2 | W → M → I)
**Desain Karakter Baku:**
- AYAH (Pak Harjo, 50 tahun): tinggi, kurus, sedikit bungkuk. Kulit #B9794B. Rambut cepak beruban di pelipis, kumis tipis. Jaket parasut abu pudar #8E959C dengan tambalan kotak biru di siku kiri, kaus dalam putih kekuningan, celana bahan hitam, handuk kecil kuning di leher. Sepatu lama: hitam, ujung dilapisi lakban perak, sol sedikit menganga. Warna dominan abu-hijau lumut. Ekspresi: tenang, menahan lelah/pegal.
- BIMA (17 tahun): tinggi sekitar 105% tinggi Ayah, tegap. Kulit #C99062. Rambut hitam jambul pendek. Kostum L3 Rumah/Malam: kaus biru muda #8EC5FF, celana training abu, tanpa ransel. Ekspresi: terkejut lalu sedih menyesal.
- Tidak ada karakter lain.
**Lokasi & Pencahayaan:** L3 Rumah Kecil teras malam: dingklik kayu, pintu kayu setengah terbuka, pot tanaman, lampu teras kuning 2700K + rim light biru bulan 6500K (luminansi wajah >= 42%, latar malam <= 18%).
**Aksi & Gerak Sekunder:** 31,0–34,0s (W): Bima mengintip dari balik pintu kayu setengah terbuka (sepertiga kiri), Ayah duduk di dingklik menempelkan gulungan lakban perak pada ujung sepatu (sepertiga kanan). 34,0–37,0s (M): Ayah memijat betisnya perlahan dengan minyak, meringis tipis (alis sedikit berkerut, tetap tenang) lalu menghela napas; wajah Bima di latar belakang ikut terkena cahaya teras hangat. 37,0–40,0s (I): insert detail sepatu hitam lama Ayah di lantai teras, lakban perak berlapis di ujung, sol menganga, benang putih mencuat. Gerak sekunder: bayangan lampu teras bergoyang pelan, kunang-kunang/jangkrik kecil bergerak di dekat pot tanaman.
**Kamera & Transisi:** Dolly-in 8% pada W → hard cut M → push-in 10% (easing in-out) pada I → hard cut ke Shot 6.
**Teks In-World & Packaging:** Label merah `"SEPATU DITAMBAL LAKBAN"` pada 31,5 detik dan label biru `"EMPAT TAHUN"` pada 36,0 detik.
**Negative Prompt:** siluet hitam penuh, mulut bergerak, karakter ekstra, kerumunan, logo merek, teks overlay ganda, teks terpotong, wajah tertutup objek, tangan cacat, jumlah jari salah, kostum berubah, wajah terlalu gelap, close-up memenuhi layar, tulisan tidak terbaca, objek menembus karakter, hujan menutupi wajah.

---

### SHOT 6 (40.0–49.0s | proof 3 | M → I → M)
**Desain Karakter Baku:**
- AYAH (Pak Harjo, 50 tahun): (hanya di 40,0–42,5s) tinggi, kurus, sedikit bungkuk. Kulit #B9794B. Rambut cepak beruban di pelipis, kumis tipis. Jaket parasut abu pudar #8E959C dengan tambalan kotak biru di siku kiri, celana bahan hitam, handuk kecil kuning di leher, sepatu lama berlakban perak.
- BIMA (17 tahun): tinggi sekitar 105% tinggi Ayah, tegap. Kulit #C99062. Rambut hitam jambul pendek. Kostum L3 Rumah/Malam: kaus biru muda #8EC5FF, celana training abu, tanpa ransel. Ekspresi: sedih → menangis (mata berkaca, air mata menetes pada 47,5s).
- Tidak ada karakter lain.
**Lokasi & Pencahayaan:** L3 teras malam: dingklik kayu, lampu teras 2700K + rim light biru bulan 6500K di pipi Bima (luminansi wajah >= 42%).
**Aksi & Gerak Sekunder:** 40,0–42,5s (M): Ayah berdiri dan melangkah masuk ke dalam rumah, Bima keluar ke teras, mengambil buku catatan kotak-kotak sampul biru kusam dari atas dingklik, lalu membukanya. 42,5–46,5s (I): insert halaman buku tulis kotak-kotak utuh (>= 35% lebar frame, tahan 4,0 detik) dengan tulisan pensil tebal `"TARGET HARI INI: Rp100.000"` / `"SISIH SEKOLAH BIMA: Rp20.000"` / `"SEPATU AYAH: NANTI DULU"`; spidol kuning 3D menggarisbawahi `"NANTI DULU"` pada 44,0–45,3 detik. 46,5–49,0s (M): Bima menutup mulut/dagu bawah dengan punggung tangan 5 jari (mata & wajah atas tetap terbuka >= 90% tidak tertutup per G3), mata berkaca, air mata menetes pada 47,5 detik dengan rim light biru di pipi. Gerak sekunder: halaman buku bergetar halus tertiup angin, ngengat melintas di dekat lampu teras.
**Kamera & Transisi:** Push-in halus 5% pada M awal → hard cut I → hard cut M akhir → hard cut ke Shot 7.
**Teks In-World & Packaging:** Buku catatan 3D `"TARGET HARI INI: Rp100.000"` / `"SISIH SEKOLAH BIMA: Rp20.000"` / `"SEPATU AYAH: NANTI DULU"`. Label biru `"CATATAN HARIAN AYAH"` pada 40,5 detik dan label merah `"SEPATU AYAH: NANTI DULU"` pada 45,0 detik.
**Negative Prompt:** siluet hitam penuh, mulut bergerak, karakter ekstra, kerumunan, logo merek, teks overlay ganda, teks terpotong, wajah tertutup objek, tangan cacat, jumlah jari salah, kostum berubah, wajah terlalu gelap, close-up memenuhi layar, tulisan tidak terbaca, objek menembus karakter, hujan menutupi wajah.

---

### SHOT 7 (49.0–57.0s | turn | W → M)
**Desain Karakter Baku:**
- AYAH (Pak Harjo, 50 tahun): tinggi, kurus, sedikit bungkuk. Kulit #B9794B. Rambut cepak beruban di pelipis, kumis tipis. Kostum baku + helm bogo hijau lumut #5E6B4A + sepatu lama berlakban perak + **jas hujan transparan sobek di bahu kiri** (aktif S7–S8). Ekspresi: tenang lelah (tertidur).
- BIMA (17 tahun): tinggi sekitar 105% tinggi Ayah, tegap. Kulit #C99062. Rambut hitam jambul pendek. Kostum L3 Rumah/Malam: kaus biru muda #8EC5FF, celana training abu, tanpa ransel, **memakai jaket abu berkerudung** (S7–S8) sambil memegang payung hitam polos. Ekspresi: cemas/sedih.
- Tidak ada karakter lain.
**Lokasi & Pencahayaan:** L1 Pos Ojek Pangkalan malam hujan: tenda terpal biru, bangku kayu, papan jadwal di dinding, lampu neon dingin 5000K + rim light biru 6500K ke wajah Ayah dan Bima (luminansi wajah >= 38% per G4). Partikel hujan garis tipis semitransparan <= 20% kepadatan di area wajah (G16).
**Aksi & Gerak Sekunder:** 49,0–53,0s (W): Ayah tertidur duduk di atas motor bebek tua krem `#D9C7A0`, kepala miring bersandar helm bogo, jas hujan transparan sobek di bahu kiri, bungkus nasi utuh di pangkuan; Bima membawa payung hitam polos mendekat dari sepertiga kiri. 53,0–57,0s (M): Bima berhenti di samping motor, menatap Ayah penuh haru; bahu & dada Ayah naik-turun bernapas pelan di bawah neon dingin + rim light biru. Gerak sekunder: garis hujan miring tipis, kilatan petir jauh redup di langit, genangan air beriak, tetes air jatuh dari tepi terpal.
**Kamera & Transisi:** Tracking-right 8% (easing in-out) pada W → hard cut M → hard cut ke Shot 8.
**Teks In-World & Packaging:** Papan jadwal pos ojek di latar. Label biru `"TENGAH MALAM"` pada 49,5 detik dan label merah `"TIDUR DI ATAS MOTOR"` pada 50,0 detik.
**Negative Prompt:** siluet hitam penuh, mulut bergerak, karakter ekstra, kerumunan, logo merek, teks overlay ganda, teks terpotong, wajah tertutup objek, tangan cacat, jumlah jari salah, kostum berubah, wajah terlalu gelap, close-up memenuhi layar, tulisan tidak terbaca, objek menembus karakter, hujan menutupi wajah.

---

### SHOT 8 (57.0–65.0s | payoff 1 | M → M → C)
**Desain Karakter Baku:**
- AYAH (Pak Harjo, 50 tahun): tinggi, kurus, sedikit bungkuk. Kulit #B9794B. Rambut cepak beruban di pelipis, kumis tipis. Kostum baku + helm bogo hijau lumut #5E6B4A + sepatu lama berlakban perak + **jas hujan transparan sobek di bahu kiri**. Ekspresi: kaget → menangis haru & tersenyum lega.
- BIMA (17 tahun): tinggi sekitar 105% tinggi Ayah, tegap. Kulit #C99062. Rambut hitam jambul pendek. Kostum L3 Rumah/Malam: kaus biru muda #8EC5FF, celana training abu, tanpa ransel, menyelimutkan jaket abu berkerudung ke bahu Ayah.
- Tidak ada karakter lain.
**Lokasi & Pencahayaan:** L1 Pos Ojek Pangkalan malam hujan: neon dingin 5000K + rim light biru 6500K (luminansi wajah >= 40% di M dan C, partikel hujan <= 20% di wajah).
**Aksi & Gerak Sekunder:** 57,0–60,0s (M): Bima menyelimutkan jaket abu berkerudungnya ke bahu Ayah dan memayungi mereka berdua dengan payung hitam polos. 60,0–63,0s (M): Ayah terbangun kaget (mata membulat, alis terangkat), Bima memeluknya erat dari samping. 63,0–65,0s (C): close-up wajah Ayah (kepala <= 55% tinggi frame, kedua bahu terlihat utuh per G5), mata berkaca, tersenyum lembut, tangan 5 jari menepuk punggung Bima. Gerak sekunder: garis hujan tipis melembut, payung bergetar halus, uap napas tipis.
**Kamera & Transisi:** Push-in lembut 6% pada M → hard cut M pelukan → hard cut C wajah Ayah → hard cut ke Shot 9.
**Teks In-World & Packaging:** Bubble Ayah: `"LHO, BIMA? KOK DI SINI?"` (60,1–61,9s); Bubble Bima: `"MAAFIN BIMA, YAH..."` (61,9–63,8s). Label hijau `"AYAH TAK PERNAH MARAH"` pada 58,0 detik.
**Negative Prompt:** siluet hitam penuh, mulut bergerak, karakter ekstra, kerumunan, logo merek, teks overlay ganda, teks terpotong, wajah tertutup objek, tangan cacat, jumlah jari salah, kostum berubah, wajah terlalu gelap, close-up memenuhi layar, tulisan tidak terbaca, objek menembus karakter, hujan menutupi wajah.

---

### SHOT 9 (65.0–72.0s | payoff 2 | M → I → M)
**Desain Karakter Baku:**
- AYAH (Pak Harjo, 50 tahun): tinggi, kurus, sedikit bungkuk. Kulit #B9794B. Rambut cepak beruban di pelipis, kumis tipis. Kostum baku (tanpa jas hujan) + **mulai memakai sepatu baru hitam mengilap tanpa lakban saat kotak dibuka (S9–S11)**. Ekspresi: terkejut → menangis haru.
- BIMA (17 tahun): tinggi sekitar 105% tinggi Ayah, tegap. Kulit #C99062. Rambut hitam jambul pendek. Kostum L3 Rumah: kaus biru muda #8EC5FF, celana training abu, tanpa ransel. Ekspresi: senyum tipis penuh haru.
- Tidak ada karakter lain.
**Lokasi & Pencahayaan:** L3 Rumah Kecil teras sore: dingklik kayu, pot tanaman, cahaya sore hangat 3000K dengan bayangan panjang lembut (luminansi wajah >= 52%).
**Aksi & Gerak Sekunder:** 65,0–67,0s (M): Bima berdiri menyodorkan kotak sepatu kardus cokelat bertali rafia merah ke Ayah yang duduk di dingklik. 67,0–70,0s (I): insert tutup kotak sepatu 3D utuh (>= 35% lebar frame, tahan 3,0 detik) bertulisan spidol hitam `"UNTUK AYAH"` / `"DARI TABUNGAN JAJAN BIMA"`, spidol kuning 3D melingkari `"UNTUK AYAH"` pada 67,8–68,8 detik. 70,0–72,0s (M): Ayah membuka kotak (tali rafia terurai), tampak sepatu baru hitam mengilap tanpa lakban di dalam kotak; Ayah menutup dagu/mulut bawah dengan tangan 5 jari (wajah atas tetap terbuka), mata berkaca meneteskan air mata haru. Gerak sekunder: ujung tali rafia merah terurai tertiup angin sore, bayangan panjang bergeser pelan.
**Kamera & Transisi:** Push-in 6% pada M awal → hard cut I → hard cut M akhir → hard cut ke Shot 10.
**Teks In-World & Packaging:** Tutup kotak `"UNTUK AYAH"` / `"DARI TABUNGAN JAJAN BIMA"`. Label hijau `"DARI UANG JAJAN SENDIRI"` pada 65,5 detik.
**Negative Prompt:** siluet hitam penuh, mulut bergerak, karakter ekstra, kerumunan, logo merek, teks overlay ganda, teks terpotong, wajah tertutup objek, tangan cacat, jumlah jari salah, kostum berubah, wajah terlalu gelap, close-up memenuhi layar, tulisan tidak terbaca, objek menembus karakter, hujan menutupi wajah.

---

### SHOT 10 (72.0–78.0s | payoff 3 | W — Match Cut Identik dengan Shot 1)
**Desain Karakter Baku:**
- AYAH (Pak Harjo, 50 tahun): tinggi, kurus, sedikit bungkuk. Kulit #B9794B. Rambut cepak beruban di pelipis, kumis tipis. Jaket parasut abu pudar #8E959C dengan tambalan kotak biru di siku kiri, kaus dalam putih kekuningan, celana bahan hitam, handuk kecil kuning di leher, helm bogo hijau lumut #5E6B4A. **Sepatu baru (S9–S11): hitam mengilap tanpa lakban.** Ekspresi: lega, tersenyum lebar.
- BIMA (17 tahun): tinggi sekitar 105% tinggi Ayah, tegap. Kulit #C99062. Rambut hitam jambul pendek. Kostum L2 Sekolah: kemeja putih lengan pendek, celana abu-abu, ikat pinggang hitam, ransel biru tua #1F3C88, sepatu putih sekolah. Ekspresi: lega, bangga.
- RAFI (17 tahun, hanya S3 dan S10): kurus tinggi, rambut keriting hitam, kaus basket merah #D93025 di bawah kemeja seragam yang tidak dikancing, celana abu-abu, ransel merah. Ekspresi: senyum mengejek turun → netral hormat & mengangguk.
- Tidak ada karakter lain.
**Lokasi & Pencahayaan:** L2 jalan depan sekolah, arah kamera & komposisi match cut identik dengan Shot 1 (cahaya pagi 4500K hangat, bayangan lembut, papan `"SMA NUSA BAKTI"` utuh di atas gerbang besi hijau, luminansi wajah >= 52%), namun motor bebek tua krem berhenti TEPAT di depan gerbang.
**Aksi & Gerak Sekunder:** Bima turun dari motor bebek krem, membungkuk mencium punggung tangan Ayah dengan takzim, lalu melangkah ke gerbang sambil melambai bangga. Ayah tersenyum lebar dengan sepatu baru hitam mengilap tampak jelas menahan motor. Rafi berdiri di sepertiga kanan menurunkan senyum mengejeknya, lalu mengangguk hormat ke arah Ayah dan Bima. Gerak sekunder: daun pagi jatuh melayang, bayangan gerbang bergeser lembut.
**Kamera & Transisi:** Dolly-in 8% identik arah Shot 1 (easing in-out) → hard cut ke Shot 11.
**Teks In-World & Packaging:** Papan `"SMA NUSA BAKTI"` utuh di atas gerbang. Bubble Bima: `"TERIMA KASIH, AYAH!"` (tahan >= 1,8 detik: 74,2–76,4s). Label hijau `"TURUN TEPAT DI GERBANG"` pada 72,5 detik.
**Negative Prompt:** siluet hitam penuh, mulut bergerak, karakter ekstra, kerumunan, logo merek, teks overlay ganda, teks terpotong, wajah tertutup objek, tangan cacat, jumlah jari salah, kostum berubah, wajah terlalu gelap, close-up memenuhi layar, tulisan tidak terbaca, objek menembus karakter, hujan menutupi wajah.

---

### SHOT 11 (78.0–82.0s | coda CTA | W)
**Desain Karakter Baku:**
- AYAH (Pak Harjo, 50 tahun): tinggi, kurus, sedikit bungkuk. Kulit #B9794B. Rambut cepak beruban di pelipis, kumis tipis. Jaket parasut abu pudar #8E959C dengan tambalan kotak biru di siku kiri, kaus dalam putih kekuningan, celana bahan hitam, handuk kecil kuning di leher, helm bogo hijau lumut #5E6B4A. **Sepatu baru (S9–S11): hitam mengilap tanpa lakban.** Ekspresi: lega, tersenyum hangat.
- BIMA (17 tahun): tinggi sekitar 105% tinggi Ayah, tegap. Kulit #C99062. Rambut hitam jambul pendek. Kostum L2 Sekolah: kemeja putih lengan pendek, celana abu-abu, ikat pinggang hitam, ransel biru tua #1F3C88, sepatu putih sekolah. Ekspresi: lega, tersenyum bangga.
- Tidak ada karakter lain.
**Lokasi & Pencahayaan:** L2 jalan depan gerbang sekolah pagi 4500K hangat, bayangan lembut, papan `"SMA NUSA BAKTI"` utuh di atas gerbang.
**Aksi & Gerak Sekunder:** Ayah memutar gas dan menjalankan motor bebek tua krem menjauh di jalan ke arah kiri-jauh (sepatu baru hitam mengilap berkilau saat kaki Ayah menahan motor sebentar sebelum melaju), sementara Bima berdiri tegak di depan gerbang melambaikan tangan kanannya tinggi-tinggi (karakter fokus 18–25% tinggi frame per spesifikasi). Gerak sekunder: daun pagi jatuh, uap knalpot tipis dari motor yang menjauh.
**Kamera & Transisi:** Crane-up 6% (easing in-out) pada 78,0–81,0 detik, lalu **hold statis 1,0 detik** pada 81,0–82,0 detik (pengecualian G6 untuk hold akhir shot 11) → hard cut bersamaan BGM pada 82,0 detik.
**Teks In-World & Packaging:** Label oranye `"AYAH JARANG BILANG LELAH"` pada 78,3 detik dan label oranye `"BILANG TERIMA KASIH HARI INI"` pada 79,5 detik (tampil bersamaan, maksimal 2 label di zona atas A).
**Negative Prompt:** siluet hitam penuh, mulut bergerak, karakter ekstra, kerumunan, logo merek, teks overlay ganda, teks terpotong, wajah tertutup objek, tangan cacat, jumlah jari salah, kostum berubah, wajah terlalu gelap, close-up memenuhi layar, tulisan tidak terbaca, objek menembus karakter, hujan menutupi wajah.
