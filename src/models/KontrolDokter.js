const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const KontrolDokter = sequelize.define(
  'KontrolDokter',
  {
    id_kontrol: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    id_user: { type: DataTypes.INTEGER, allowNull: false },
    nama_dokter: { type: DataTypes.STRING(100), allowNull: false },
    tanggal: { type: DataTypes.DATEONLY, allowNull: false },
    target_sistolik: { type: DataTypes.SMALLINT, allowNull: true },
    target_diastolik: { type: DataTypes.SMALLINT, allowNull: true },
    catatan: { type: DataTypes.TEXT, allowNull: true },
  },
  { tableName: 'kontrol_dokter' }
);

module.exports = KontrolDokter;