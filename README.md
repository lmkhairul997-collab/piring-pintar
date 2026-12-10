# Piring Pintar

Pencatat gizi harian yang bisa dipasang di ponsel (PWA) dan dipakai tanpa internet.

## Fitur

- Catat makanan per waktu makan: sarapan, makan siang, makan malam, camilan.
- Daftar lebih dari 50 makanan dan minuman Indonesia, lengkap dengan pencarian.
- Tambah makanan sendiri dari label kemasan, lalu simpan ke daftar pribadi.
- Pantau kalori, protein, karbohidrat, lemak, serat, gula (maks. 50 g) dan kolesterol (maks. 300 mg).
- Pengaturan profil saat pertama dibuka: kebutuhan kalori, IMT, berat ideal, makro dan pembagian kalori per waktu makan (rumus Mifflin-St Jeor).
- Grafik 7 hari dan saran otomatis berdasarkan catatan hari itu.
- Data hanya disimpan di perangkat pengguna (localStorage), tidak dikirim ke server.

## Cara memasang di ponsel

1. Buka alamat aplikasi di Chrome (Android) atau Safari (iPhone).
2. Android: menu ⋮ → **Instal aplikasi** / **Tambahkan ke layar utama**.
   iPhone: tombol Bagikan → **Tambahkan ke Layar Utama**.

## Menerbitkan dengan GitHub Pages

**Settings → Pages → Build and deployment → Source: Deploy from a branch → Branch: `main` / `(root)` → Save.**
Setelah 1–2 menit aplikasi tersedia di `https://<nama-pengguna>.github.io/piring-pintar/`.

## Berkas

| Berkas | Isi |
|---|---|
| `index.html` | Seluruh aplikasi (HTML, CSS, JavaScript) |
| `manifest.webmanifest` | Nama, warna dan ikon untuk pemasangan |
| `sw.js` | Service worker agar bisa dibuka tanpa internet |
| `icons/` | Ikon aplikasi |

## Catatan

Nilai gizi adalah perkiraan per porsi umum dan bukan saran medis.
Untuk kondisi kesehatan khusus, konsultasikan dengan ahli gizi atau dokter.
