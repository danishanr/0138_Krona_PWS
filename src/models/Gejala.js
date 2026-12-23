const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Gejala = sequelize.define(
  'Gejala',
  {
    id_gejala: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    id_user: { type: DataTypes.INTEGER, allowNull: false },
    nama_gejala: { type: DataTypes.STRING(100), allowNull: false },
    tingkat_keparahan: {
      type: DataTypes.ENUM('ringan', 'sedang', 'berat'),
      allowNull: false,
    },
    waktu: { type: DataTypes.DATE, allowNull: false },
    catatan: { type: DataTypes.TEXT, allowNull: true },
  },
  { tableName: 'gejala' }
);

module.exports = Gejala;