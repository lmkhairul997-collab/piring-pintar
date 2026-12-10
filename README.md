# Piring Pintar

Pencatat gizi harian yang bisa dipasang di ponsel (PWA) dan dipakai tanpa internet.

## Fitur

- Catat makanan per waktu makan: sarapan, makan siang, makan malam, camilan.
- Daftar lebih dari 50 makanan dan minuman Indonesia, lengkap dengan pencarian.
- Tambah makanan sendiri dari label kemasan, lalu simpan ke daftar pribadi.
- Pantau kalori, protein, karbohidrat, lemak, serat, gula (maks. 50 g) dan kolesterol (maks. 300 mg).
- Pengaturan profil saat pertama dibuka: kebutuhan kalori, IMT, berat ideal, makro dan pembagian kalori per waktu makan (rumus Mifflin-St Jeor).
- Grafik 7 hari dan saran otomatis berdasarkan catatan hari itu.
- Analisis AI dari foto atau teks makanan, serta saran AI (butuh hosting Netlify dan kunci API Anthropic).
- Catatan disimpan di perangkat pengguna (localStorage). Foto dan teks hanya dikirim ke AI saat tombol Analisis atau Saran ditekan.

## Cara memasang di ponsel

1. Buka alamat aplikasi di Chrome (Android) atau Safari (iPhone).
2. Android: menu ⋮ → **Instal aplikasi** / **Tambahkan ke layar utama**.
   iPhone: tombol Bagikan → **Tambahkan ke Layar Utama**.

## Menerbitkan dengan GitHub Pages

**Settings → Pages → Build and deployment → Source: Deploy from a branch → Branch: `main` / `(root)` → Save.**
Setelah 1–2 menit aplikasi tersedia di `https://<nama-pengguna>.github.io/piring-pintar/`.

## Menerbitkan dengan Netlify (dengan AI)

1. Netlify → **Add new project → Import an existing project → GitHub** → pilih `piring-pintar`.
2. Biarkan pengaturan build apa adanya (dibaca dari `netlify.toml`), lalu **Deploy**.
3. **Project configuration → Environment variables → Add a variable**:
   - `ANTHROPIC_API_KEY` = kunci API dari console.anthropic.com (tandai sebagai *secret*).
   - Opsional `MODEL` untuk mengganti model AI (bawaan: `claude-opus-5-5`).
4. **Deploys → Trigger deploy → Deploy project** agar variabel terbaca.
5. Di Anthropic Console, atur **batas pengeluaran bulanan** (Limits) agar biaya terkendali.

Tanpa `ANTHROPIC_API_KEY`, aplikasi otomatis berjalan dalam mode manual (fitur AI disembunyikan).

## Berkas

| Berkas | Isi |
|---|---|
| `index.html` | Seluruh aplikasi (HTML, CSS, JavaScript) |
| `manifest.webmanifest` | Nama, warna dan ikon untuk pemasangan |
| `sw.js` | Service worker agar bisa dibuka tanpa internet |
| `icons/` | Ikon aplikasi |
| `netlify/functions/gizi.mjs` | Server AI: menyimpan kunci API secara rahasia dan meneruskan permintaan ke Claude |
| `netlify.toml`, `package.json` | Pengaturan Netlify dan dependensi |

## Catatan

Nilai gizi adalah perkiraan per porsi umum dan bukan saran medis.
Untuk kondisi kesehatan khusus, konsultasikan dengan ahli gizi atau dokter.
