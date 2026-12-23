const { verifyAccessToken } = require('../utils/jwt');

const authMiddleware = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      success: false,
      message: 'Akses ditolak. Token Bearer tidak ditemukan.',
    });
  }

  const token = authHeader.slice(7).trim();
  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Akses ditolak. Token kosong.',
    });
  }

  try {
    const decoded = verifyAccessToken(token);
    req.user = { id_user: decoded.id_user, role: decoded.role };
    return next();
  } catch (err) {
    const message =
      err.name === 'TokenExpiredError'
        ? 'Access token sudah kedaluwarsa.'
        : 'Access token tidak valid.';
    return res.status(401).json({ success: false, message });
  }
};

module.exports = authMiddleware;