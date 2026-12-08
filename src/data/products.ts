export type ProductCategory =
  | "Komputer"
  | "Audio"
  | "Aksesori"
  | "Perangkat Lain";

export interface ProductSpec {
  label: string;
  value: string;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  category: ProductCategory;
  price: number;
  stock: number;
  createdAt: string;
  featured: boolean;
  bannerTag?: string;
  tagline: string;
  description: string[];
  specs: ProductSpec[];
  images: string[];
}

export const CATEGORIES: ProductCategory[] = [
  "Komputer",
  "Audio",
  "Aksesori",
  "Perangkat Lain",
];

export const PRODUCTS: Product[] = [
  {
    id: "gm-01",
    slug: "corebook-14",
    name: "Corebook 14",
    category: "Komputer",
    price: 11490000,
    stock: 14,
    createdAt: "2026-11-28",
    featured: true,
    bannerTag: "Unggulan Komputer",
    tagline: "Laptop 14 inci, RAM 16GB, SSD 512GB, prosesor 8-core, baterai 18 jam.",
    description: [
      "Corebook 14 dirancang untuk kerja harian dan mobilitas tinggi dengan bobot 1,28 kg serta sasis aluminium penuh. Layar IPS 14 inci beresolusi 2240 x 1400 piksel memberi ruang baca lega untuk dokumen, kode, dan spreadsheet.",
      "Ditenagai prosesor 8-core efisiensi tinggi, RAM 16GB LPDDR5, dan SSD NVMe 512GB, laptop ini tetap senyap saat dipakai menyunting foto maupun panggilan video. Baterai 60Wh bertahan hingga 18 jam pemakaian kantor dalam satu kali pengisian.",
    ],
    specs: [
      { label: "Layar", value: "14 inci IPS 2.2K (2240 x 1400), 60Hz, anti-silau" },
      { label: "Prosesor", value: "Octa-core 8-core (hingga 4,4 GHz)" },
      { label: "Memori", value: "16GB LPDDR5 5200MHz" },
      { label: "Penyimpanan", value: "512GB SSD NVMe PCIe 4.0" },
      { label: "Baterai", value: "60Wh, daya tahan hingga 18 jam" },
      { label: "Port", value: "2x USB-C 40Gbps, 1x USB-A 3.2, 1x HDMI 2.1, jack 3,5 mm" },
      { label: "Bobot", value: "1,28 kg" },
    ],
    images: [
      "/products/corebook-14/1.png",
      "/products/corebook-14/2.png",
      "/products/corebook-14/3.png",
      "/products/corebook-14/4.png",
      "/products/corebook-14/5.png",
    ],
  },
  {
    id: "gm-02",
    slug: "corebook-16-studio",
    name: "Corebook 16 Studio",
    category: "Komputer",
    price: 17850000,
    stock: 6,
    createdAt: "2026-11-24",
    featured: false,
    tagline: "Laptop kerja 16 inci 120Hz, RAM 32GB, SSD 1TB, prosesor 12-core.",
    description: [
      "Corebook 16 Studio membawa layar 16 inci rasio 16:10 dengan refresh rate 120Hz dan kalibrasi warna sRGB 100% langsung dari pabrik. Cocok untuk penyuntingan video, desain antarmuka, dan kompilasi proyek besar.",
      "Sistem pendingin kipas ganda menjaga suhu tetap stabil di beban berat tanpa menurunkan kecepatan clock. Pembaca kartu SD ukuran penuh dan dua port USB-C 40Gbps memudahkan transfer data kamera di lapangan.",
    ],
    specs: [
      { label: "Layar", value: "16 inci IPS 2560 x 1600, 120Hz, 100% sRGB" },
      { label: "Prosesor", value: "12-core (hingga 4,8 GHz)" },
      { label: "Memori", value: "32GB LPDDR5X" },
      { label: "Penyimpanan", value: "1TB SSD NVMe PCIe 4.0" },
      { label: "Baterai", value: "84Wh, pengisian cepat USB-C 100W" },
      { label: "Port", value: "2x USB-C, 2x USB-A, 1x HDMI 2.1, pembaca kartu SD" },
      { label: "Bobot", value: "1,74 kg" },
    ],
    images: [
      "/products/corebook-16-studio/1.png",
      "/products/corebook-16-studio/2.png",
      "/products/corebook-16-studio/3.png",
      "/products/corebook-16-studio/4.png",
      "/products/corebook-16-studio/5.png",
    ],
  },
  {
    id: "gm-03",
    slug: "minidesk-s2",
    name: "MiniDesk S2",
    category: "Komputer",
    price: 7290000,
    stock: 0,
    createdAt: "2026-11-05",
    featured: false,
    tagline: "Komputer meja ringkas 16GB/512GB dengan dukungan dua layar 4K.",
    description: [
      "MiniDesk S2 menghadirkan komputer meja lengkap dalam kotak aluminium berukuran 13 x 13 cm yang tidak memakan ruang kerja. Mendukung dua monitor 4K 60Hz sekaligus melalui HDMI dan USB-C DisplayPort.",
      "Konsumsi daya rata-rata di bawah 25W saat bekerja ringan, lengkap dengan port Ethernet 2.5GbE untuk koneksi jaringan kabel yang stabil di kantor atau rumah.",
    ],
    specs: [
      { label: "Prosesor", value: "8-core Desktop Efisiensi Tinggi" },
      { label: "Memori", value: "16GB DDR5 SO-DIMM (dapat ditingkatkan ke 64GB)" },
      { label: "Penyimpanan", value: "512GB SSD NVMe" },
      { label: "Keluaran Layar", value: "2x HDMI 2.0 + 1x USB-C DisplayPort (4K 60Hz)" },
      { label: "Jaringan", value: "Wi-Fi 6E, Bluetooth 5.3, LAN 2.5GbE" },
      { label: "Dimensi", value: "130 x 130 x 52 mm" },
    ],
    images: [
      "/products/minidesk-s2/1.png",
      "/products/minidesk-s2/2.png",
      "/products/minidesk-s2/3.png",
      "/products/minidesk-s2/4.png",
      "/products/minidesk-s2/5.png",
    ],
  },
  {
    id: "gm-04",
    slug: "pulse-x",
    name: "Pulse X",
    category: "Audio",
    price: 2490000,
    stock: 22,
    createdAt: "2026-11-30",
    featured: true,
    bannerTag: "Unggulan Audio",
    tagline: "Headphone over-ear dengan active noise cancelling, baterai 30 jam, Bluetooth 5.3.",
    description: [
      "Pulse X adalah headphone nirkabel over-ear dengan peredam bising aktif (Active Noise Cancelling) empat mikrofon yang meredam suara mesin kabin dan keramaian kantor. Driver dinamis 40 mm disetel netral sehingga vokal dan instrumen tetap jernih.",
      "Baterai bertahan hingga 30 jam dengan ANC aktif, dan pengisian 10 menit lewat USB-C cukup untuk 4 jam pemakaian. Koneksi Bluetooth 5.3 mendukung perpindahan otomatis antar dua perangkat sekaligus.",
    ],
    specs: [
      { label: "Tipe", value: "Headphone Over-Ear Nirkabel" },
      { label: "Driver", value: "Dinamis 40 mm" },
      { label: "Peredam Bising", value: "Hybrid Active Noise Cancelling + Mode Transparan" },
      { label: "Konektivitas", value: "Bluetooth 5.3 (Multipoint 2 perangkat) & kabel 3,5 mm" },
      { label: "Baterai", value: "Hingga 30 jam (ANC aktif), pengisian USB-C" },
      { label: "Bobot", value: "245 gram" },
    ],
    images: [
      "/products/pulse-x/1.png",
      "/products/pulse-x/2.png",
      "/products/pulse-x/3.png",
      "/products/pulse-x/4.png",
      "/products/pulse-x/5.png",
    ],
  },
  {
    id: "gm-05",
    slug: "pulse-buds-lite",
    name: "Pulse Buds Lite",
    category: "Audio",
    price: 649000,
    stock: 35,
    createdAt: "2026-11-18",
    featured: false,
    tagline: "Earphone TWS ringan dengan ENC panggilan jernih dan total baterai 24 jam.",
    description: [
      "Pulse Buds Lite hadir dengan bobot tiap earbud hanya 4,2 gram dan tiga ukuran eartip silikon untuk pemakaian sepanjang hari. Mikrofon ganda memisahkan suara bicara dari angin saat menelepon di luar ruangan.",
      "Kotak pengisi daya ringkasnya memberi total waktu dengar hingga 24 jam dan sudah terlindungi sertifikasi IPX4 terhadap cipratan air.",
    ],
    specs: [
      { label: "Tipe", value: "In-Ear True Wireless (TWS)" },
      { label: "Driver", value: "10 mm Komposit" },
      { label: "Konektivitas", value: "Bluetooth 5.3" },
      { label: "Daya Tahan Baterai", value: "6 jam (earbud) + 18 jam (kotak pengisi daya)" },
      { label: "Ketahanan Air", value: "IPX4 (tahan cipratan keringat dan hujan ringan)" },
      { label: "Pengisian", value: "USB-C" },
    ],
    images: [
      "/products/pulse-buds-lite/1.png",
      "/products/pulse-buds-lite/2.png",
      "/products/pulse-buds-lite/3.png",
      "/products/pulse-buds-lite/4.png",
      "/products/pulse-buds-lite/5.png",
    ],
  },
  {
    id: "gm-06",
    slug: "koda-bar-mini",
    name: "Koda Bar Mini",
    category: "Audio",
    price: 890000,
    stock: 9,
    createdAt: "2026-11-10",
    featured: false,
    tagline: "Speaker meja stereo 20W dengan input USB-C audio dan Bluetooth 5.3.",
    description: [
      "Koda Bar Mini dirancang pas berada tepat di bawah monitor kerja tanpa menyita ruang kiri-kanan meja. Dua driver full-range 10W dan radiator pasif menghasilkan suara stereo seimbang untuk rapat daring, musik, dan video.",
      "Cukup satu kabel USB-C ke laptop untuk menyalurkan daya sekaligus sinyal audio digital tanpa adaptor tambahan.",
    ],
    specs: [
      { label: "Daya Keluaran", value: "20W RMS (2 x 10W)" },
      { label: "Input", value: "USB-C Audio, Bluetooth 5.3, AUX 3,5 mm" },
      { label: "Kontrol", value: "Tombol putar volume fisik dan tombol mode" },
      { label: "Dimensi", value: "380 x 72 x 68 mm" },
      { label: "Bobot", value: "760 gram" },
    ],
    images: [
      "/products/koda-bar-mini/1.png",
      "/products/koda-bar-mini/2.png",
      "/products/koda-bar-mini/3.png",
      "/products/koda-bar-mini/4.png",
      "/products/koda-bar-mini/5.png",
    ],
  },
  {
    id: "gm-07",
    slug: "keydeck-75",
    name: "KeyDeck 75",
    category: "Aksesori",
    price: 1150000,
    stock: 18,
    createdAt: "2026-11-26",
    featured: false,
    tagline: "Keyboard mekanik 75% hot-swappable dengan koneksi kabel, 2.4GHz, dan Bluetooth.",
    description: [
      "KeyDeck 75 mempertahankan tombol fungsi dan panah dalam tata letak 84 tombol yang hemat ruang. Menggunakan keycap PBT double-shot yang tidak mudah mengilap meski dipakai mengetik setiap hari.",
      "Soket hot-swap 5-pin memudahkan penggantian switch tanpa solder, disertai peredam silikon internal agar pantulan tombol terasa padat.",
    ],
    specs: [
      { label: "Tata Letak", value: "75% (84 tombol)" },
      { label: "Switch", value: "Tactile Linear Pre-lubed (Hot-swappable 5-pin)" },
      { label: "Keycap", value: "PBT Double-Shot" },
      { label: "Konektivitas", value: "USB-C kabel, Wireless 2.4GHz, Bluetooth 5.1" },
      { label: "Baterai", value: "4000 mAh (hingga 120 jam tanpa lampu latar)" },
      { label: "Kompatibilitas", value: "Windows, macOS, Linux" },
    ],
    images: [
      "/products/keydeck-75/1.png",
      "/products/keydeck-75/2.png",
      "/products/keydeck-75/3.png",
      "/products/keydeck-75/4.png",
      "/products/keydeck-75/5.png",
    ],
  },
  {
    id: "gm-08",
    slug: "glide-m1",
    name: "Glide M1",
    category: "Aksesori",
    price: 420000,
    stock: 0,
    createdAt: "2026-10-29",
    featured: false,
    tagline: "Mouse nirkabel ergonomis dengan klik senyap dan sensor presisi 4000 DPI.",
    description: [
      "Glide M1 dibentuk mengikuti lekuk telapak tangan kanan agar pergelangan tetap rileks selama sesi kerja panjang. Switch klik kiri dan kanan dibuat senyap sehingga nyaman dipakai di ruang kerja bersama.",
      "Mendukung perpindahan cepat hingga 3 perangkat lewat tombol di bagian bawah menggunakan dongle 2.4GHz maupun Bluetooth.",
    ],
    specs: [
      { label: "Sensor", value: "Optik 800 / 1600 / 2400 / 4000 DPI" },
      { label: "Tombol", value: "6 tombol (klik kiri/kanan senyap)" },
      { label: "Konektivitas", value: "Dongle USB 2.4GHz + Bluetooth (3 kanal)" },
      { label: "Pengisian", value: "Baterai isi ulang USB-C (hingga 60 hari)" },
      { label: "Bobot", value: "88 gram" },
    ],
    images: [
      "/products/glide-m1/1.png",
      "/products/glide-m1/2.png",
      "/products/glide-m1/3.png",
      "/products/glide-m1/4.png",
      "/products/glide-m1/5.png",
    ],
  },
  {
    id: "gm-09",
    slug: "voltbrick-65w",
    name: "VoltBrick 65W GaN",
    category: "Aksesori",
    price: 349000,
    stock: 40,
    createdAt: "2026-11-15",
    featured: false,
    tagline: "Adaptor pengisi daya GaN 65W dengan 2 port USB-C, 1 USB-A, dan kabel 1,5 m.",
    description: [
      "VoltBrick 65W menggunakan komponen Gallium Nitride (GaN) sehingga ukurannya 45% lebih kecil dibanding adaptor laptop konvensional. Satu port USB-C mampu menyalurkan daya penuh 65W PD untuk mengisi Corebook 14 maupun tablet.",
      "Dalam paket pembelian sudah tersedia kabel USB-C ke USB-C 100W sepanjang 1,5 meter dengan balutan nilon tahan tekuk.",
    ],
    specs: [
      { label: "Keluaran Total", value: "Maksimum 65W Power Delivery 3.0 & PPS" },
      { label: "Port", value: "2x USB-C + 1x USB-A" },
      { label: "Teknologi", value: "GaN (Gallium Nitride) suhu rendah" },
      { label: "Proteksi", value: "Proteksi arus berlebih, panas, dan korsleting" },
      { label: "Kelengkapan", value: "Unit charger + kabel USB-C to USB-C 1,5 m" },
    ],
    images: [
      "/products/voltbrick-65w/1.png",
      "/products/voltbrick-65w/2.png",
      "/products/voltbrick-65w/3.png",
      "/products/voltbrick-65w/4.png",
      "/products/voltbrick-65w/5.png",
    ],
  },
  {
    id: "gm-10",
    slug: "tabnote-11",
    name: "TabNote 11",
    category: "Perangkat Lain",
    price: 5390000,
    stock: 11,
    createdAt: "2026-12-01",
    featured: true,
    bannerTag: "Produk Terbaru",
    tagline: "Tablet 11 inci 90Hz, RAM 8GB, penyimpanan 256GB, mendukung stylus magnetik.",
    description: [
      "TabNote 11 menggabungkan layar 11 inci 90Hz berpanel matte-like untuk mencatat, membaca dokumen PDF, dan membuat sketsa tanpa pantulan lampu ruangan. Stylus magnetiknya menempel langsung di sisi atas bodi.",
      "Kapasitas penyimpanan 256GB dapat diperluas lewat slot microSD, dan empat speaker simetris memberi suara merata saat orientasi lanskap.",
    ],
    specs: [
      { label: "Layar", value: "11 inci IPS 2000 x 1200, 90Hz" },
      { label: "Memori & Storage", value: "8GB RAM / 256GB UFS 3.1 (slot microSD hingga 1TB)" },
      { label: "Stylus", value: "Mendukung 4096 tingkat tekanan (termasuk dalam paket)" },
      { label: "Baterai", value: "8000 mAh, pengisian 33W USB-C" },
      { label: "Audio", value: "4 speaker stereo" },
      { label: "Ketebalan", value: "6,9 mm, bobot 465 gram" },
    ],
    images: [
      "/products/tabnote-11/1.png",
      "/products/tabnote-11/2.png",
      "/products/tabnote-11/3.png",
      "/products/tabnote-11/4.png",
      "/products/tabnote-11/5.png",
    ],
  },
  {
    id: "gm-11",
    slug: "viewcam-2k",
    name: "ViewCam 2K",
    category: "Perangkat Lain",
    price: 780000,
    stock: 15,
    createdAt: "2026-11-12",
    featured: false,
    tagline: "Webcam QHD 1440p 60fps dengan autofokus cepat dan penutup lensa fisik.",
    description: [
      "ViewCam 2K menangkap gambar tajam pada resolusi 2560 x 1440 piksel 60fps dengan penyesuaian pencahayaan otomatis untuk ruangan redup. Mikrofon stereo terarah menangkap suara depan layar dengan jelas.",
      "Dilengkapi penutup lensa geser fisik untuk menjaga privasi ketika kamera tidak digunakan, serta ulir tripod standar di bagian penjepit monitor.",
    ],
    specs: [
      { label: "Resolusi", value: "2560 x 1440 (2K QHD) @ 60fps / 1080p @ 60fps" },
      { label: "Sudut Pandang", value: "78 derajat dengan autofokus" },
      { label: "Privasi", value: "Penutup lensa fisik terintegrasi" },
      { label: "Mikrofon", value: "Dual omnidirectional noise reduction" },
      { label: "Koneksi", value: "USB-C / USB-A plug-and-play" },
    ],
    images: [
      "/products/viewcam-2k/1.png",
      "/products/viewcam-2k/2.png",
      "/products/viewcam-2k/3.png",
      "/products/viewcam-2k/4.png",
      "/products/viewcam-2k/5.png",
    ],
  },
  {
    id: "gm-12",
    slug: "vaultdrive-1tb",
    name: "VaultDrive 1TB",
    category: "Perangkat Lain",
    price: 1390000,
    stock: 27,
    createdAt: "2026-11-20",
    featured: false,
    tagline: "SSD eksternal saku 1TB USB 3.2 Gen 2 dengan kecepatan baca hingga 1050 MB/s.",
    description: [
      "VaultDrive 1TB menyimpan proyek foto RAW, video 4K, dan cadangan sistem dalam bodi aluminium tahan benturan seukuran kartu nama. Kecepatan transfer hingga 1050 MB/s memangkas waktu salin file besar.",
      "Langsung dikenali di Windows, macOS, tablet USB-C, maupun konsol tanpa instalasi driver tambahan.",
    ],
    specs: [
      { label: "Kapasitas", value: "1TB NVMe Eksternal" },
      { label: "Antarmuka", value: "USB 3.2 Gen 2 (10Gbps)" },
      { label: "Kecepatan Baca / Tulis", value: "Hingga 1050 MB/s / 980 MB/s" },
      { label: "Ketahanan", value: "Casing aluminium tahan jatuh hingga 2 meter" },
      { label: "Kelengkapan", value: "Kabel USB-C to USB-C dan adaptor USB-A" },
    ],
    images: [
      "/products/vaultdrive-1tb/1.png",
      "/products/vaultdrive-1tb/2.png",
      "/products/vaultdrive-1tb/3.png",
      "/products/vaultdrive-1tb/4.png",
      "/products/vaultdrive-1tb/5.png",
    ],
  },
];

export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function getProductBySlug(slug: string): Product | undefined {
  return PRODUCTS.find((p) => p.slug === slug);
}

export function getSimilarProducts(product: Product, limit = 5): Product[] {
  const sameCategory = PRODUCTS.filter(
    (p) => p.category === product.category && p.id !== product.id
  );
  const others = PRODUCTS.filter(
    (p) => p.category !== product.category && p.id !== product.id
  );
  return [...sameCategory, ...others].slice(0, limit);
}
