const { body, param, query } = require('express-validator');

const CATEGORY_VALUES = ['aktivitas_fisik', 'pola_makan', 'tidur', 'lainnya'];

const idParamValidator = [
  param('id')
    .isInt({ min: 1 })
    .withMessage('ID gaya hidup harus berupa bilangan bulat positif')
    .toInt(),
];

const listQueryValidator = [
  query('page')
    .optional({ values: 'falsy' })
    .isInt({ min: 1 })
    .withMessage('page harus bilangan bulat minimal 1'),
  query('limit')
    .optional({ values: 'falsy' })
    .isInt({ min: 1, max: 100 })
    .withMessage('limit harus bilangan bulat antara 1 dan 100'),
  query('search')
    .optional({ values: 'falsy' })
    .isString()
    .trim()
    .isLength({ max: 100 })
    .withMessage('search maksimal 100 karakter'),
  query('kategori')
    .optional({ values: 'falsy' })
    .isIn(CATEGORY_VALUES)
    .withMessage(`kategori harus salah satu dari: ${CATEGORY_VALUES.join(', ')}`),
  query('startDate')
    .optional({ values: 'falsy' })
    .isISO8601()
    .withMessage('startDate harus berformat ISO8601'),
  query('endDate')
    .optional({ values: 'falsy' })
    .isISO8601()
    .withMessage('endDate harus berformat ISO8601'),
];

const createLifestyleValidator = [
  body('judul')
    .isString()
    .withMessage('judul harus berupa teks')
    .trim()
    .notEmpty()
    .withMessage('judul wajib diisi')
    .isLength({ max: 100 })
    .withMessage('judul maksimal 100 karakter'),
  body('kategori')
    .notEmpty()
    .withMessage('kategori wajib diisi')
    .isIn(CATEGORY_VALUES)
    .withMessage(`kategori harus salah satu dari: ${CATEGORY_VALUES.join(', ')}`),
  body('target')
    .optional({ values: 'null' })
    .isString()
    .withMessage('target harus berupa teks')
    .trim()
    .isLength({ max: 255 })
    .withMessage('target maksimal 255 karakter'),
  body('nilai')
    .optional({ values: 'null' })
    .isString()
    .withMessage('nilai harus berupa teks')
    .trim()
    .isLength({ max: 100 })
    .withMessage('nilai maksimal 100 karakter'),
  body('waktu')
    .notEmpty()
    .withMessage('waktu wajib diisi')
    .isISO8601()
    .withMessage('waktu harus berformat ISO8601')
    .toDate(),
];

const updateLifestyleValidator = [
  ...idParamValidator,
  body('judul')
    .optional()
    .isString()
    .withMessage('judul harus berupa teks')
    .trim()
    .notEmpty()
    .withMessage('judul tidak boleh kosong')
    .isLength({ max: 100 })
    .withMessage('judul maksimal 100 karakter'),
  body('kategori')
    .optional()
    .isIn(CATEGORY_VALUES)
    .withMessage(`kategori harus salah satu dari: ${CATEGORY_VALUES.join(', ')}`),
  body('target')
    .optional({ values: 'null' })
    .isString()
    .withMessage('target harus berupa teks')
    .trim()
    .isLength({ max: 255 })
    .withMessage('target maksimal 255 karakter'),
  body('nilai')
    .optional({ values: 'null' })
    .isString()
    .withMessage('nilai harus berupa teks')
    .trim()
    .isLength({ max: 100 })
    .withMessage('nilai maksimal 100 karakter'),
  body('waktu')
    .optional()
    .isISO8601()
    .withMessage('waktu harus berformat ISO8601')
    .toDate(),
];

module.exports = {
  idParamValidator,
  listQueryValidator,
  createLifestyleValidator,
  updateLifestyleValidator,
};