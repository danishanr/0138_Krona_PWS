require('dotenv').config();
const app = require('./src/app');
const { sequelize } = require('./src/models');

const PORT = process.env.PORT || 3000;

async function startServer() {
  try {
    await sequelize.authenticate();
    console.log('Terhubung ke database MySQL.');
    app.listen(PORT, () => {
      console.log(`Server Krona berjalan di http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('Gagal terhubung ke database:', err.message);
    process.exit(1);
  }
}

startServer();