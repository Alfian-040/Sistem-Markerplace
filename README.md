# Panduan Menjalankan Proyek (Windows & macOS)

## Persiapan Awal
1. Pastikan **Node.js** (disarankan v20 atau v22+) sudah terpasang.
2. **Jangan menyalin folder `node_modules` antar OS** (misalnya dari Windows ke macOS). Selalu pasang dependensi sesuai OS masing-masing:
   ```bash
   npm install
   ```
3. Jalankan server pengembangan:
   ```bash
   npm run dev
   ```

## Alur Kerja Tim di Git
- Sebelum mulai mengerjakan fitur/perbaikan, ambil pembaruan terbaru:
  ```bash
  git pull
  ```
- Setelah selesai mengubah kode, periksa status, *commit*, lalu *push*:
  ```bash
  git status
  git add .
  git commit -m "pesan perubahan"
  git push
  ```
