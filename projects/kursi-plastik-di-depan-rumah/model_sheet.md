# Model & Property Sheet Terkunci — "Kursi Plastik di Depan Rumah" (MODUL 6)

Semua shot wajib merujuk ke aset kanonik yang dikunci pada [assets_rig.js](file:///e:/agentic_video/projects/kursi-plastik-di-depan-rumah/assets_rig.js) dan tervisualisasi di [model_sheet_visual.png](file:///e:/agentic_video/projects/kursi-plastik-di-depan-rumah/model_sheet_visual.png).

## 1. Spesifikasi Gaya Baku
- **Ruang 3D**: `L1 Teras Rumah Kakek` sore (`3000K` hangat, bayangan panjang lembut; ubin krem, dinding oker pudar, pagar besi hijau, pot tanaman, rumah Aldi terlihat di sepertiga kanan frame) + `L2 Jalan Aspal` depan rumah.
- **Karakter 2D Kartun**: Outline `#1A1A1A` `6–8 px`, warna flat kontras.
- **Tanpa Animasi Mulut (G13) & Tangan 5 Jari (G15)**: Mulut statis garis tertutup di seluruh 10 shot. Ekspresi hanya melalui mata, alis, kilau air mata tipis di S8 (`menangis` ringan, tidak berlebihan sesuai Titik Rawan), serta gestur bahu dan tangan 5 jari.

## 2. Daftar 2 Karakter Baku

| Karakter | Tinggi & Proporsi | Palet & Kostum Baku | Dominan | 6 Ekspresi Terkunci |
|---|---|---|---|---|
| **KAKEK (Kakek Sastro, 72)** | `1.66 m`, kurus, sedikit bungkuk | Kulit `#B9794B`, peci hitam kusam, kumis & alis putih, kaus oblong putih, sarung kotak hijau tua `#3A5F4B`, sandal jepit, tongkat bambu | Putih-Hijau Tua | Netral/Tenang, Senyum Hangat, Terkejut, Terharu, Berkaca-kaca Ringan, Tertawa/Lega |
| **ALDI (11)** | `1.34 m` (SD) | Kulit `#C99062`, rambut hitam cepak, topi merah sekolah `#D93025`, seragam SD merah-putih, ransel oranye `#F28C28` | Merah-Putih | Netral/Penasaran, Senyum Hangat, Terkejut, Terharu, Berkaca-kaca, Lega |

## 3. Lembar Properti & Teks In-World Terkunci
1. **2 Kursi Plastik Merah Identik (`#D93025`)**: geometri dan ukuran identik (`makeRedPlasticChair3D()`).
2. **Jam Dinding Analog Tua**: jarum jam dan menit tebal kontras agar terbaca jelas pada `14:40` (S4) serta `14:50 -> 14:55` (S7).
3. **Kertas Jadwal di Dinding**: `"JADWAL PULANG ALDI"` / `"SENIN - JUMAT: 14.45"`, selotip hanya di sudut atas (teks `100%` utuh tak tertutup), plus animasi lingkaran spidol kuning di sekitar `"14.45"` pada `34.0–35.2s`.
4. **Tongkat Bambu Kakek**, **Meja Bundar + 2 Gelas Teh + Toples Kerupuk**, **Ransel Oranye `#F28C28`**, dan **Kantong Belanja Kakek** (S8).
