const jwt = require('jsonwebtoken');

const getJwtConfig = () => {
  const accessSecret = process.env.JWT_ACCESS_SECRET;
  const refreshSecret = process.env.JWT_REFRESH_SECRET;

  if (!accessSecret || !refreshSecret) {
    throw new Error('JWT_ACCESS_SECRET dan JWT_REFRESH_SECRET wajib diatur di environment.');
  }

  return {
    accessSecret,
    refreshSecret,
    accessExpires: process.env.JWT_ACCESS_EXPIRES || '15m',
    refreshExpires: process.env.JWT_REFRESH_EXPIRES || '7d',
  };
};

const generateAccessToken = (user) => {
  const { accessSecret, accessExpires } = getJwtConfig();
  return jwt.sign(
    { id_user: user.id_user, role: 'user', type: 'access' },
    accessSecret,
    { expiresIn: accessExpires }
  );
};

const generateRefreshToken = (user) => {
  const { refreshSecret, refreshExpires } = getJwtConfig();
  return jwt.sign(
    { id_user: user.id_user, role: 'user', type: 'refresh' },
    refreshSecret,
    { expiresIn: refreshExpires }
  );
};

const verifyAccessToken = (token) => {
  const { accessSecret } = getJwtConfig();
  const decoded = jwt.verify(token, accessSecret);
  if (decoded.type !== 'access') {
    throw new jwt.JsonWebTokenError('Tipe token tidak sesuai');
  }
  return decoded;
};

const verifyRefreshToken = (token) => {
  const { refreshSecret } = getJwtConfig();
  const decoded = jwt.verify(token, refreshSecret);
  if (decoded.type !== 'refresh') {
    throw new jwt.JsonWebTokenError('Tipe token tidak sesuai');
  }
  return decoded;
};

module.exports = {
  generateAccessToken,
  generateRefreshToken,
  verifyAccessToken,
  verifyRefreshToken,
};