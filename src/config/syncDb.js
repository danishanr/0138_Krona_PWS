require('dotenv').config();
const { sequelize } = require('../models');

async function syncDatabase() {
  try {
    await sequelize.authenticate();
    console.log('Koneksi ke MySQL berhasil.');
    await sequelize.sync();
    console.log('Seluruh tabel berhasil disinkronkan.');
  } catch (err) {
    console.error('Gagal sinkronisasi database:', err.message);
    process.exitCode = 1;
  } finally {
    await sequelize.close();
  }
}

syncDatabase();