const { body, param, query } = require('express-validator');

const idParamValidator = [
  param('id')
    .isInt({ min: 1 })
    .withMessage('ID kontrol dokter harus berupa bilangan bulat positif')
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
    .isDate({ format: 'YYYY-MM-DD', strictMode: true })
    .withMessage('startDate harus berformat YYYY-MM-DD'),
  query('endDate')
    .optional({ values: 'falsy' })
    .isDate({ format: 'YYYY-MM-DD', strictMode: true })
    .withMessage('endDate harus berformat YYYY-MM-DD'),
];

const createDoctorVisitValidator = [
  body('nama_dokter')
    .isString()
    .withMessage('nama_dokter harus berupa teks')
    .trim()
    .notEmpty()
    .withMessage('nama_dokter wajib diisi')
    .isLength({ max: 100 })
    .withMessage('nama_dokter maksimal 100 karakter'),
  body('tanggal')
    .notEmpty()
    .withMessage('tanggal wajib diisi')
    .isDate({ format: 'YYYY-MM-DD', strictMode: true })
    .withMessage('tanggal harus berformat YYYY-MM-DD'),
  body('target_sistolik')
    .optional({ values: 'null' })
    .isInt({ min: 40, max: 300 })
    .withMessage('target_sistolik harus bilangan bulat 40 sampai 300')
    .toInt(),
  body('target_diastolik')
    .optional({ values: 'null' })
    .isInt({ min: 30, max: 200 })
    .withMessage('target_diastolik harus bilangan bulat 30 sampai 200')
    .toInt(),
  body('catatan')
    .optional({ values: 'null' })
    .isString()
    .withMessage('catatan harus berupa teks')
    .trim()
    .isLength({ max: 2000 })
    .withMessage('catatan maksimal 2000 karakter'),
];

const updateDoctorVisitValidator = [
  ...idParamValidator,
  body('nama_dokter')
    .optional()
    .isString()
    .withMessage('nama_dokter harus berupa teks')
    .trim()
    .notEmpty()
    .withMessage('nama_dokter tidak boleh kosong')
    .isLength({ max: 100 })
    .withMessage('nama_dokter maksimal 100 karakter'),
  body('tanggal')
    .optional()
    .isDate({ format: 'YYYY-MM-DD', strictMode: true })
    .withMessage('tanggal harus berformat YYYY-MM-DD'),
  body('target_sistolik')
    .optional({ values: 'null' })
    .isInt({ min: 40, max: 300 })
    .withMessage('target_sistolik harus bilangan bulat 40 sampai 300')
    .toInt(),
  body('target_diastolik')
    .optional({ values: 'null' })
    .isInt({ min: 30, max: 200 })
    .withMessage('target_diastolik harus bilangan bulat 30 sampai 200')
    .toInt(),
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
  createDoctorVisitValidator,
  updateDoctorVisitValidator,
};