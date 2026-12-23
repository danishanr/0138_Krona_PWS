const sequelize = require('../config/database');
const Pengguna = require('./Pengguna');
const TekananDarah = require('./TekananDarah');
const Gejala = require('./Gejala');
const KontrolDokter = require('./KontrolDokter');
const Obat = require('./Obat');
const GayaHidup = require('./GayaHidup');

Pengguna.hasMany(TekananDarah, {
  foreignKey: { name: 'id_user', allowNull: false },
  as: 'tekanan_darah',
  onDelete: 'CASCADE',
  onUpdate: 'CASCADE',
});
TekananDarah.belongsTo(Pengguna, {
  foreignKey: { name: 'id_user', allowNull: false },
  as: 'pengguna',
});

Pengguna.hasMany(Gejala, {
  foreignKey: { name: 'id_user', allowNull: false },
  as: 'gejala',
  onDelete: 'CASCADE',
  onUpdate: 'CASCADE',
});
Gejala.belongsTo(Pengguna, {
  foreignKey: { name: 'id_user', allowNull: false },
  as: 'pengguna',
});

Pengguna.hasMany(KontrolDokter, {
  foreignKey: { name: 'id_user', allowNull: false },
  as: 'kontrol_dokter',
  onDelete: 'CASCADE',
  onUpdate: 'CASCADE',
});
KontrolDokter.belongsTo(Pengguna, {
  foreignKey: { name: 'id_user', allowNull: false },
  as: 'pengguna',
});

KontrolDokter.hasMany(Obat, {
  foreignKey: { name: 'id_kontrol', allowNull: false },
  as: 'obat',
  onDelete: 'RESTRICT',
  onUpdate: 'CASCADE',
});
Obat.belongsTo(KontrolDokter, {
  foreignKey: { name: 'id_kontrol', allowNull: false },
  as: 'kontrol_dokter',
});

Pengguna.hasMany(GayaHidup, {
  foreignKey: { name: 'id_user', allowNull: false },
  as: 'gaya_hidup',
  onDelete: 'CASCADE',
  onUpdate: 'CASCADE',
});
GayaHidup.belongsTo(Pengguna, {
  foreignKey: { name: 'id_user', allowNull: false },
  as: 'pengguna',
});

module.exports = {
  sequelize,
  Pengguna,
  TekananDarah,
  Gejala,
  KontrolDokter,
  Obat,
  GayaHidup,
};