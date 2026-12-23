const { body } = require('express-validator');

const normalizeEmail = (value) =>
  typeof value === 'string' ? value.trim().toLowerCase() : value;

const registerValidator = [
  body('nama')
    .trim()
    .notEmpty()
    .withMessage('Nama wajib diisi')
    .isLength({ min: 2, max: 100 })
    .withMessage('Nama harus 2 sampai 100 karakter'),
  body('email')
    .customSanitizer(normalizeEmail)
    .notEmpty()
    .withMessage('Email wajib diisi')
    .isEmail()
    .withMessage('Format email tidak valid')
    .isLength({ max: 150 })
    .withMessage('Email maksimal 150 karakter'),
  body('password')
    .isString()
    .withMessage('Password harus berupa teks')
    .notEmpty()
    .withMessage('Password wajib diisi')
    .isLength({ min: 8, max: 72 })
    .withMessage('Password harus 8 sampai 72 karakter'),
];

const loginValidator = [
  body('email')
    .customSanitizer(normalizeEmail)
    .notEmpty()
    .withMessage('Email wajib diisi')
    .isEmail()
    .withMessage('Format email tidak valid'),
  body('password')
    .isString()
    .withMessage('Password harus berupa teks')
    .notEmpty()
    .withMessage('Password wajib diisi'),
];

const refreshValidator = [
  body('refreshToken')
    .isString()
    .withMessage('refreshToken harus berupa teks')
    .notEmpty()
    .withMessage('refreshToken wajib diisi'),
];

module.exports = {
  registerValidator,
  loginValidator,
  refreshValidator,
};