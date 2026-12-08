# 11 Prompt Visual per Shot — "Ibu Sudah Makan, Nak"

Seluruh prompt mengacu pada Model Sheet terkunci ([model_sheet_visual.png](file:///h:/printing_video/projects/ibu-sudah-makan-nak/model_sheet_visual.png) & [assets_rig.js](file:///h:/printing_video/projects/ibu-sudah-makan-nak/assets_rig.js)), memakai gaya ruang 3D CGI dengan pencahayaan & bayangan nyata + karakter 2D kartun flat-outline `#1A1A1A` (`6–8 px`) tanpa animasi mulut, serta menyalin **DESAIN KARAKTER** dan **NEGATIVE PROMPT** secara utuh di setiap shot.

---

### SHOT 1 (0:00–5.0s | hook | W)
**Desain Karakter Baku:**
- DINO (24 tahun): tinggi sedang, bahu sedikit bungkuk karena lelah. Rambut hitam keriting pendek berponi. Hoodie mustard #E8B730, celana kargo krem #D9C7A0, ransel hitam #2B2B2B, lanyard ID kantor di leher (hanya di kamar kontrakan; tidak dipakai di L3). Kulit #C68B59. Warna dominan mustard. Ekspresi dasar: lelah tapi hangat.
- IBU (55 tahun): tinggi sekitar 80% Dino, tubuh kecil dan bulat. Hijab instan abu muda #BFC5CC, daster batik motif parang biru #3F6FA8 dan putih #F2F2F2, celemek polos krem, sandal jepit hijau. Kulit #C98F5C. Pipi sedikit cekung. Warna dominan biru-putih. Ekspresi dasar: tersenyum menenangkan.
- Tidak ada karakter lain.
**Lokasi & Pencahayaan:** L3 Jalan & Halaman Kampung (malam) menghadap jendela L4. Lampu jalan oranye 2200K + rim light biru bulan 6500K di sisi Dino (luminansi wajah & hoodie mustard tetap >= 35%), jendela dapur menyala hangat 2700K di sepertiga kanan, pagar bambu, bayangan panjang.
**Aksi & Gerak Sekunder:** Kamera W dari belakang-rendah Dino (sepertiga kiri), Ibu duduk sendirian di balik jendela (sepertiga kanan, piring tidak terlihat). Bahu Dino naik pelan 0,8 detik lalu tangan kiri meremas tali ransel; Ibu menyuap sendok & kepala mengangguk 2 kali saat mengunyah. Gerak sekunder: serangga kecil berputar di lampu jalan.
**Kamera & Transisi:** Slow dolly-in 10% (easing in-out) selama 5 detik → dissolve 0,4 detik ke Shot 2.
**Teks In-World / Packaging:** Tidak ada teks in-world khusus; HUD caption pembuka `"Ilustrasi cerita, Desember 2026"` (`0,0–2,0s`, zona atas A) lalu label merah `"IBU BILANG: MAKAN AYAM"` (`>= 2,0s`).
**Negative Prompt:** siluet hitam penuh, mulut bergerak, karakter ekstra, logo merek, teks overlay ganda, teks terpotong, wajah tertutup objek, tangan cacat, jumlah jari salah, kostum berubah, wajah terlalu gelap, close-up memenuhi layar, tulisan tidak terbaca.

---

### SHOT 2 (5.0–13.0s | turn flashback | M → I → M)
**Desain Karakter Baku:**
- DINO (24 tahun): tinggi sedang, bahu sedikit bungkuk karena lelah. Rambut hitam keriting pendek berponi. Hoodie mustard #E8B730, celana kargo krem #D9C7A0, ransel hitam #2B2B2B, lanyard ID kantor di leher (hanya di kamar kontrakan — AKTIF di L1). Kulit #C68B59. Warna dominan mustard. Ekspresi dasar: lelah tapi hangat.
- IBU (55 tahun): tampil di foto bingkai dinding bersama Dino — tinggi sekitar 80% Dino, tubuh kecil dan bulat, hijab instan abu muda #BFC5CC, daster batik motif parang biru #3F6FA8 dan putih #F2F2F2, celemek polos krem, kulit #C98F5C.
- Tidak ada karakter lain.
**Lokasi & Pencahayaan:** L1 Kamar Kontrakan (malam): dinding abu `#8A8F98`, kasur kecil, meja, lampu meja hangat 3000K, jendela dengan lampu gedung biru jauh; wajah Dino diterangi cahaya layar HP (luminansi >= 45%).
**Aksi & Gerak Sekunder:** M tiga perempat: Dino duduk di kasur memegang HP, menghela napas, menggosok mata → I: HP hitam berbezel 3D menampakkan bukti transfer utuh (>= 40% lebar frame) dengan spidol kuning 3D melingkari `"Rp1.000.000"` lalu bertahan penuh → M: Dino meletakkan HP, tersenyum tipis (mata melengkung lembut), menatap fotonya bersama Ibu di dinding. Gerak sekunder: bayangan lampu meja bergoyang pelan.
**Kamera & Transisi:** Truck-right 6% pada M awal → hard cut ke I → hard cut ke M akhir → hard cut ke Shot 3.
**Teks In-World:** Layar HP berbezel 3D (tekstur tajam): `"TRANSFER BERHASIL"` / `"KE: IBU SURTI"` / `"Rp1.000.000"` / `"1 DES 2026"`.
**Negative Prompt:** siluet hitam penuh, mulut bergerak, karakter ekstra, logo merek, teks overlay ganda, teks terpotong, wajah tertutup objek, tangan cacat, jumlah jari salah, kostum berubah, wajah terlalu gelap, close-up memenuhi layar, tulisan tidak terbaca.

---

### SHOT 3 (13.0–22.0s | proof 1 | M → W → M)
**Desain Karakter Baku:**
- DINO (24 tahun): tinggi sedang, bahu sedikit bungkuk karena lelah. Rambut hitam keriting pendek berponi. Hoodie mustard #E8B730, celana kargo krem #D9C7A0, ransel hitam #2B2B2B, lanyard ID kantor di leher (hanya di kamar kontrakan — AKTIF di L1). Kulit #C68B59. Warna dominan mustard. Ekspresi dasar: lelah tapi hangat.
- IBU (55 tahun): (tampil di layar video call HP berbezel 3D) tinggi sekitar 80% Dino, tubuh kecil dan bulat. Hijab instan abu muda #BFC5CC, daster batik motif parang biru #3F6FA8 dan putih #F2F2F2, celemek polos krem, sandal jepit hijau. Kulit #C98F5C. Pipi sedikit cekung. Warna dominan biru-putih. Ekspresi dasar: tersenyum menenangkan.
- Tidak ada karakter lain.
**Lokasi & Pencahayaan:** L1 Kamar Kontrakan (malam) 3000K + cahaya layar video call biru-putih lembut ke wajah Dino (luminansi wajah >= 45%).
**Aksi & Gerak Sekunder:** M dari belakang bahu Dino menghadap HP berbezel 3D (Ibu di layar tersenyum, mengangguk, pura-pura mengunyah dengan latar dapur buram tanpa meja) → W Dino duduk di kasur memegang HP menyala di tengah kamar, mengangguk & tangan kiri mengusap tengkuk → M Dino mengerutkan alis mendekatkan layar mencari meja di balik Ibu. Gerak sekunder: tirai/bayangan lampu kamar bergerak halus & indikator sinyal video call berkedip pelan.
**Kamera & Transisi:** Slow push-in 8% pada M awal → hard cut W → hard cut M → hard cut ke Shot 4.
**Teks In-World:** UI video call menempel pada layar HP berbezel 3D (tanpa merek nyata). Bubble Ibu (tanpa nama pembicara): `"IBU SUDAH MAKAN, NAK. AYAM!"`.
**Negative Prompt:** siluet hitam penuh, mulut bergerak, karakter ekstra, logo merek, teks overlay ganda, teks terpotong, wajah tertutup objek, tangan cacat, jumlah jari salah, kostum berubah, wajah terlalu gelap, close-up memenuhi layar, tulisan tidak terbaca.

---

### SHOT 4 (22.0–30.0s | turn | W → M → I)
**Desain Karakter Baku:**
- DINO (24 tahun): tinggi sedang, bahu sedikit bungkuk karena lelah. Rambut hitam keriting pendek berponi. Hoodie mustard #E8B730, celana kargo krem #D9C7A0, ransel hitam #2B2B2B (tanpa lanyard di luar kontrakan). Kulit #C68B59. Warna dominan mustard. Ekspresi dasar: lelah tapi hangat.
- Tidak ada karakter lain (pedagang ayam hanya tangan & bungkus tanpa figur karakter).
**Lokasi & Pencahayaan:** L2 Terminal Bus (malam): lampu natrium 2200K oranye hangat, lapak ayam goreng, bangku besi, rim light lembut menjaga wajah Dino >= 45%.
**Aksi & Gerak Sekunder:** W establishing terminal bus malam → M Dino di depan lapak papan 3D `"AYAM GORENG 15RB"`, menghitung uang, tersenyum, menerima kantong plastik putih berisi kotak ayam dan memeluknya hangat → I tiket bus 3D utuh di genggaman Dino tampil penuh >= 2,5 detik. Gerak sekunder: uap hangat naik dari kantong ayam & bus lewat di latar belakang.
**Kamera & Transisi:** Dolly-right 8% pada W → hard cut M → hard cut I → hard cut ke Shot 5.
**Teks In-World:** Papan lapak 3D `"AYAM GORENG 15RB"` dan tiket 3D `"TIKET BUS MALAM"` / `"24 DES 2026 - 21:00"` / `"KURSI 12B"` (>= 40% lebar frame, utuh).
**Negative Prompt:** siluet hitam penuh, mulut bergerak, karakter ekstra, logo merek, teks overlay ganda, teks terpotong, wajah tertutup objek, tangan cacat, jumlah jari salah, kostum berubah, wajah terlalu gelap, close-up memenuhi layar, tulisan tidak terbaca.

---

### SHOT 5 (30.0–38.0s | turn | W → M)
**Desain Karakter Baku:**
- DINO (24 tahun): tinggi sedang, bahu sedikit bungkuk karena lelah. Rambut hitam keriting pendek berponi. Hoodie mustard #E8B730, celana kargo krem #D9C7A0, ransel hitam #2B2B2B. Kulit #C68B59. Warna dominan mustard. Ekspresi dasar: lelah tapi hangat.
- IBU (55 tahun): terlihat kecil di dalam rumah lewat jendela — tinggi sekitar 80% Dino, tubuh kecil dan bulat. Hijab instan abu muda #BFC5CC, daster batik motif parang biru #3F6FA8 dan putih #F2F2F2, celemek polos krem, sandal jepit hijau. Kulit #C98F5C. Pipi sedikit cekung.
- Tidak ada karakter lain.
**Lokasi & Pencahayaan:** L3 Jalan & Halaman Kampung (malam): lampu jalan oranye 2200K + rim light biru bulan 6500K di sisi Dino (luminansi wajah Dino >= 40%, latar gelap <= 18%), pagar bambu, bayangan panjang, cahaya dapur 2700K dari jendela berteralis.
**Aksi & Gerak Sekunder:** W tracking samping Dino berjalan berat lalu melambat membawa ransel dan kantong ayam → M Dino berhenti di pagar, menahan tangan di dada, mendekat mengintip pelan lewat jendela berteralis ke arah Ibu di dalam. Gerak sekunder: uap napas tipis, daun bambu bergoyang, kunang-kunang/serangga malam.
**Kamera & Transisi:** Side tracking pada W → hard cut M push-in lembut → hard cut ke Shot 6.
**Teks In-World:** Tidak ada teks in-world baru; label biru `"MALAM ITU, DI KAMPUNG"`.
**Negative Prompt:** siluet hitam penuh, mulut bergerak, karakter ekstra, logo merek, teks overlay ganda, teks terpotong, wajah tertutup objek, tangan cacat, jumlah jari salah, kostum berubah, wajah terlalu gelap, close-up memenuhi layar, tulisan tidak terbaca.

---

### SHOT 6 (38.0–47.0s | proof 2 | I → M)
**Desain Karakter Baku:**
- DINO (24 tahun): tinggi sedang, bahu sedikit bungkuk karena lelah. Rambut hitam keriting pendek berponi. Hoodie mustard #E8B730, celana kargo krem #D9C7A0, ransel hitam #2B2B2B. Kulit #C68B59. Warna dominan mustard. Ekspresi: menangis (mata berkaca, air mata menetes).
- IBU (55 tahun): (terlihat di latar) tinggi sekitar 80% Dino, tubuh kecil dan bulat. Hijab instan abu muda #BFC5CC, daster batik motif parang biru #3F6FA8 dan putih #F2F2F2, celemek polos krem, sandal jepit hijau. Kulit #C98F5C. Pipi sedikit cekung.
- Tidak ada karakter lain.
**Lokasi & Pencahayaan:** L4 Dapur Ibu dilihat dari POV jendela (dinding hijau pudar `#9DB49A`, meja kayu `#8B5E3C`, bohlam 2700K, saturasi turun 15% saat adegan piring) → M bust Dino di jendela dengan rim light biru bulan 6500K di pipi (luminansi wajah >= 42%).
**Aksi & Gerak Sekunder:** I piring seng putih bergaris biru berisi nasi putih bundar, sedikit garam, setetes kecap, gelas air putih, TANPA lauk; spidol merah 2D melingkari garam → M (bust, bahu tetap terlihat) Dino menutup mulut dengan punggung tangan (tidak menutupi mata/wajah atas), bahu bergetar pelan, air mata menetes; Ibu di latar menyuap perlahan. Gerak sekunder: uap tipis nasi & bayangan teralis jendela bergoyang lembut.
**Kamera & Transisi:** Slow push-in 12% pada I → hard cut M → hard cut ke Shot 7.
**Teks In-World:** Tidak ada teks in-world baru; spidol merah 2D melingkari garam + label merah `"NASI + GARAM + KECAP"` & `"TIDAK ADA AYAM"`.
**Negative Prompt:** siluet hitam penuh, mulut bergerak, karakter ekstra, logo merek, teks overlay ganda, teks terpotong, wajah tertutup objek, tangan cacat, jumlah jari salah, kostum berubah, wajah terlalu gelap, close-up memenuhi layar, tulisan tidak terbaca.

---

### SHOT 7 (47.0–55.0s | turn | W → M)
**Desain Karakter Baku:**
- DINO (24 tahun): tinggi sedang, bahu sedikit bungkuk karena lelah. Rambut hitam keriting pendek berponi. Hoodie mustard #E8B730, celana kargo krem #D9C7A0, ransel hitam #2B2B2B. Kulit #C68B59. Warna dominan mustard.
- IBU (55 tahun): tinggi sekitar 80% Dino, tubuh kecil dan bulat. Hijab instan abu muda #BFC5CC, daster batik motif parang biru #3F6FA8 dan putih #F2F2F2, celemek polos krem, sandal jepit hijau. Kulit #C98F5C. Pipi sedikit cekung.
- Tidak ada karakter lain.
**Lokasi & Pencahayaan:** L3 (kiri, luar jendela, rim light biru 6500K + cahaya layar HP, luminansi wajah Dino >= 40%) dan L4 (kanan, dalam dapur 2700K hangat, luminansi wajah Ibu >= 48%) dalam satu frame W.
**Aksi & Gerak Sekunder:** W: HP berbezel 3D Dino bergetar menampilkan `"PANGGILAN VIDEO"` / `"IBU"`, sementara di dalam dapur Ibu menyandarkan HP ke gelas dan tangan kirinya cepat mendorong piring ke bawah meja → M: Dino menjawab panggilan sambil menahan tangis, layar HP berbezel 3D menampakkan Ibu tersenyum lebar. Gerak sekunder: efek getar halus HP & serangga malam di lampu luar.
**Kamera & Transisi:** Subtle push-in 5% pada W → hard cut M → hard cut ke Shot 8.
**Teks In-World:** Layar HP berbezel 3D `"PANGGILAN VIDEO"` / `"IBU"` utuh terbaca. Bubble Ibu: `"AYAMNYA ENAK, NAK"`, Bubble Dino: `"SYUKURLAH, BU..."` (tanpa nama pembicara).
**Negative Prompt:** siluet hitam penuh, mulut bergerak, karakter ekstra, logo merek, teks overlay ganda, teks terpotong, wajah tertutup objek, tangan cacat, jumlah jari salah, kostum berubah, wajah terlalu gelap, close-up memenuhi layar, tulisan tidak terbaca.

---

### SHOT 8 (55.0–64.0s | proof 3 | W → M → M)
**Desain Karakter Baku:**
- DINO (24 tahun): tinggi sedang, bahu sedikit bungkuk karena lelah. Rambut hitam keriting pendek berponi. Hoodie mustard #E8B730, celana kargo krem #D9C7A0, ransel hitam #2B2B2B. Kulit #C68B59. Warna dominan mustard.
- IBU (55 tahun): tinggi sekitar 80% Dino, tubuh kecil dan bulat. Hijab instan abu muda #BFC5CC, daster batik motif parang biru #3F6FA8 dan putih #F2F2F2, celemek polos krem, sandal jepit hijau. Kulit #C98F5C. Pipi sedikit cekung.
- Tidak ada karakter lain.
**Lokasi & Pencahayaan:** L4 Dapur Ibu (dinding hijau pudar `#9DB49A`, meja kayu `#8B5E3C`, rice cooker kecil, lemari kayu pojok rak atas, bohlam kuning 2700K lembut, luminansi wajah >= 50%).
**Aksi & Gerak Sekunder:** W: pintu dapur terbuka berderit, Dino di ambang pintu menarik napas panjang, Ibu berdiri kaget mundur selangkah (mata membulat) hingga sendok jatuh → M: Dino menaruh kantong ayam putih di meja, Ibu menunduk menutup piring dengan telapak tangan → M: Dino berjinjit mengambil toples kaca bertutup merah berisi 12 amplop cokelat dari rak atas lemari, Ibu sempat menahan lengan Dino lalu melepaskan. Gerak sekunder: kipas kecil berputar & bayangan bohlam bergoyang.
**Kamera & Transisi:** Dolly-in lembut 6% pada W → hard cut M meja → hard cut M lemari → hard cut ke Shot 9.
**Teks In-World:** Label amplop 3D `JAN`–`DES` tampak di dalam toples kaca bening. Label biru `"12 AMPLOP, JANUARI-DESEMBER"`.
**Negative Prompt:** siluet hitam penuh, mulut bergerak, karakter ekstra, logo merek, teks overlay ganda, teks terpotong, wajah tertutup objek, tangan cacat, jumlah jari salah, kostum berubah, wajah terlalu gelap, close-up memenuhi layar, tulisan tidak terbaca.

---

### SHOT 9 (64.0–70.0s | proof 4 | I → M)
**Desain Karakter Baku:**
- DINO (24 tahun): tinggi sedang, bahu sedikit bungkuk karena lelah. Rambut hitam keriting pendek berponi. Hoodie mustard #E8B730, celana kargo krem #D9C7A0, ransel hitam #2B2B2B. Kulit #C68B59. Warna dominan mustard. Ekspresi: menangis haru.
- IBU (55 tahun): tinggi sekitar 80% Dino, tubuh kecil dan bulat. Hijab instan abu muda #BFC5CC, daster batik motif parang biru #3F6FA8 dan putih #F2F2F2, celemek polos krem, sandal jepit hijau. Kulit #C98F5C. Pipi sedikit cekung. Ekspresi: sedih menunduk menahan malu.
- Tidak ada karakter lain.
**Lokasi & Pencahayaan:** L4 Dapur Ibu, cahaya bohlam kuning 2700K hangat terarah ke toples di meja & wajah keduanya (luminansi wajah >= 52%).
**Aksi & Gerak Sekunder:** I: toples kaca bertutup merah di meja berisi 12 amplop cokelat (`JAN`–`DES`) dengan kertas tulisan tangan 3D menempati >= 55% lebar frame, spidol kuning 3D menggarisbawahi `"JANGAN DIPAKAI"` lalu bertahan penuh → M: Dino menatap Ibu dengan air mata mengalir dan tangan terangkat halus, Ibu menunduk menahan malu. Gerak sekunder: bayangan bohlam & bilah kipas kecil berputar.
**Kamera & Transisi:** Rack-focus / subtle push-in 6% pada I → hard cut M → hard cut ke Shot 10.
**Teks In-World:** Kertas 3D utuh: `"UANG DINO"` / `"JANGAN DIPAKAI"` / `"BUAT MODAL USAHA DINO"` / `"Rp12.000.000"`, amplop `"JAN"` s.d. `"DES"`.
**Negative Prompt:** siluet hitam penuh, mulut bergerak, karakter ekstra, logo merek, teks overlay ganda, teks terpotong, wajah tertutup objek, tangan cacat, jumlah jari salah, kostum berubah, wajah terlalu gelap, close-up memenuhi layar, tulisan tidak terbaca.

---

### SHOT 10 (70.0–77.0s | payoff | M)
**Desain Karakter Baku:**
- DINO (24 tahun): tinggi sedang, bahu sedikit bungkuk karena lelah. Rambut hitam keriting pendek berponi. Hoodie mustard #E8B730, celana kargo krem #D9C7A0, ransel hitam #2B2B2B. Kulit #C68B59. Warna dominan mustard. Ekspresi: lega sambil menangis haru.
- IBU (55 tahun): tinggi sekitar 80% Dino, tubuh kecil dan bulat. Hijab instan abu muda #BFC5CC, daster batik motif parang biru #3F6FA8 dan putih #F2F2F2, celemek polos krem, sandal jepit hijau. Kulit #C98F5C. Pipi sedikit cekung. Ekspresi: lega sambil mengusap air mata.
- Tidak ada karakter lain.
**Lokasi & Pencahayaan:** L4 Dapur Ibu dengan cahaya bohlam 2700K hangat keemasan penuh (saturasi pulih hangat, luminansi wajah >= 55%).
**Aksi & Gerak Sekunder:** Dino memeluk Ibu (kepala Ibu bersandar di dada Dino), lalu Dino menaruh potongan ayam goreng ke piring seng garis biru Ibu dan menyodorkan sendok. Ibu menggeleng pelan, mengangguk, lalu mengusap air mata dengan ujung hijab abu mudanya; Dino tersenyum lega sambil menangis. Gerak sekunder: uap hangat ayam goreng & kipas dapur berputar lembut.
**Kamera & Transisi:** Orbit kanan 15% (easing in-out) → match cut ke Shot 11.
**Teks In-World:** Tidak ada teks in-world baru. Bubble Ibu: `"IBU CUKUP LIHAT KAMU SEHAT"`, Bubble Dino: `"SEKARANG IBU YANG MAKAN"` (tanpa nama pembicara). Label hijau `"GILIRAN IBU DIURUS"`.
**Negative Prompt:** siluet hitam penuh, mulut bergerak, karakter ekstra, logo merek, teks overlay ganda, teks terpotong, wajah tertutup objek, tangan cacat, jumlah jari salah, kostum berubah, wajah terlalu gelap, close-up memenuhi layar, tulisan tidak terbaca.

---

### SHOT 11 (77.0–82.0s | coda CTA | W)
**Desain Karakter Baku:**
- DINO (24 tahun): tinggi sedang, bahu sedikit bungkuk karena lelah. Rambut hitam keriting pendek berponi. Hoodie mustard #E8B730, celana kargo krem #D9C7A0, ransel hitam #2B2B2B (diletakkan di samping kursi). Kulit #C68B59. Warna dominan mustard. Ekspresi: lega tersenyum hangat.
- IBU (55 tahun): tinggi sekitar 80% Dino, tubuh kecil dan bulat. Hijab instan abu muda #BFC5CC, daster batik motif parang biru #3F6FA8 dan putih #F2F2F2, celemek polos krem, sandal jepit hijau. Kulit #C98F5C. Pipi sedikit cekung. Ekspresi: lega tersenyum bahagia.
- Tidak ada karakter lain.
**Lokasi & Pencahayaan:** L4 Dapur Ibu hangat 2700K, saturasi kembali penuh normal, bayangan lembut (luminansi wajah >= 55%).
**Aksi & Gerak Sekunder:** Match cut dari S10 ke W: Dino dan Ibu duduk berhadapan di meja kayu kecil; Ibu makan ayam dari piring seng garis biru sambil tersenyum (mengangguk bahagia), Dino menopang dagu tersenyum lalu menyodorkan gelas air putih. Gerak sekunder: uap hangat ayam goreng & kipas kecil berputar.
**Kamera & Transisi:** Crane-up 6% (easing in-out) lalu hold 1,0 detik di akhir → hard cut bersamaan BGM.
**Teks In-World:** Toples kaca bertutup merah & piring ayam tampak rapi di meja. Label oranye `"TANYA: IBU MAKAN APA?"` & `"BUKAN CUMA: SUDAH MAKAN?"`.
**Negative Prompt:** siluet hitam penuh, mulut bergerak, karakter ekstra, logo merek, teks overlay ganda, teks terpotong, wajah tertutup objek, tangan cacat, jumlah jari salah, kostum berubah, wajah terlalu gelap, close-up memenuhi layar, tulisan tidak terbaca.
