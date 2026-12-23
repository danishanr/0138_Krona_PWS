const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const TekananDarah = sequelize.define(
  'TekananDarah',
  {
    id_pengukuran: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    id_user: { type: DataTypes.INTEGER, allowNull: false },
    sistolik: { type: DataTypes.SMALLINT, allowNull: false },
    diastolik: { type: DataTypes.SMALLINT, allowNull: false },
    waktu: { type: DataTypes.DATE, allowNull: false },
    catatan: { type: DataTypes.TEXT, allowNull: true },
  },
  { tableName: 'tekanan_darah' }
);

module.exports = TekananDarah;