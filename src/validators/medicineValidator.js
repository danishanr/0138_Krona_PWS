const { body, param, query } = require('express-validator');

const STATUS_VALUES = ['aktif', 'selesai', 'dihentikan'];

const idParamValidator = [
  param('id')
    .isInt({ min: 1 })
    .withMessage('ID obat harus berupa bilangan bulat positif')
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
  query('status')
    .optional({ values: 'falsy' })
    .isIn(STATUS_VALUES)
    .withMessage(`status harus salah satu dari: ${STATUS_VALUES.join(', ')}`),
  query('id_kontrol')
    .optional({ values: 'falsy' })
    .isInt({ min: 1 })
    .withMessage('id_kontrol harus berupa bilangan bulat positif')
    .toInt(),
];

const createMedicineValidator = [
  body('id_kontrol')
    .notEmpty()
    .withMessage('id_kontrol wajib diisi')
    .isInt({ min: 1 })
    .withMessage('id_kontrol harus berupa bilangan bulat positif')
    .toInt(),
  body('nama_obat')
    .isString()
    .withMessage('nama_obat harus berupa teks')
    .trim()
    .notEmpty()
    .withMessage('nama_obat wajib diisi')
    .isLength({ max: 100 })
    .withMessage('nama_obat maksimal 100 karakter'),
  body('dosis')
    .isString()
    .withMessage('dosis harus berupa teks')
    .trim()
    .notEmpty()
    .withMessage('dosis wajib diisi')
    .isLength({ max: 100 })
    .withMessage('dosis maksimal 100 karakter'),
  body('frekuensi')
    .isString()
    .withMessage('frekuensi harus berupa teks')
    .trim()
    .notEmpty()
    .withMessage('frekuensi wajib diisi')
    .isLength({ max: 100 })
    .withMessage('frekuensi maksimal 100 karakter'),
  body('aturan_penggunaan')
    .isString()
    .withMessage('aturan_penggunaan harus berupa teks')
    .trim()
    .notEmpty()
    .withMessage('aturan_penggunaan wajib diisi')
    .isLength({ max: 255 })
    .withMessage('aturan_penggunaan maksimal 255 karakter'),
  body('tanggal_mulai')
    .notEmpty()
    .withMessage('tanggal_mulai wajib diisi')
    .isDate({ format: 'YYYY-MM-DD', strictMode: true })
    .withMessage('tanggal_mulai harus berformat YYYY-MM-DD'),
  body('tanggal_akhir')
    .optional({ values: 'null' })
    .isDate({ format: 'YYYY-MM-DD', strictMode: true })
    .withMessage('tanggal_akhir harus berformat YYYY-MM-DD'),
  body('status')
    .optional()
    .isIn(STATUS_VALUES)
    .withMessage(`status harus salah satu dari: ${STATUS_VALUES.join(', ')}`),
];

const updateMedicineValidator = [
  ...idParamValidator,
  body('id_kontrol')
    .optional()
    .isInt({ min: 1 })
    .withMessage('id_kontrol harus berupa bilangan bulat positif')
    .toInt(),
  body('nama_obat')
    .optional()
    .isString()
    .withMessage('nama_obat harus berupa teks')
    .trim()
    .notEmpty()
    .withMessage('nama_obat tidak boleh kosong')
    .isLength({ max: 100 })
    .withMessage('nama_obat maksimal 100 karakter'),
  body('dosis')
    .optional()
    .isString()
    .withMessage('dosis harus berupa teks')
    .trim()
    .notEmpty()
    .withMessage('dosis tidak boleh kosong')
    .isLength({ max: 100 })
    .withMessage('dosis maksimal 100 karakter'),
  body('frekuensi')
    .optional()
    .isString()
    .withMessage('frekuensi harus berupa teks')
    .trim()
    .notEmpty()
    .withMessage('frekuensi tidak boleh kosong')
    .isLength({ max: 100 })
    .withMessage('frekuensi maksimal 100 karakter'),
  body('aturan_penggunaan')
    .optional()
    .isString()
    .withMessage('aturan_penggunaan harus berupa teks')
    .trim()
    .notEmpty()
    .withMessage('aturan_penggunaan tidak boleh kosong')
    .isLength({ max: 255 })
    .withMessage('aturan_penggunaan maksimal 255 karakter'),
  body('tanggal_mulai')
    .optional()
    .isDate({ format: 'YYYY-MM-DD', strictMode: true })
    .withMessage('tanggal_mulai harus berformat YYYY-MM-DD'),
  body('tanggal_akhir')
    .optional({ values: 'null' })
    .isDate({ format: 'YYYY-MM-DD', strictMode: true })
    .withMessage('tanggal_akhir harus berformat YYYY-MM-DD'),
  body('status')
    .optional()
    .isIn(STATUS_VALUES)
    .withMessage(`status harus salah satu dari: ${STATUS_VALUES.join(', ')}`),
];

module.exports = {
  idParamValidator,
  listQueryValidator,
  createMedicineValidator,
  updateMedicineValidator,
};