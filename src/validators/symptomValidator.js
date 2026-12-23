const { body, param, query } = require('express-validator');

const SEVERITY_VALUES = ['ringan', 'sedang', 'berat'];

const idParamValidator = [
  param('id')
    .isInt({ min: 1 })
    .withMessage('ID gejala harus berupa bilangan bulat positif')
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
  query('tingkat_keparahan')
    .optional({ values: 'falsy' })
    .isIn(SEVERITY_VALUES)
    .withMessage(`tingkat_keparahan harus salah satu dari: ${SEVERITY_VALUES.join(', ')}`),
  query('startDate')
    .optional({ values: 'falsy' })
    .isISO8601()
    .withMessage('startDate harus berformat ISO8601'),
  query('endDate')
    .optional({ values: 'falsy' })
    .isISO8601()
    .withMessage('endDate harus berformat ISO8601'),
];

const createSymptomValidator = [
  body('nama_gejala')
    .isString()
    .withMessage('nama_gejala harus berupa teks')
    .trim()
    .notEmpty()
    .withMessage('nama_gejala wajib diisi')
    .isLength({ max: 100 })
    .withMessage('nama_gejala maksimal 100 karakter'),
  body('tingkat_keparahan')
    .notEmpty()
    .withMessage('tingkat_keparahan wajib diisi')
    .isIn(SEVERITY_VALUES)
    .withMessage(`tingkat_keparahan harus salah satu dari: ${SEVERITY_VALUES.join(', ')}`),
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

const updateSymptomValidator = [
  ...idParamValidator,
  body('nama_gejala')
    .optional()
    .isString()
    .withMessage('nama_gejala harus berupa teks')
    .trim()
    .notEmpty()
    .withMessage('nama_gejala tidak boleh kosong')
    .isLength({ max: 100 })
    .withMessage('nama_gejala maksimal 100 karakter'),
  body('tingkat_keparahan')
    .optional()
    .isIn(SEVERITY_VALUES)
    .withMessage(`tingkat_keparahan harus salah satu dari: ${SEVERITY_VALUES.join(', ')}`),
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
  createSymptomValidator,
  updateSymptomValidator,
};