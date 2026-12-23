const { Op } = require('sequelize');
const { KontrolDokter, Obat } = require('../models');
const {
  parsePagination,
  formatPaginationMeta,
  buildDateOnlyRange,
  pickFields,
} = require('../utils/queryHelper');

const ALLOWED_FIELDS = [
  'nama_dokter',
  'tanggal',
  'target_sistolik',
  'target_diastolik',
  'catatan',
];

const hasInvalidTarget = (targetSistolik, targetDiastolik) =>
  targetSistolik !== null &&
  targetSistolik !== undefined &&
  targetDiastolik !== null &&
  targetDiastolik !== undefined &&
  targetDiastolik >= targetSistolik;

const getAll = async (req, res, next) => {
  try {
    const { page, limit, offset } = parsePagination(req.query);
    const { search, startDate, endDate } = req.query;

    const where = { id_user: req.user.id_user };
    const dateRange = buildDateOnlyRange(startDate, endDate);
    if (dateRange) where.tanggal = dateRange;

    if (search && search.trim()) {
      const pattern = `%${search.trim()}%`;
      where[Op.or] = [
        { nama_dokter: { [Op.like]: pattern } },
        { catatan: { [Op.like]: pattern } },
      ];
    }

    const { count, rows } = await KontrolDokter.findAndCountAll({
      where,
      limit,
      offset,
      order: [
        ['tanggal', 'DESC'],
        ['id_kontrol', 'DESC'],
      ],
    });

    return res.status(200).json({
      success: true,
      message: 'Data kontrol dokter berhasil diambil.',
      data: rows,
      meta: formatPaginationMeta({ page, limit, total: count }),
    });
  } catch (err) {
    return next(err);
  }
};

const getById = async (req, res, next) => {
  try {
    const record = await KontrolDokter.findOne({
      where: { id_kontrol: req.params.id, id_user: req.user.id_user },
      include: [
        {
          model: Obat,
          as: 'obat',
          required: false,
        },
      ],
      order: [[{ model: Obat, as: 'obat' }, 'tanggal_mulai', 'DESC']],
    });

    if (!record) {
      return res.status(404).json({
        success: false,
        message: 'Data kontrol dokter tidak ditemukan.',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Detail kontrol dokter berhasil diambil.',
      data: record,
    });
  } catch (err) {
    return next(err);
  }
};

const create = async (req, res, next) => {
  try {
    const payload = pickFields(req.body, ALLOWED_FIELDS);

    if (hasInvalidTarget(payload.target_sistolik, payload.target_diastolik)) {
      return res.status(400).json({
        success: false,
        message: 'target_diastolik harus lebih kecil dari target_sistolik.',
      });
    }

    const record = await KontrolDokter.create({
      ...payload,
      id_user: req.user.id_user,
    });

    return res.status(201).json({
      success: true,
      message: 'Data kontrol dokter berhasil ditambahkan.',
      data: record,
    });
  } catch (err) {
    return next(err);
  }
};

const update = async (req, res, next) => {
  try {
    const record = await KontrolDokter.findOne({
      where: { id_kontrol: req.params.id, id_user: req.user.id_user },
    });

    if (!record) {
      return res.status(404).json({
        success: false,
        message: 'Data kontrol dokter tidak ditemukan.',
      });
    }

    const updates = pickFields(req.body, ALLOWED_FIELDS);
    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Tidak ada data yang diperbarui.',
      });
    }

    const nextSistolik =
      Object.prototype.hasOwnProperty.call(updates, 'target_sistolik')
        ? updates.target_sistolik
        : record.target_sistolik;
    const nextDiastolik =
      Object.prototype.hasOwnProperty.call(updates, 'target_diastolik')
        ? updates.target_diastolik
        : record.target_diastolik;

    if (hasInvalidTarget(nextSistolik, nextDiastolik)) {
      return res.status(400).json({
        success: false,
        message: 'target_diastolik harus lebih kecil dari target_sistolik.',
      });
    }

    await record.update(updates);

    return res.status(200).json({
      success: true,
      message: 'Data kontrol dokter berhasil diperbarui.',
      data: record,
    });
  } catch (err) {
    return next(err);
  }
};

const remove = async (req, res, next) => {
  try {
    const record = await KontrolDokter.findOne({
      where: { id_kontrol: req.params.id, id_user: req.user.id_user },
    });

    if (!record) {
      return res.status(404).json({
        success: false,
        message: 'Data kontrol dokter tidak ditemukan.',
      });
    }

    const relatedMedicines = await Obat.count({
      where: { id_kontrol: record.id_kontrol },
    });

    if (relatedMedicines > 0) {
      return res.status(409).json({
        success: false,
        message:
          'Tidak dapat menghapus kontrol dokter karena masih memiliki data obat terkait. Hapus data obat terlebih dahulu.',
      });
    }

    await record.destroy();

    return res.status(200).json({
      success: true,
      message: 'Data kontrol dokter berhasil dihapus.',
    });
  } catch (err) {
    if (err.name === 'SequelizeForeignKeyConstraintError') {
      return res.status(409).json({
        success: false,
        message:
          'Tidak dapat menghapus kontrol dokter karena masih memiliki data obat terkait. Hapus data obat terlebih dahulu.',
      });
    }
    return next(err);
  }
};

module.exports = { getAll, getById, create, update, remove };