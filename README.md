# BLOOMÉ: Flower E-Commerce Prototype

> *Make Every Moment Bloom.*

Prototype web interaktif dari konsep aplikasi mobile e-commerce bunga BLOOMÉ. Proyek ini dibuat untuk portofolio **Business Analyst / System Analyst / UI-UX**. Pengguna bisa menjelajahi bouquet siap pakai, merangkai bouquet sendiri dengan estimasi harga yang transparan, mencari bouquet sesuai anggaran, dan menyimpan pengingat momen spesial.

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

Ilustrasi bouquet dibuat sebagai **SVG yang dirakit dari komponen** (jenis bunga, warna, wrapping, filler), bukan foto. Karena itu, preview di Bloom Your Own selalu sesuai dengan pilihan pengguna.

## Fitur pembeda

| Fitur | Implementasi |
|---|---|
| **Bloom Your Own** | Stepper 4 langkah: Bunga dan warna → Wrapping dan tambahan → Kartu → Ringkasan. Live preview dan estimasi harga terlihat di setiap langkah. |
| **Bloom on Budget** | Input rupiah dan preset. Hanya produk dengan harga ≤ anggaran yang tampil, diurutkan dari yang paling mendekati. Tersedia empty state dengan opsi ubah anggaran. |
| **Bloom Notes** | Kartu ucapan dengan 4 desain, template pesan, batas 200 karakter, dan live preview. Bisa dipakai di Bloom Your Own maupun di checkout. |
| **Bloom Moments** | Simpan momen tahunan atau sekali, pengingat H-1/H-3/H-7, hitung mundur, dan banner pengingat di Home. |

## Cakupan 20 layar (sesuai IA di laporan)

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
- Checkout: alamat, nomor HP, dan tanggal divalidasi. Ringkasan berisi item, kuantitas, ongkir dummy (reguler Rp15.000, same-day Rp30.000), diskon voucher (`BLOOMFIRST`, `ONGKIRFREE`), dan total. Konfirmasi lewat modal menghasilkan nomor pesanan dummy `BLM…`.
- Status pesanan: Order Placed → Preparing → Ready to Ship → Delivered, digerakkan oleh tombol "Simulasikan tahap berikutnya".

**Acceptance criteria yang sudah diverifikasi manual**

- *Given* anggaran Rp150.000 → rekomendasi yang tampil: Rp150.000, Rp145.000, Rp135.000, Rp95.000, Rp75.000 (semuanya ≤ anggaran).
- *Given* 3 tulip pink + 3 mawar merah + Korean Paper + baby's breath + kartu → Bouquet Preview menampilkan rincian per komponen dengan total Rp193.000.

## Design system

| Token | Hex | Penggunaan |
|---|---|---|
| Blush Pink | `#F8E7EB` | Highlight, card lembut |
| Warm Ivory | `#FFF8F2` | Background utama |
| Dusty Rose | `#DDA5B5` | Primary button, aksen (teks tombol memakai `#3E2E33` agar kontras cukup) |
| Sage Green | `#A8B59A` | Aksen natural, status selesai |
| Deep Mauve | `#5B454B` | Teks dan heading |

Tipografi: **Playfair Display** untuk logo dan heading editorial, **DM Sans** untuk UI. Komponen reusable ada di `src/components/`: Button, Chip, QuantitySelector, Modal, BottomSheet, Toast, EmptyState, ProductCard, Bouquet, GreetingCard, BottomNav.

## Struktur

```
src/
  data/catalog.js      data dummy: produk, bunga, warna, wrapping, kartu, voucher
  lib/pricing.js       perhitungan harga BYO dan total checkout
  store.js             state global (Zustand + localStorage)
  components/          komponen UI reusable dan ilustrasi SVG
  screens/             20 layar aplikasi
```

## Yang belum diimplementasikan (sengaja di luar scope)

Backend dan database, autentikasi sungguhan, payment gateway, sinkronisasi stok, API kurir, push notification, dan hasil usability testing. Hasil pengujian baru akan dicantumkan setelah pengujian benar-benar dilakukan.
