# Prompts Visual 10 Shot — "Uang Patungan Yang Nggak Sama" (MODUL CERITA 8)

## Referensi Wajib & Desain Karakter Baku (Disalin Utuh di Setiap Prompt)
- **Model & Property Sheet**: [model_sheet.md](file:///e:/agentic_video/projects/uang-patungan-yang-nggak-sama/model_sheet.md) | [model_sheet_visual.png](file:///e:/agentic_video/projects/uang-patungan-yang-nggak-sama/model_sheet_visual.png)
- **Gaya**: Ruang 3D (Blender/Unity style) dengan pencahayaan & bayangan nyata, diisi karakter 2D kartun outline tebal `#1A1A1A` (6-8 px), warna flat, tanpa animasi mulut, ekspresi hanya dari mata/alis/air mata/gestur tubuh, tangan selalu 5 jari (`G15`).
- **Desain Karakter Baku**:
  - **BAGAS (28, kakak)**: tinggi (1.72m), rambut cepak, kulit `#C68B59`, kemeja kotak-kotak biru `#2E5AA8`, celana panjang gelap, tas laptop abu (di S3/S5/S6). Dominan biru. Ekspresi dasar: tegas, perhitungan.
  - **AYU (24)**: tinggi 1.58m, hijab krem pastel `#E6D5B8`, sweater hijau mint `#A8D5BA`, rok panjang abu, kulit `#C99062`. Dominan mint. Ekspresi dasar: penengah, lembut.
  - **TARA (19, bungsu)**: paling pendek (1.44m), rambut pendek berponi, kulit `#C99062`, jaket jeans biru muda, kaus putih, celemek bunga merah muda + noda tepung di pipi saat di dapur (S3-S6). Dominan biru muda-pink. Ekspresi dasar: pemalu.
  - **IBU (Bu Rukmi, 55)**: tinggi 1.54m, daster ungu `#8E6BB5`, kacamata, rambut disanggul, kulit `#B9794B`. Hanya muncul di S9-S10.
- **Negative Prompt Baku (untuk semua 10 shot)**:
  `siluet hitam penuh, mulut bergerak, karakter ekstra, kerumunan, logo merek, teks overlay ganda, teks terpotong, wajah tertutup objek, tangan cacat, jumlah jari salah, kostum berubah, wajah terlalu gelap, close-up memenuhi layar, tulisan tidak terbaca, objek menembus karakter`

---

### SHOT 1 | 0:00–5.0s | I -> W | hook
- **Karakter**: BAGAS (28, kemeja kotak biru `#2E5AA8`, celana gelap, kulit `#C68B59`, tegas) di ruang tamu L1 (S1b 2.2-5.0s). Tidak ada karakter lain di shot ini selain Bagas (atau Bagas fokus utama di L1).
- **Lokasi & Cahaya**: L1 RUANG TAMU (dinding hangat, sofa lusuh, karpet, meja kopi kayu, cahaya 3200K terang merata; wajah Bagas luminansi >= 35%).
- **Aksi & Framing**:
  - `0.0–2.2s` (**I**): Insert layar HP berbezel 3D hitam menempel di meja/tangan tanpa menutupi wajah: `"PATUNGAN KEJUTAN IBU" / "BAGAS Rp500.000" / "AYU Rp300.000" / "TARA Rp50.000"`. Spidol merah 2D melingkari `"TARA Rp50.000"` (`0.6–1.6s`), lingkaran bertahan.
  - `2.2–5.0s` (**W**): Cut/zoom-out halus ke Bagas berdiri di L1 menunjuk layar HP berbezel di tangan kirinya (di samping badan, tidak menutupi wajah), kepala tegak, alis tegas berkerut. Gerak sekunder: debu halus/tirai jendela berdesir pelan.
- **Kamera**: Slow dolly-in `6%` easing in-out.
- **Teks In-World & Overlay**: Pembuka `"Ilustrasi cerita, Desember 2026"` (`0.0–1.98s` zona atas A). Label merah `#D93025` `"PATUNGAN TIDAK SAMA"` (`2.0–4.8s`). Bubble Bagas: `"KOK TARA CUMA LIMA PULUH RIBU?"` (`2.2–4.8s`).
- **Negative Prompt**: *(baku di atas)*

### SHOT 2 | 5.0–13.0s | W -> M | turn
- **Karakter**: BAGAS (biru), AYU (mint `#A8D5BA`, hijab krem `#E6D5B8`), TARA (jaket jeans biru muda, kaus putih, tanpa celemek karena belum di dapur). Stagger X >= 0.45m dan Z-depth agar tidak menumpuk.
- **Lokasi & Cahaya**: L1 RUANG TAMU sore `3200K`, sofa & meja kopi. Wajah ketiganya luminansi >= 35%.
- **Aksi & Framing**:
  - `5.0–8.5s` (**W**): Ketiga saudara duduk/berdiri melingkar di sekitar meja kopi L1. Bagas menggestur tangan tegas menghitung.
  - `8.5–13.0s` (**M**): Framing medium ketiganya: Tara menunduk bahu turun, jari tangan saling meremas; Ayu condong ke arah Tara, mengusap bahu Tara lembut dan menoleh cemas ke Bagas; Bagas bersedekap kesal. Gerak sekunder: gorden tipis di jendela bergerak lembut.
- **Kamera**: Dolly-in halus `7%` easing in-out.
- **Teks In-World & Overlay**: Label merah `#D93025` `"BAGAS KESAL"` (`5.4–8.8s`). Bubble Bagas: `"TIAP ORANG Rp300.000!"` (`5.5–8.0s`), Bubble Tara: `"AKU CUMA BISA SEGITU, KAK."` (`8.5–11.6s`).
- **Negative Prompt**: *(baku di atas)*

### SHOT 3 | 13.0–22.0s | W -> M | proof 1
- **Karakter**: BAGAS (tas laptop abu `bag: true`, kemeja kotak biru) & TARA (`apron: true` celemek bunga pink, tepung di pipi `flour: true`).
- **Lokasi & Cahaya**: L2 DAPUR MALAM `23:10` — lampu gantung dapur `2700K` hangat + rim light biru bulan `#60A5FA` dari jendela malam di kanan. Jam dinding dapur menunjukkan `23:10`. Wajah Bagas & Tara luminansi >= 35%.
- **Aksi & Framing**:
  - `13.0–17.0s` (**W**): Bagas baru pulang membawa tas laptop abu, berdiri di ambang pintu dapur melihat cahaya lampu dapur menyala; Tara di meja dapur menimbang tepung di mangkuk di samping buku resep terbuka.
  - `17.0–22.0s` (**M**): Medium ke arah meja dapur — Tara mengayak/menimbang tepung sambil melihat buku resep, sedikit mengusap pipi hingga ada noda tepung putih; di kiri belakang Bagas memperhatikan diam. Gerak sekunder: uap tipis dari oven/panci hangat, serangga kecil/partikel cahaya lembut di jendela malam.
- **Kamera**: Tracking-right `6%` easing in-out.
- **Teks In-World & Overlay**: Jam dinding dapur `23:10`. Label biru `#1E4FD8` `"TARA DI DAPUR SAMPAI LARUT"` (`13.6–18.5s`).
- **Negative Prompt**: *(baku di atas)*

### SHOT 4 | 22.0–31.0s | I -> M | proof 2
- **Karakter**: TARA (celemek bunga pink, tepung di pipi).
- **Lokasi & Cahaya**: L2 DAPUR MALAM `2700K` + rim biru jendela `6500K`.
- **Aksi & Framing**:
  - `22.0–26.8s` (**I**, max 2 segmen berurutan dengan tetap menyisakan M di akhir): Buku resep tulisan tangan Ibu terbuka penuh `>= 35%` lebar frame: `"BOLU PANDAN IBU" / "5 TELUR, 200 GR GULA" / "JANGAN PELIT TELUR!"` (`3.2s+`), spidol kuning 3D melingkari `"JANGAN PELIT TELUR!"` pada `24.8–26.0s`, diikuti tampilan singkat tempat sampah bersih berisi kue cokelat gosong yang rapi (`26.0–27.2s`, non-disgusting).
  - `27.2–31.0s` (**M**): Tara di meja dapur mencicipi adonan dari sendok dengan senyum tipis tulus, mengangguk penuh harap, lalu mengaduk adonan baru di mangkuk. Gerak sekunder: uap adonan / lampu oven oranye lembut berkedip stabil.
- **Kamera**: Push-in lembut `6%` easing in-out.
- **Teks In-World & Overlay**: Buku resep utuh & terbaca. Label merah `#D93025` `"PERCOBAAN PERTAMA GOSONG"` (`26.0–29.5s`). Bubble Tara: `"SEMOGA IBU SUKA..."` (`27.6–30.5s`).
- **Negative Prompt**: *(baku di atas)*

### SHOT 5 | 31.0–40.0s | I -> M | proof 3
- **Karakter**: BAGAS (tas laptop abu) & TARA (celemek bunga pink, tepung di pipi).
- **Lokasi & Cahaya**: L2 DAPUR MALAM `2700K` + rim biru `#60A5FA`.
- **Aksi & Framing**:
  - `31.0–35.6s` (**I**): Insert struk belanja putih di atas meja kayu dapur (`>= 35%` lebar frame, tahan `4.6s >= 3.0s`): `"TEPUNG, TELUR, GULA, PANDAN, KRIM, KOTAK KUE" / "TOTAL Rp186.000"`. Spidol kuning 3D melingkari `"Rp186.000"` tepat `34.0–35.2s`.
  - `35.6–40.0s` (**M**): Bagas mendekat membaca struk dari balik bahu kiri Tara (`Z`-staggered, tidak menutupi wajah), mata Bagas melebar terkejut lalu melembut penuh penyesalan; Tara sedang merapikan kotak kue. Gerak sekunder: kipas exhaust/tirai jendela bergetar ringan.
- **Kamera**: Dolly-in pelan `5%` easing in-out.
- **Teks In-World & Overlay**: Struk utuh terbaca. Label biru `#1E4FD8` `"TARA PAKAI UANGNYA SENDIRI"` (`35.2–39.5s`).
- **Negative Prompt**: *(baku di atas)*

### SHOT 6 | 40.0–49.0s | M | turn
- **Karakter**: BAGAS (tas laptop, ekspresi menyesal lembut, tanpa marah) & TARA (celemek bunga, tepung di pipi, pemalu -> lega).
- **Lokasi & Cahaya**: L2 DAPUR MALAM `2700K` + rim biru jendela, wajah keduanya terang >= 35%.
- **Aksi & Framing**: `40.0–49.0s` (**M**): Bagas melangkah masuk ke dapur menaruh tas di kursi. Tara menoleh kaget lalu menunduk malu; Bagas tersenyum hangat dan menepuk kepala/bahu Tara lembut. Gerak sekunder: pantulan lampu di teko/alat dapur, daun pohon luar jendela bergoyang.
- **Kamera**: Slow truck-left `5%` easing in-out.
- **Teks In-World & Overlay**: Label hijau `#1E8E3E` `"BAGAS SADAR"` (`45.2–48.6s`). Bubble Bagas: `"KENAPA NGGAK BILANG, RA?"` (`40.6–43.0s`), Bubble Tara: `"TAKUT KAKAK KIRA PAMER."` (`43.1–45.6s`), Bubble Bagas: `"KAKAK YANG SALAH NILAI KAMU."` (`45.8–48.6s`).
- **Negative Prompt**: *(baku di atas)*

### SHOT 7 | 49.0–59.0s | M -> I | payoff 1
- **Karakter**: BAGAS (biru), AYU (mint), TARA (jaket jeans biru muda, tanpa celemek karena di ruang tamu L1). Stagger X & Z agar 3 orang duduk melingkar rapi.
- **Lokasi & Cahaya**: L1 RUANG TAMU `3200K` hangat, karpet & meja kopi rendah.
- **Aksi & Framing**:
  - `49.0–53.2s` (**M**): Bagas, Ayu, Tara duduk melingkar di karpet L1 menunduk ceria menulis bersama di atas kertas karton besar; Tara menulis angka kue, Ayu dan Bagas mengangguk setuju.
  - `53.2–59.0s` (**I**): Insert kertas besar `"PATUNGAN KEMAMPUAN"` (`>= 35%` lebar frame, tahan `5.8s >= 4.0s`): `"BAGAS: Rp500.000 - TEMPAT & DEKOR" / "AYU: Rp300.000 - MAKAN & HADIAH" / "TARA: Rp50.000 + KUE - KUE & UNDANGAN" / "TOTAL: Rp1.036.000"`. Spidol kuning 3D melingkari `"KUE"` tepat pada `54.0–55.2s`. Gerak sekunder: ujung kertas terangkat sedikit oleh angin kipas ruangan.
- **Kamera**: Push-in lembut `6%` easing in-out.
- **Teks In-World & Overlay**: Label hijau `#1E8E3E` `"BAGI ULANG SESUAI KEMAMPUAN"` (`51.5–57.5s`).
- **Negative Prompt**: *(baku di atas)*

### SHOT 8 | 59.0–68.0s | W | payoff 2
- **Karakter**: BAGAS (biru), AYU (mint), TARA (jaket jeans biru muda).
- **Lokasi & Cahaya**: L1 RUANG TAMU sore hari H (`3400K` cerah merata). Spanduk pesta `"SELAMAT ULANG TAHUN, BU!"` di dinding atas-tengah (aman di bawah zona atas, tidak bertumpuk dengan label), balon warna-warni menggantung.
- **Aksi & Framing**: `59.0–68.0s` (**W**): Bagas menggantung balon di sisi kiri, Ayu menata kotak/piring makanan di meja kanan, Tara meletakkan kue bolu pandan hijau berhiaskan 3 lilin menyala di tengah meja kopi, lalu ketiganya saling tersenyum dan tos pelan di tengah. Gerak sekunder: balon berayun pelan, nyala lilin kecil berkerlip hangat.
- **Kamera**: Dolly-in `7%` easing in-out.
- **Teks In-World & Overlay**: Spanduk `"SELAMAT ULANG TAHUN, BU!"` tampil utuh. Label hijau `#1E8E3E` `"SEMUA PUNYA PERAN"` (`61.0–66.5s`).
- **Negative Prompt**: *(baku di atas)*

### SHOT 9 | 68.0–76.0s | W -> M | payoff 3
- **Karakter**: IBU (Bu Rukmi 55, daster ungu `#8E6BB5`, kacamata, sanggul) + BAGAS + AYU + TARA. Stagger posisi horizontal & kedalaman Z agar empat wajah terlihat penuh dan bebas overlap `>10%`.
- **Lokasi & Cahaya**: L1 RUANG TAMU berdekorasi balon & spanduk, cahaya `3400K` hangat keemasan (BGM masuk F major!).
- **Aksi & Framing**:
  - `68.0–71.5s` (**W**): Ibu masuk dari pintu kiri sambil membuka pintu perlahan, terkejut menutup mulut; tiga saudara bertepuk tangan gembira (tanpa animasi mulut & tanpa lirik lagu ulang tahun).
  - `71.5–76.0s` (**M**): Ibu melangkah ke meja, mencicipi sepotong kue pandan dengan sendok kecil, matanya langsung berkaca haru tersenyum lebar; Tara di sampingnya meneteskan air mata lega dan bahagia. Gerak sekunder: balon mengayun, cahaya sore hangat bergeser lembut.
- **Kamera**: Dolly-in `6%` easing in-out.
- **Teks In-World & Overlay**: Label hijau `#1E8E3E` `"RASANYA PERSIS RESEP IBU"` (`72.2–75.7s`). Bubble Ibu: `"INI... RASA KUE IBU DULU."` (`71.6–75.0s`).
- **Negative Prompt**: *(baku di atas)*

### SHOT 10 | 76.0–82.0s | W | CTA
- **Karakter**: BAGAS, AYU, TARA, IBU (keempatnya lengkap dengan kostum masing-masing).
- **Lokasi & Cahaya**: L1 RUANG TAMU `3400K` hangat, spanduk `"SELAMAT ULANG TAHUN, BU!"` & kue pandan di meja depan.
- **Aksi & Framing**: `76.0–82.0s` (**W**): Keempatnya berpelukan hangat di belakang/samping meja kue sambil tersenyum lega (Ibu memeluk Tara di sisi kanan-tengah, Ayu dan Bagas merangkul di kedua sisi dengan Z/X staggered rapi sehingga 4 wajah tetap terbaca jelas!). Hold akhir `1.0s` (`81.0–82.0s`) sesuai G6. Gerak sekunder: balon pesta berayun pelan hingga tepat sebelum hold.
- **Kamera**: Crane-up lembut `5%` easing in-out hingga `81.0s`, lalu hold `1.0s`.
- **Teks In-World & Overlay**: Label oranye `#F57C00` `"ADIL BUKAN SELALU SAMA RATA"` (`77.2–81.5s`). Hard cut bersih tepat di akhir audio.
- **Negative Prompt**: *(baku di atas)*
