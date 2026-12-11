# InventaPro — Manajemen Data Produk

Aplikasi web manajemen data produk dengan halaman Login dan Dashboard CRUD (*Create, Read, Update, Delete*) berbasis browser.

## Tech Stack
- **HTML5**
- **Tailwind CSS** (via CDN)
- **Vanilla JavaScript**
- **Lucide Icons** (via CDN)
- **localStorage** untuk persistensi data di browser

## Fitur Utama
- **Halaman Login**: Autentikasi pengguna dengan validasi form dan toggle tampilkan/sembunyikan password.
- **Dashboard CRUD**:
  - Ringkasan statistik produk (*Total Produk*, *Produk Tersedia*, *Stok Menipis / Habis*).
  - Pencarian real-time serta filter berdasarkan kategori dan status stok.
  - Tambah, ubah, dan hapus data produk.
  - Notifikasi toast untuk setiap aktivitas.

## Kredensial Demo
- **Email**: `admin@example.com`
- **Password**: `password123`

## Cara Menjalankan
1. Clone atau unduh repository ini.
2. Buka file `index.html` langsung di browser, atau jalankan server lokal:
   ```bash
   python -m http.server 8095
   ```
3. Buka `http://localhost:8095` di browser.
