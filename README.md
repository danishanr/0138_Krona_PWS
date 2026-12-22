# Krona REST API (PWS)

Backend REST API berbasis Express.js, Sequelize, dan MySQL untuk aplikasi pemantauan hipertensi **Krona** (Project Akhir Pengembangan Web Service 2026).

## Menjalankan di lokal

1. Clone repositori dan buka folder `0138_Krona_PWS` di VS Code.
2. Jalankan `npm install` (atau `npm ci`).
3. Salin `.env.example` menjadi `.env`, lalu sesuaikan kredensial MySQL lokal (`DB_USER`, `DB_PASS`, `DB_NAME`) serta isi `JWT_ACCESS_SECRET` dan `JWT_REFRESH_SECRET` dengan nilai acak berbeda (jangan di-commit ke GitHub).
4. Pastikan server MySQL lokal aktif dan database `krona_db` sudah dibuat: