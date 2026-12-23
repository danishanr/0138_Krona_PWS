const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Obat = sequelize.define(
  'Obat',
  {
    id_obat: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    id_kontrol: { type: DataTypes.INTEGER, allowNull: false },
    nama_obat: { type: DataTypes.STRING(100), allowNull: false },
    dosis: { type: DataTypes.STRING(100), allowNull: false },
    frekuensi: { type: DataTypes.STRING(100), allowNull: false },
    aturan_penggunaan: { type: DataTypes.STRING(255), allowNull: false },
    tanggal_mulai: { type: DataTypes.DATEONLY, allowNull: false },
    tanggal_akhir: { type: DataTypes.DATEONLY, allowNull: true },
    status: {
      type: DataTypes.ENUM('aktif', 'selesai', 'dihentikan'),
      allowNull: false,
      defaultValue: 'aktif',
    },
  },
  { tableName: 'obat' }
);

module.exports = Obat;