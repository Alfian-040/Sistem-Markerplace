# LOKALO (frontend lengkap)

Sistem Informasi Marketplace Berbasis Web untuk Mendukung Digitalisasi Penjualan Produk UMKM.
Frontend React + Vite. Data disimpan di localStorage browser (backend menyusul).

## Menjalankan

    npm install
    npm run dev

Buka alamat yang tertulis di Terminal (sesuai pengaturan proyek: http://localhost:5174).

## Akun untuk masuk

| Role | Email | Password |
|---|---|---|
| Pemilik Marketplace | pemilik@pasarumkm.id | pemilik123 |
| Penjual (aktif) | sari@dapurbusari.id | penjual123 |
| Penjual (menunggu persetujuan) | joko@anyaman.id | penjual123 |
| Pembeli | budi@mail.com | pembeli123 |

## Mengembalikan data awal

Buka DevTools browser > Application > Local Storage, hapus kunci yang diawali "pasarumkm-", lalu muat ulang.

## Catatan Windows

Prasyarat: Node.js LTS (https://nodejs.org). Jalankan perintah di PowerShell atau Command Prompt
dari dalam folder proyek. Folder `node_modules` sengaja tidak disertakan (berisi biner macOS),
jadi `npm install` wajib dijalankan sekali.
