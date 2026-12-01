// Departemen ("anak" toko) di luar bouquet. Semua data dummy untuk prototype.
export const DEPTS = [
  { id: 'flowers', name: 'Bouquet', title: 'Bouquet & Bunga', desc: 'Rangkaian siap kirim untuk tiap momen', bg: '#FFDDE7', deep: '#FF9DBD', hero: 'blush-whisper',
    subs: [['birthday', 'Ulang tahun'], ['graduation', 'Wisuda'], ['anniversary', 'Anniversary'], ['just-because', 'Tanpa alasan']] },
  { id: 'diy', name: 'DIY', title: 'DIY Studio', desc: 'Alat dan bahan buat merangkai sendiri', bg: '#FFE8C2', deep: '#FFC15E', hero: 'kit-first-bloom',
    subs: [['kit', 'Paket DIY'], ['tools', 'Alat rangkai'], ['material', 'Kertas & pita'], ['craft', 'Bunga kreasi']] },
  { id: 'vase', name: 'Vas', title: 'Vas & Wadah', desc: 'Rumah cantik untuk bungamu', bg: '#D5ECD9', deep: '#8CCFA2', hero: 'vas-luna',
    subs: [['ceramic', 'Keramik'], ['glass', 'Kaca'], ['basket', 'Keranjang'], ['pot', 'Pot tanaman']] },
  { id: 'decor', name: 'Dekor', title: 'Dekor Estetik', desc: 'Sentuhan bunga untuk kamar dan meja', bg: '#E9DDFB', deep: '#BFA0EE', hero: 'dome-rose',
    subs: [['scent', 'Lilin & aroma'], ['preserved', 'Bunga abadi'], ['wall', 'Hiasan dinding'], ['table', 'Pernik meja']] },
  { id: 'gift', name: 'Hadiah', title: 'Gift Corner', desc: 'Kado, hampers, dan wadah hadiah', bg: '#FFDCD0', deep: '#FF9E80', hero: 'hampers-sunday',
    subs: [['hampers', 'Hampers'], ['box', 'Kotak hadiah'], ['bag', 'Tas & pembungkus'], ['card', 'Kartu & tag']] },
]
export const DEPT_BY_ID = Object.fromEntries(DEPTS.map((d) => [d.id, d]))
export const RECIPIENTS = [['partner', 'Pasangan'], ['mom', 'Mama'], ['friend', 'Sahabat'], ['work', 'Rekan kerja'], ['teacher', 'Guru']]

// [id, nama, harga, sub, filter warna, rating, ulasan, deskripsi, isi, info, penerima]
const R = {
  diy: [
    ['kit-first-bloom', 'First Bloom Kit', 189000, 'kit', 'pink', 4.9, 132, 'Paket lengkap untuk bouquet pertamamu. Semua sudah ditakar, tinggal ikuti kartu panduannya.', 'Gunting bunga|Floral foam|Kertas wrapping 5 lembar|Pita satin 3 m|Kartu panduan', 'Level:Pemula|Durasi:60 menit|Hasil:1 bouquet', 'friend|mom'],
    ['kit-pipe-tulip', 'Pipe Cleaner Tulip Kit', 79000, 'kit', 'pink|purple', 4.8, 208, 'Bikin lima tulip berbulu yang nggak pernah layu. Seru dikerjakan bareng teman.', 'Kawat bulu 60 batang|Kawat tangkai|Floral tape|Kertas wrapping', 'Level:Pemula|Durasi:45 menit|Hasil:5 tangkai', 'friend'],
    ['kit-pressed', 'Pressed Flower Kit', 145000, 'kit', 'pink', 4.7, 64, 'Awetkan bunga favoritmu lalu susun jadi karya dalam bingkai kayu.', 'Alat press kayu|Bingkai A5|Bunga kering campur|Pinset|Lem', 'Level:Sedang|Durasi:90 menit|Hasil:1 bingkai', 'friend|mom'],
    ['gunting-floris', 'Gunting Floris', 68000, 'tools', '', 4.8, 176, 'Gunting tajam dan ringan untuk memotong tangkai tanpa merusak seratnya.', 'Gunting|Sarung pelindung', 'Bahan:Baja|Panjang:18 cm|Berat:140 g', 'mom'],
    ['floral-foam', 'Eucalyptus Segar', 32000, 'craft', '', 4.6, 91, 'Tangkai eucalyptus segar untuk pelengkap rangkaian.', 'Eucalyptus 5 tangkai', 'Isi:5 tangkai|Panjang:40 cm|Tahan:2 minggu', ''],
    ['wire-tape', 'Kawat & Floral Tape', 28000, 'tools', '', 4.7, 118, 'Duo wajib untuk menguatkan dan merapikan tangkai.', 'Kawat 50 batang|Floral tape 27 m', 'Kawat:30 cm|Tape:27 m|Isi:2 item', ''],
    ['paper-dreamy', 'Kertas Kraft Wrapping', 45000, 'material', '', 4.8, 240, 'Kertas kraft tebal dengan warna cokelat natural.', 'Kertas 20 lembar', 'Ukuran:58×58 cm|Isi:20 lembar|Warna:Natural', 'friend'],
    ['ribbon-satin', 'Satin Ribbon Roll', 24000, 'material', 'pink|white', 4.9, 310, 'Pita satin lembut yang jatuh cantik dan mudah disimpul.', 'Pita 22 m', 'Lebar:2,5 cm|Panjang:22 m|Bahan:Satin', ''],
    ['dried-mix', 'Dried Flower Mix', 65000, 'craft', 'purple|white', 4.8, 155, 'Campuran lavender, bunny tail, dan statice kering untuk kreasi bebas.', 'Bunga kering 5 jenis', 'Isi:5 jenis|Panjang:30 cm|Tahan:1 tahun', 'mom'],
  ],
  vase: [
    ['vas-luna', 'Vas Luna', 159000, 'ceramic', 'white', 4.9, 144, 'Keramik bundar bertekstur halus, seimbang dengan bunga apa pun.', 'Vas keramik', 'Tinggi:20 cm|Bahan:Keramik|Warna:Ivory', 'mom|partner'],
    ['vas-senja', 'Vas Senja', 135000, 'ceramic', 'peach', 4.7, 82, 'Vas donat bertekstur halus untuk satu atau dua tangkai.', 'Vas keramik', 'Tinggi:26 cm|Bahan:Keramik|Warna:Terakota', 'mom|work'],
    ['vas-ruffle', 'Vas Kaca Bening', 119000, 'glass', 'blue', 4.8, 197, 'Kaca bening yang memantulkan cahaya pagi.', 'Vas kaca', 'Tinggi:18 cm|Bahan:Kaca|Warna:Bening', 'friend|partner'],
    ['bud-bottle', 'Bud Bottle Trio', 85000, 'glass', 'blue', 4.8, 126, 'Tiga botol mungil untuk sisa tangkai yang sayang dibuang.', 'Botol kaca 3 ukuran', 'Tinggi:8–15 cm|Bahan:Kaca|Isi:3 buah', 'friend|work'],
    ['keranjang-piknik', 'Keranjang Bunga', 110000, 'basket', 'yellow', 4.6, 58, 'Keranjang rotan anyam untuk rangkaian gaya kebun.', 'Keranjang rotan|Lapisan anti air', 'Lebar:28 cm|Bahan:Rotan|Lapisan:Ya', 'mom'],
    ['pot-mochi', 'Pot Mochi', 59000, 'pot', 'blue', 4.8, 163, 'Pot kecil membulat untuk tanaman di meja belajar.', 'Pot keramik|Tatakan', 'Diameter:12 cm|Bahan:Keramik|Lubang:Ya', 'friend|work|teacher'],
  ],
  decor: [
    ['lilin-peony', 'Lilin Peony', 89000, 'scent', 'pink', 4.9, 221, 'Lilin soy wax beraroma peony dan vanila yang menenangkan.', 'Lilin 150 g|Tutup kayu', 'Berat:150 g|Nyala:30 jam|Bahan:Soy wax', 'friend|work|teacher'],
    ['diffuser-jasmine', 'Reed Diffuser Jasmine', 125000, 'scent', 'white', 4.7, 87, 'Wangi melati lembut yang mengisi ruangan tanpa api.', 'Botol 100 ml|Stik rotan 6 buah', 'Isi:100 ml|Tahan:60 hari|Aroma:Melati', 'work|mom'],
    ['dome-rose', 'Everlasting Rose Dome', 265000, 'preserved', 'white', 4.9, 168, 'Mawar asli yang diawetkan dalam kubah kaca.', 'Mawar awetan|Kubah kaca|Alas kayu', 'Tinggi:22 cm|Tahan:2–3 tahun|Lampu:Tidak', 'partner'],
    ['wreath-musim', 'Wreath Musim Semi', 175000, 'wall', 'pink', 4.8, 61, 'Lingkaran bunga untuk menyambut tamu di pintu rumah.', 'Wreath bunga artifisial|Pengait', 'Diameter:32 cm|Bahan:Artifisial|Pengait:Ya', 'mom'],
    ['frame-herbarium', 'Bingkai Herbarium', 98000, 'wall', 'purple', 4.6, 53, 'Bunga press asli yang diapit dua kaca bening.', 'Bingkai kaca A5', 'Ukuran:A5|Bahan:Kaca & kayu|Gantung:Ya', 'teacher|friend'],
    ['mug-daisy', 'Mug Hangat', 72000, 'table', 'white|yellow', 4.8, 189, 'Mug keramik yang manis. Teman ngopi pagi hari.', 'Mug keramik', 'Isi:300 ml|Bahan:Keramik|Microwave:Ya', 'friend|work|teacher'],
    ['tray-bloom', 'Trinket Tray Bloom', 49000, 'table', 'pink', 4.7, 102, 'Piring kecil untuk cincin dan anting.', 'Tray keramik', 'Diameter:11 cm|Bahan:Keramik|Warna:Pink', 'friend|partner'],
  ],
  gift: [
    ['hampers-sunday', 'Slow Sunday Hampers', 325000, 'hampers', 'pink', 4.9, 97, 'Lilin, mug, dan bunga kering. Hadiah untuk hari yang pelan.', 'Lilin Peony|Mug Hangat|Bunga kering|Kartu kosong', 'Isi:4 item|Pita:Ya|Kartu:Ya', 'mom|friend|partner'],
    ['hampers-thanks', 'Thank You Box', 179000, 'hampers', 'peach', 4.8, 113, 'Paket kecil berisi teh bunga, tray, dan lilin mini.', 'Teh krisan|Trinket tray|Lilin mini|Kotak', 'Isi:3 item|Wadah:Kotak|Pita:Ya', 'teacher|work'],
    ['hatbox-rose', 'Kotak Kado Pink', 78000, 'box', 'pink', 4.8, 134, 'Kotak pink berpita untuk cokelat atau kado kecil.', 'Kotak|Pita', 'Ukuran:18 cm|Bahan:Karton|Tutup:Ya', 'partner|friend'],
    ['box-window', 'Kotak Kado Pita', 42000, 'box', 'peach', 4.7, 86, 'Kotak kado dengan pita dan sekat yang bisa dilepas.', 'Kotak|Sekat|Pita', 'Ukuran:20×20 cm|Bahan:Karton|Sekat:Ya', 'friend|work'],
    ['bag-bloom', 'Bloom Carry Bag', 35000, 'bag', 'pink', 4.8, 203, 'Tas khusus bouquet dengan bukaan lebar supaya kelopak aman.', 'Tas kertas', 'Tinggi:35 cm|Bahan:Kertas|Kuat:3 kg', 'friend|teacher'],
    ['bag-furoshiki', 'Kain Satin Pembungkus', 55000, 'bag', 'white', 4.6, 37, 'Kain pembungkus kado yang bisa dipakai berulang.', 'Kain 70×70 cm|Panduan lipat', 'Ukuran:70×70 cm|Bahan:Satin|Cuci:Ya', 'mom|work'],
    ['card-set', 'Flower Card Set', 38000, 'card', 'pink|white', 4.9, 178, 'Enam kartu ilustrasi bunga lengkap dengan amplop.', 'Kartu 6 desain|Amplop 6 buah', 'Ukuran:A6|Isi:6 set|Kertas:260 gsm', 'friend|teacher|work'],
  ],
}
const list = (s) => s.split('|').filter(Boolean)
const BEST = ['kit-first-bloom', 'kit-pipe-tulip', 'vas-luna', 'vas-ruffle', 'lilin-peony', 'dome-rose', 'hampers-sunday', 'card-set']
export const GOODS = Object.entries(R).flatMap(([dept, rows]) =>
  rows.map(([id, name, price, sub, colors, rating, reviews, description, inc, info, rec]) => ({
    id, name, price, dept, sub, colors: list(colors), rating, reviews, description,
    includes: list(inc), info: list(info).map((x) => x.split(':')),
    recipients: list(rec), bestSeller: BEST.includes(id),
  })),
)
