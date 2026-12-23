# Krona REST API (PWS)

Project Express.js, Sequelize, dan MySQL dengan relasi Pengguna, Tekanan Darah, Gejala, Kontrol Dokter, Obat, dan Gaya Hidup serta autentikasi JWT (access token & refresh token).

## Menjalankan di lokal

1. Clone repositori dan buka folder `0138_Krona_PWS` di VS Code.
2. Jalankan `npm ci` (atau `npm install`).
3. Salin `.env.example` menjadi `.env`, lalu isi konfigurasi MySQL lokal (`DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASS`, `DB_SSL=false`, kosongkan `DB_SSL_CA` untuk lokal) dan dua secret JWT yang berbeda (`JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`). Pastikan database `krona_db` sudah dibuat.
4. Jalankan `npm run db:sync` untuk menguji koneksi MySQL dan menyinkronkan 6 tabel beserta relasi foreign key ke `krona_db` (opsional: periksa tabel dan diagram relasinya di DBeaver Community).
5. Jalankan `npm run dev` (atau `npm start`).
6. Uji http://localhost:3000/api/health (mengembalikan JSON HTTP `200`). Swagger UI aktif di http://localhost:3000/api-docs dan spesifikasi OpenAPI tersedia di http://localhost:3000/openapi.json.

## Pengujian melalui Swagger UI

1. Buka Swagger UI lokal (http://localhost:3000/api-docs) atau produksi (https://0138-krona-api.vercel.app/api-docs), pilih `POST /api/auth/register`, klik **Try it out**, isi `nama`, `email`, dan `password`, kemudian **Execute**.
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

Uji endpoint `GET`, `PUT`, dan `DELETE` untuk kelima fitur (`/api/blood-pressures`, `/api/symptoms`, `/api/doctor-visits`, `/api/medicines`, `/api/lifestyles`) serta `GET /api/blood-pressures/stats` sesuai kebutuhan. Untuk menghapus catatan kontrol dokter yang masih memiliki data obat, hapus data obat terkait terlebih dahulu (`409 Conflict`).

## Deployment Vercel

Backend REST API Krona telah di-deploy ke **Vercel** (Serverless Function) dan terhubung ke cloud database **Aiven MySQL** dengan verifikasi SSL.

- **API Root:** https://0138-krona-api.vercel.app
- **Base URL (Client / Retrofit):** `https://0138-krona-api.vercel.app/api/`
- **Health Check:** https://0138-krona-api.vercel.app/api/health
- **Swagger UI:** https://0138-krona-api.vercel.app/api-docs
- **OpenAPI Spec:** https://0138-krona-api.vercel.app/openapi.json

### Environment Variables (Production)

Atur variabel berikut di **Vercel → Settings → Environment Variables** (jangan pernah meng-commit nilai asli `.env` maupun file sertifikat `ca.pem`):

| Variabel | Keterangan |
| --- | --- |
| `NODE_ENV` | `production` |
| `DB_HOST` | Host server Aiven MySQL |
| `DB_PORT` | Port koneksi Aiven MySQL |
| `DB_NAME` | Nama database |
| `DB_USER` | Username database |
| `DB_PASS` | Password database |
| `DB_SSL` | `true` (wajib untuk Aiven MySQL) |
| `DB_SSL_CA` | Isi sertifikat CA (`-----BEGIN CERTIFICATE----- ... -----END CERTIFICATE-----`) |
| `JWT_ACCESS_SECRET` | Secret key acak untuk menandatangani `accessToken` |
| `JWT_REFRESH_SECRET` | Secret key acak untuk menandatangani `refreshToken` (berbeda dari access secret) |
| `JWT_ACCESS_EXPIRES` | Masa berlaku `accessToken` (mis. `15m`) |
| `JWT_REFRESH_EXPIRES` | Masa berlaku `refreshToken` (mis. `7d`) |

Express app diekspor melalui `module.exports = app` di `src/app.js` agar siap berjalan di Vercel serverless tanpa memanggil `app.listen()`. Aset Swagger UI dimuat dari jsDelivr CDN agar CSS/JS tampil normal di Vercel (membutuhkan akses internet/CDN), dengan server relatif `/api`.

## Requirement

- `server.js`: memverifikasi koneksi database melalui `sequelize.authenticate()` lalu menjalankan listener lokal Express (`PORT` dari `.env`) tanpa diekspor ke Vercel.
- `src/app.js`: konfigurasi aplikasi Express (`cors`, `express.json`, route `GET /`, `GET /api/health`, Swagger UI `/api-docs`, `/openapi.json`, route `/api/auth`, 5 route fitur utama, handler 404 JSON, dan global error handler) serta mengekspor `module.exports = app`.
- `src/config/database.js`: konfigurasi koneksi Sequelize untuk MySQL (`DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASS`, dukungan `DB_SSL` dan sertifikat CA `DB_SSL_CA`, serta opsi global `timestamps`, `underscored`, dan `freezeTableName`).
- `src/config/syncDb.js`: skrip terpisah untuk mengecek koneksi dan menjalankan `sequelize.sync()` ke `krona_db` agar sinkronisasi tidak berjalan otomatis saat serverless cold start di Vercel.
- `src/models/`: 6 model Sequelize (`Pengguna.js`, `TekananDarah.js`, `Gejala.js`, `KontrolDokter.js`, `Obat.js`, `GayaHidup.js`) dan `index.js` untuk asosiasi serta constraint foreign key (`ON DELETE CASCADE` dan `ON UPDATE CASCADE` untuk `id_user` menuju `pengguna`; `ON DELETE RESTRICT` dan `ON UPDATE CASCADE` untuk `id_kontrol` dari `kontrol_dokter` ke `obat`). Model `Pengguna` menerapkan normalisasi email dan `defaultScope` untuk mengecualikan `password_hash`.
- `src/utils/jwt.js`: helper pembuatan dan verifikasi JWT (`access` dan `refresh`) dengan klaim `id_user`, `role`, dan `type`.
- `src/utils/queryHelper.js`: helper pagination (`page`, `limit`, `meta`), filter rentang tanggal (`DATE`/`DATEONLY`), dan `pickFields` untuk mencegah *mass assignment*.
- `src/middlewares/authMiddleware.js`: verifikasi Bearer access token untuk endpoint terproteksi.
- `src/middlewares/validateRequest.js`: formatter respons `400` dari hasil validasi `express-validator`.
- `src/middlewares/errorHandler.js`: penanganan error terpusat dengan response JSON.
- `src/validators/`: validator input untuk autentikasi (`authValidator.js`) dan 5 fitur utama (`bloodPressureValidator.js`, `symptomValidator.js`, `doctorVisitValidator.js`, `medicineValidator.js`, `lifestyleValidator.js`).
- `src/controllers/`: logika autentikasi (`authController.js`) dan CRUDS 5 fitur utama dengan cek kepemilikan `id_user` (`bloodPressureController.js`, `symptomController.js`, `doctorVisitController.js`, `medicineController.js`, `lifestyleController.js`), termasuk statistik `GET /api/blood-pressures/stats`, relasi obat pada detail kontrol dokter, serta proteksi hapus `409 Conflict` pada kontrol dokter yang masih memiliki obat.
- `src/routes/`: routing `/api/auth`, `/api/blood-pressures`, `/api/symptoms`, `/api/doctor-visits`, `/api/medicines`, dan `/api/lifestyles`.
- `.env.example`: contoh konfigurasi environment variable tanpa kredensial asli (termasuk `DB_SSL_CA`).
- `.gitignore`: mengecualikan `node_modules/`, `.env`, `.env.*` (kecuali `.env.example`), `*.pem`, dan `.DS_Store`.
- `package.json`: mengatur `main: "server.js"`, dependensi (`express`, `sequelize`, `mysql2`, `bcryptjs`, `jsonwebtoken`, `express-validator`, `swagger-ui-express`, `swagger-jsdoc`), serta script `start`, `dev`, dan `db:sync`.

Catatan skema: kolom `dosis` dan `frekuensi` pada `obat` serta `target` pada `gaya_hidup` ditambahkan mengikuti kebutuhan FR di SRS, dan seluruh tabel memuat kolom teknis `created_at` serta `updated_at` dari Sequelize. Nilai `ENUM` pada `tingkat_keparahan`, `status`, dan `kategori` masih menunggu konfirmasi akhir apabila perlu disesuaikan ke `VARCHAR`.

## Batas pengujian

Pengujian lokal mencakup startup server (`npm run dev`), verifikasi `sequelize.authenticate()` ke MySQL lokal, `GET /api/health` (`200`), sinkronisasi 6 tabel `InnoDB` via `npm run db:sync`, verifikasi DBeaver Community (5 relasi foreign key `CASCADE`/`RESTRICT` dan `UNIQUE` pada `pengguna.email`), seluruh alur autentikasi JWT Tahap 3 di Postman (`register`, `login`, `me`, `refresh`, `logout`), serta pengujian Postman Tahap 4 untuk CRUDS kelima fitur utama (`/api/blood-pressures` termasuk `/stats` dan validasi negatif `diastolik >= sistolik`, `/api/symptoms`, `/api/doctor-visits` termasuk relasi obat dan proteksi hapus `409`, `/api/medicines` termasuk cek kepemilikan lewat kontrol dokter, `/api/lifestyles`), pagination/filter, dan isolasi akun antar pengguna (`404`).

Pengujian produksi di Vercel (`https://0138-krona-api.vercel.app`) dengan database Aiven MySQL (SSL) telah memverifikasi `GET /` (`"success": true`, `"Krona REST API berjalan"`), `GET /api/health` (`"success": true`, `"Krona API berjalan"`), tampilan Swagger UI (`/api-docs`) dan `/openapi.json`, serta alur autentikasi melalui Swagger UI meliputi `POST /api/auth/register` (`201`), `POST /api/auth/login` (`200`), dan akses endpoint terproteksi `GET /api/auth/me` (`200`). Endpoint `/api/auth/refresh`, `/api/auth/logout`, dan CRUDS kelima fitur utama belum diuji ulang di URL produksi Vercel (baru terverifikasi di lokal via Postman). Folder `node_modules`, `.git`, file `.DS_Store`, `*.pem`, dan `.env` asli sengaja tidak disertakan ke repositori. Jangan mengunggah kredensial ke GitHub.

## Progress & Tautan

- [x] **Tahap 1:** Inisialisasi Express, struktur folder, `.gitignore`, `.env.example`, `errorHandler`, dan `GET /api/health`.
- [x] **Tahap 2:** Koneksi Sequelize MySQL, 6 model (`pengguna`, `tekanan_darah`, `gejala`, `kontrol_dokter`, `obat`, `gaya_hidup`), relasi FK (`CASCADE`/`RESTRICT`), skrip `db:sync`, dan verifikasi skema di DBeaver.
- [x] **Tahap 3:** Autentikasi JWT (`register`, `login`, `refresh`, `logout`, `me`), validator input, dan middleware proteksi.
- [x] **Tahap 4:** CRUDS 5 fitur utama, statistik tekanan darah, validasi input, cek kepemilikan data, proteksi hapus `409`, dan pagination.
- [x] **Tahap 5:** Dokumentasi Swagger/OpenAPI (`/api-docs`), migrasi cloud Aiven MySQL dengan SSL (`DB_SSL_CA`), dan deployment produksi ke Vercel (`https://0138-krona-api.vercel.app`).