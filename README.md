# Krona REST API (PWS)

Project Express.js, Sequelize, dan MySQL dengan relasi Pengguna, Tekanan Darah, Gejala, Kontrol Dokter, Obat, dan Gaya Hidup serta autentikasi JWT (access token & refresh token).

## Menjalankan di lokal

1. Clone repositori dan buka folder `0138_Krona_PWS` di VS Code.
2. Jalankan `npm ci` (atau `npm install`).
3. Salin `.env.example` menjadi `.env`, lalu isi konfigurasi MySQL lokal (`DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASS`, `DB_SSL`) dan dua secret JWT yang berbeda (`JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`). Pastikan database `krona_db` sudah dibuat.
4. Jalankan `npm run dev` (atau `npm start`).
5. Uji http://localhost:3000/api/health (mengembalikan JSON HTTP `200`). Swagger UI di `/api-docs` dan JSON OpenAPI di `/openapi.json` akan aktif setelah Tahap 5.

## Pengujian melalui Swagger UI

1. Buka `POST /api/auth/register`, klik **Try it out**, isi `nama`, `email`, dan `password`, kemudian **Execute**.
2. Buka `POST /api/auth/login`, isi email dan password yang sama, lalu salin nilai `accessToken` dari response.
3. Klik **Authorize**, masukkan token saja (tanpa awalan `Bearer `), klik **Authorize**, lalu **Close**.
4. Tambahkan catatan kontrol dokter melalui `POST /api/doctor-visits`, lalu catat `id_kontrol` dari hasilnya.
5. Tambahkan obat melalui `POST /api/medicines`. Isi `id_kontrol` dengan ID kontrol dokter milik akun yang sedang login. Contoh:

```json
{
  "id_kontrol": 1,
  "nama_obat": "Amlodipine",
  "dosis": "5 mg",
  "frekuensi": "1x sehari",
  "aturan_penggunaan": "Diminum pagi hari sesudah makan",
  "tanggal_mulai": "2026-12-16",
  "tanggal_akhir": null,
  "status": "aktif"
}
```
 Uji endpoint `GET`, `PUT`, dan `DELETE` untuk kelima fitur (`/api/blood-pressures`, `/api/symptoms`, `/api/doctor-visits`, `/api/medicines`, `/api/lifestyles`) sesuai kebutuhan. Untuk menghapus catatan kontrol dokter yang masih memiliki data obat, hapus data obat terkait terlebih dahulu (`409 Conflict`).

## Deployment Vercel

*Belum di-deploy — dijadwalkan pada Tahap 5.* Setelah selesai, commit/push perubahan ke GitHub lalu deploy ke Vercel dengan environment variable `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASS`, `DB_SSL=true`, `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, `JWT_ACCESS_EXPIRES`, dan `JWT_REFRESH_EXPIRES` sesuai `.env.example` menggunakan cloud MySQL (misalnya Aiven atau TiDB Cloud). Express app diekspor melalui `module.exports = app` di `src/app.js` agar siap untuk Vercel serverless tanpa memanggil `app.listen()`. Akses nantinya tersedia di `https://DOMAIN-VERCEL-ANDA/api-docs` dan `/openapi.json`, dengan server relatif `/api` serta aset Swagger UI yang dimuat dari jsDelivr CDN agar CSS/JS berjalan normal di Vercel (membutuhkan akses internet/CDN).

## Requirement

- `server.js`: menjalankan listener lokal Express (`PORT` dari `.env`) tanpa diekspor ke Vercel.
- `src/app.js`: konfigurasi aplikasi Express (`cors`, `express.json`, route `GET /api/health`, handler 404 JSON, dan global error handler) serta mengekspor `module.exports = app`.
- `src/middlewares/errorHandler.js`: penanganan error terpusat dengan response JSON.
- `.env.example`: contoh konfigurasi environment variable tanpa kredensial asli.
- `.gitignore`: mengecualikan `node_modules/`, `.env`, `.env.*` (kecuali `.env.example`), dan `.DS_Store`.
- `package.json`: mengatur `main: "server.js"`, dependensi (`express`, `sequelize`, `mysql2`, `bcryptjs`, `jsonwebtoken`, `express-validator`, `swagger-ui-express`, `swagger-jsdoc`), serta script `start` dan `dev`.

## Batas pengujian

Pengujian saat ini baru mencakup startup server lokal (`npm run dev`), respons HTTP `200` JSON pada `GET /api/health`, dan respons HTTP `404` JSON pada `GET /`. Koneksi database lewat Sequelize, sinkronisasi 6 tabel, autentikasi JWT, 5 endpoint CRUDS, validasi input, Swagger UI, serta deployment Vercel belum diuji. Folder `node_modules`, `.git`, file `.DS_Store`, dan `.env` asli sengaja tidak disertakan ke repositori. Jangan mengunggah kredensial ke GitHub.

## Progress & Tautan

- [x] **Tahap 1:** Inisialisasi Express, struktur folder, `.gitignore`, `.env.example`, `errorHandler`, dan `GET /api/health`.
- [ ] **Tahap 2:** Koneksi Sequelize MySQL, 6 model (`pengguna`, `tekanan_darah`, `gejala`, `kontrol_dokter`, `obat`, `gaya_hidup`), dan relasi FK.
- [ ] **Tahap 3:** Autentikasi JWT (`register`, `login`, `refresh`, `logout`) dan middleware proteksi.
- [ ] **Tahap 4:** CRUDS 5 fitur utama, validasi input, cek kepemilikan data, dan pagination.
- [ ] **Tahap 5:** Dokumentasi Swagger/OpenAPI (`/api-docs`), cloud MySQL, dan deployment Vercel.