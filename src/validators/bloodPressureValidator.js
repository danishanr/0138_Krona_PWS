const { body, param, query } = require('express-validator');

const idParamValidator = [
  param('id')
    .isInt({ min: 1 })
    .withMessage('ID pengukuran harus berupa bilangan bulat positif')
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
  query('startDate')
    .optional({ values: 'falsy' })
    .isISO8601()
    .withMessage('startDate harus berformat ISO8601 (mis. 2026-12-23)'),
  query('endDate')
    .optional({ values: 'falsy' })
    .isISO8601()
    .withMessage('endDate harus berformat ISO8601 (mis. 2026-12-23)'),
];

const createBloodPressureValidator = [
  body('sistolik')
    .notEmpty()
    .withMessage('sistolik wajib diisi')
    .isInt({ min: 40, max: 300 })
    .withMessage('sistolik harus bilangan bulat 40 sampai 300')
    .toInt(),
  body('diastolik')
    .notEmpty()
    .withMessage('diastolik wajib diisi')
    .isInt({ min: 30, max: 200 })
    .withMessage('diastolik harus bilangan bulat 30 sampai 200')
    .toInt(),
  body('waktu')
    .notEmpty()
    .withMessage('waktu wajib diisi')
    .isISO8601()
    .withMessage('waktu harus berformat ISO8601')
    .toDate(),
  body('catatan')
    .optional({ values: 'null' })
    .isString()
    .withMessage('catatan harus berupa teks')
    .trim()
    .isLength({ max: 2000 })
    .withMessage('catatan maksimal 2000 karakter'),
];

const updateBloodPressureValidator = [
  ...idParamValidator,
  body('sistolik')
    .optional()
    .isInt({ min: 40, max: 300 })
    .withMessage('sistolik harus bilangan bulat 40 sampai 300')
    .toInt(),
  body('diastolik')
    .optional()
    .isInt({ min: 30, max: 200 })
    .withMessage('diastolik harus bilangan bulat 30 sampai 200')
    .toInt(),
  body('waktu')
    .optional()
    .isISO8601()
    .withMessage('waktu harus berformat ISO8601')
    .toDate(),
  body('catatan')
    .optional({ values: 'null' })
    .isString()
    .withMessage('catatan harus berupa teks')
    .trim()
    .isLength({ max: 2000 })
    .withMessage('catatan maksimal 2000 karakter'),
];

module.exports = {
  idParamValidator,
  listQueryValidator,
  createBloodPressureValidator,
  updateBloodPressureValidator,
};