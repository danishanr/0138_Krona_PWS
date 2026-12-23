const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const GayaHidup = sequelize.define(
  'GayaHidup',
  {
    id_gaya_hidup: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    id_user: { type: DataTypes.INTEGER, allowNull: false },
    judul: { type: DataTypes.STRING(100), allowNull: false },
    kategori: {
      type: DataTypes.ENUM('aktivitas_fisik', 'pola_makan', 'tidur', 'lainnya'),
      allowNull: false,
    },
    target: { type: DataTypes.STRING(255), allowNull: true },
    nilai: { type: DataTypes.STRING(100), allowNull: true },
    waktu: { type: DataTypes.DATE, allowNull: false },
  },
  { tableName: 'gaya_hidup' }
);

module.exports = GayaHidup;