const bcrypt = require('bcryptjs');
const { Pengguna } = require('../models');
const {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
} = require('../utils/jwt');

const SALT_ROUNDS = 10;

const register = async (req, res, next) => {
  try {
    const { nama, email, password } = req.body;

    const existingUser = await Pengguna.findOne({ where: { email } });
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'Email sudah terdaftar.',
      });
    }

    const password_hash = await bcrypt.hash(password, SALT_ROUNDS);
    const user = await Pengguna.create({ nama, email, password_hash });

    return res.status(201).json({
      success: true,
      message: 'Registrasi berhasil.',
      data: {
        id_user: user.id_user,
        nama: user.nama,
        email: user.email,
      },
    });
  } catch (err) {
    if (err.name === 'SequelizeUniqueConstraintError') {
      return res.status(409).json({
        success: false,
        message: 'Email sudah terdaftar.',
      });
    }
    return next(err);
  }
};

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const user = await Pengguna.scope('withPassword').findOne({ where: { email } });
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Email atau password salah.',
      });
    }

    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Email atau password salah.',
      });
    }

    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);

    return res.status(200).json({
      success: true,
      message: 'Login berhasil.',
      data: {
        user: {
          id_user: user.id_user,
          nama: user.nama,
          email: user.email,
        },
        accessToken,
        refreshToken,
      },
    });
  } catch (err) {
    return next(err);
  }
};

const refresh = async (req, res, next) => {
  try {
    const { refreshToken } = req.body;

    let decoded;
    try {
      decoded = verifyRefreshToken(refreshToken);
    } catch (err) {
      const message =
        err.name === 'TokenExpiredError'
          ? 'Refresh token sudah kedaluwarsa.'
          : 'Refresh token tidak valid.';
      return res.status(401).json({ success: false, message });
    }

    const user = await Pengguna.findByPk(decoded.id_user);
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Pengguna tidak ditemukan atau sudah dihapus.',
      });
    }

    const accessToken = generateAccessToken(user);

    return res.status(200).json({
      success: true,
      message: 'Access token berhasil diperbarui.',
      data: { accessToken },
    });
  } catch (err) {
    return next(err);
  }
};

const logout = (req, res) => {
  return res.status(200).json({
    success: true,
    message: 'Logout berhasil. Silakan hapus accessToken dan refreshToken di sisi client.',
  });
};

const me = async (req, res, next) => {
  try {
    const user = await Pengguna.findByPk(req.user.id_user);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Pengguna tidak ditemukan.',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Profil pengguna berhasil diambil.',
      data: user,
    });
  } catch (err) {
    return next(err);
  }
};

module.exports = { register, login, refresh, logout, me };