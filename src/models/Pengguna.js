const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Pengguna = sequelize.define(
  'Pengguna',
  {
    id_user: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    nama: { type: DataTypes.STRING(100), allowNull: false },
    email: {
      type: DataTypes.STRING(150),
      allowNull: false,
      unique: true,
      validate: { isEmail: true },
      set(value) {
        this.setDataValue(
          'email',
          typeof value === 'string' ? value.trim().toLowerCase() : value
        );
      },
    },
    password_hash: { type: DataTypes.STRING(255), allowNull: false },
  },
  {
    tableName: 'pengguna',
    defaultScope: { attributes: { exclude: ['password_hash'] } },
    scopes: { withPassword: { attributes: {} } },
  }
);

module.exports = Pengguna;