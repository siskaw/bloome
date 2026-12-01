# BLOOMÉ: Flower E-Commerce Prototype

> *Make Every Moment Bloom.*

Prototype web interaktif dari konsep aplikasi mobile e-commerce bunga BLOOMÉ. Proyek ini dibuat untuk portofolio **Business Analyst / System Analyst / UI-UX**. BLOOMÉ adalah toko bunga dengan lima departemen. Pengguna bisa menjelajahi bouquet siap pakai, merangkai bouquet sendiri dengan estimasi harga yang transparan, mencari bouquet sesuai anggaran, dan menyimpan pengingat momen spesial.

> ⚠️ **Proyek konsep.** Semua produk, harga, pembayaran, notifikasi, dan status pesanan adalah **simulasi** dengan data dummy. Tidak ada backend, payment gateway, atau transaksi nyata. Data demo hanya disimpan di `localStorage` browser.

## Menjalankan

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # output statis di dist/ (siap untuk Netlify / Vercel / GitHub Pages)
```

Di desktop, aplikasi tampil dalam bingkai ponsel 393 × 852 px, dengan panel samping berisi pintasan ke 4 user flow. Di ponsel, aplikasi tampil layar penuh.

## Stack

React 19 · Vite · Tailwind CSS v4 · React Router (HashRouter) · Zustand (state + persist) · lucide-react

## Departemen

| Departemen | Subkategori | Produk |
|---|---|---|
| Bouquet & Bunga | Ulang tahun, Wisuda, Anniversary, Tanpa alasan | 14 |
| DIY Studio | Paket DIY, Alat rangkai, Kertas & pita, Bunga kreasi | 9 |
| Vas & Wadah | Keramik, Kaca, Keranjang, Pot tanaman | 6 |
| Dekor Estetik | Lilin & aroma, Bunga abadi, Hiasan dinding, Pernik meja | 7 |
| Gift Corner | Hampers, Kotak hadiah, Tas & pembungkus, Kartu & tag (plus pencari kado per penerima dan anggaran) | 7 |

## Gambar

Semua gambar memakai foto [Unsplash](https://unsplash.com/license) dari CDN (butuh internet), termasuk tiap jenis dan warna bunga di Bloom Your Own. Foto hanya gambaran produk.
Menu dan kategori memakai ikon kartun buatan sendiri dalam grid lingkaran. Bloom Your Own juga menampilkan ilustrasi bentuk buket yang mengikuti pilihan pengguna.

## Fitur pembeda

| Fitur | Implementasi |
|---|---|
| **Bloom Your Own** | Stepper 5 langkah: Bunga → Wrapping → Susun → Kartu → Ringkasan. Di langkah Susun, posisi, ukuran, putaran, dan lapisan tiap tangkai bisa diatur (ketuk, geser, atau keyboard); susunannya ikut ke pesanan pemilik toko. Foto bunga asli dan estimasi harga terlihat di setiap langkah. |
| **Bloom on Budget** | Input rupiah dan preset. Hanya produk dengan harga ≤ anggaran yang tampil, diurutkan dari yang paling mendekati. Tersedia empty state dengan opsi ubah anggaran. |
| **Bloom Notes** | Kartu ucapan dengan 4 desain, template pesan, batas 200 karakter, dan live preview. Bisa dipakai di Bloom Your Own maupun di checkout. |
| **Bloom Moments** | Simpan momen tahunan atau sekali, pengingat H-1/H-3/H-7, hitung mundur, dan banner pengingat di Home. |

## Cakupan 20 layar dari laporan + halaman departemen

Splash · Onboarding · Login/Register · Home · Explore/Catalog · Product Detail · Bloom Your Own · Flower Selection · Wrapping Selection · Bloom Notes · Bouquet Preview · Bloom on Budget · Wishlist · Shopping Cart · Checkout · Order Confirmation · Order Tracking · Bloom Moments · Profile · Order History

## Pemetaan ke requirement

| ID | Requirement | Lokasi |
|---|---|---|
| FR-01 | Melihat katalog | `screens/Explore.jsx`, `screens/Home.jsx` |
| FR-02 | Mencari produk (kata kunci, jenis bunga, warna, kategori, harga) | `screens/Explore.jsx` |
| FR-03 | Membuat custom bouquet | `screens/BloomYourOwn.jsx` → `ByoFlowers` |
| FR-04 | Memilih wrapping | `ByoWrapping` |
| FR-05 | Estimasi harga dari komponen | `lib/pricing.js` → `customBreakdown` |
| FR-06 | Menambahkan ke cart | `store.js` → `addProductToCart`, `addCustomToCart` |
| FR-07 | Checkout dengan ringkasan transaksi dan pengiriman | `screens/Checkout.jsx` |
| FR-08 | Melihat status pesanan | `screens/Orders.jsx` → `OrderTracking` |

**Business rules yang diterapkan**

- BYO: minimal 1 jenis bunga sebelum bisa lanjut atau melihat ringkasan. Layar preview juga dijaga jika dibuka langsung lewat URL. Kartu bersifat opsional. Harga dihitung dari bunga, wrapping, tambahan, kartu, dan biaya merangkai. Pilihan bisa diubah dari ringkasan sebelum masuk keranjang.
- Budget: hanya menampilkan produk dengan harga ≤ anggaran. Jika tidak ada hasil, tampil pesan dan tombol ubah anggaran.
- Checkout: alamat, nomor HP, dan tanggal divalidasi. Ringkasan berisi item, kuantitas, ongkir dummy sesuai kurir yang dipilih pelanggan (5 pilihan, reguler atau same-day), diskon voucher (`BLOOMFIRST`, `ONGKIRFREE`), dan total. Pembayaran disimulasikan (pilihan bank dan e-wallet Indonesia dengan nomor VA tersamar dan QR demo, atau COD). Konfirmasi menghasilkan nomor pesanan dummy `BLM…`.
- Pesanan Saya: Belum Bayar → Dikemas (Order Placed, Preparing) → Dikirim (Ready to Ship) → Selesai (Delivered), atau Dibatalkan. Tagihan 15 menit yang tidak dibayar otomatis batal. Taskbar memakai 5 tab (laporan: 4) karena Pesanan ditambahkan.

**Acceptance criteria yang sudah diverifikasi manual**

- *Given* anggaran Rp150.000 → 28 produk tampil, semuanya ≤ Rp150.000.
- *Given* 3 tulip pink + 3 mawar merah + Korean Paper + baby's breath + kartu → Bouquet Preview menampilkan rincian per komponen dengan total Rp193.000.

## Design system

| Token | Hex | Penggunaan |
|---|---|---|
| Berry | `#BE1E56` | Tombol utama, harga, tab aktif |
| Leaf | `#1F5C45` | Bidang warna, status |
| Marigold | `#FFC247` | Aksen dan sorotan |
| Blush | `#FFDDE7` | Bidang lembut |
| Warm Ivory | `#FFF8F2` | Latar |
| Deep Mauve | `#4A2A35` | Teks |

Palet ini lebih tegas dari laporan awal, berdasarkan masukan bahwa versi pastel terasa kurang hidup.

Tipografi, empat gaya saja: **Judul** Playfair SemiBold 24, **Subjudul** Playfair SemiBold 18, **Isi** DM Sans 14 (tombol Medium, harga Bold), **Keterangan** DM Sans 12. Logo dikecualikan.

## Struktur

```
src/
  data/shop.js         departemen dan produk non-bouquet
  data/photos.js       peta foto Unsplash
  data/catalog.js      data dummy: produk, bunga, warna, wrapping, kartu, voucher
  lib/pricing.js       perhitungan harga BYO dan total checkout
  store.js             state global (Zustand + localStorage)
  components/          komponen UI reusable
  screens/             20 layar aplikasi
```

## Login

Daftar, masuk, lupa password (kode simulasi), dan keluar. Akun disimpan di browser dengan hash PBKDF2, dan data belanja terpisah per akun. Tamu bebas melihat katalog dan mengisi keranjang; checkout, pesanan, wishlist, dan momen perlu masuk. Ini bukan pengganti autentikasi server.

## Pembeda utama

- **Perjalanan buket:** untuk custom bouquet, pemilik mengunggah foto hasil. Pelanggan menyetujui atau minta revisi (1 kali); tanpa jawaban 30 menit dianggap setuju. Pesanan tidak bisa dikirim sebelum itu.
- **Kartu hidup:** surat dan susunan buket dititipkan di link/QR tanpa server. Penerima membuka amplop, buketnya mekar, dan bisa membaca makna bunga. Siapa pun yang punya link bisa membacanya.
- **Makna bunga:** tampil saat menyusun, di ringkasan, dan bisa jadi isi surat.
- **Stok tangkai:** tiap jenis dan warna punya stok yang berkurang saat dipesan dan kembali saat batal.
- **Chat dan ulasan:** pelanggan bertanya soal produk atau pesanan; ulasan hanya dari pesanan selesai dan bisa dibalas pemilik.

Pustaka QR: qrcode-generator (MIT).

## Coba tanpa daftar

Tombol **Coba sebagai Pelanggan** dan **Coba sebagai Pemilik toko** membuka akun contoh berisi pesanan fiktif di semua status. Datanya terpisah dari akun yang didaftarkan sendiri; stok dan produk tetap satu toko.

## Profil dan pengaturan

Status pesanan, aktivitas (wishlist, dilihat, ulasan, momen), layanan (voucher, alamat, pesan, bantuan), ubah profil (foto, nama, bio, data opsional), ganti password, notifikasi, privasi, kurangi gerakan, dan hapus akun (perlu password dan tanpa pesanan berjalan).

## Dua sudut pandang, satu toko

Sistem ini untuk satu toko, bukan marketplace.

- **Pelanggan:** katalog, keranjang, checkout, dan Pesanan Saya.
- **Pemilik toko** (satu akun): ringkasan penjualan, pesanan masuk (kemas, kirim, tolak, setujui pembatalan), produk (foto, nama, harga, deskripsi, stok, tampil/sembunyi, produk baru), dan voucher.

Stok berkurang saat pesanan dibuat dan kembali saat batal. Kedua sisi berbagi data di browser yang sama; untuk perangkat berbeda diperlukan backend.

## Yang belum diimplementasikan (sengaja di luar scope)

Backend dan database, autentikasi sungguhan, payment gateway, sinkronisasi stok, API kurir, push notification, dan hasil usability testing. Hasil pengujian baru akan dicantumkan setelah pengujian benar-benar dilakukan.
