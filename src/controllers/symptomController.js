const { Op } = require('sequelize');
const { Gejala } = require('../models');
const {
  parsePagination,
  formatPaginationMeta,
  buildDateTimeRange,
  pickFields,
} = require('../utils/queryHelper');

const ALLOWED_FIELDS = ['nama_gejala', 'tingkat_keparahan', 'waktu', 'catatan'];

const getAll = async (req, res, next) => {
  try {
    const { page, limit, offset } = parsePagination(req.query);
    const { search, tingkat_keparahan, startDate, endDate } = req.query;

    const where = { id_user: req.user.id_user };
    if (tingkat_keparahan) where.tingkat_keparahan = tingkat_keparahan;

    const dateRange = buildDateTimeRange(startDate, endDate);
    if (dateRange) where.waktu = dateRange;

    if (search && search.trim()) {
      const pattern = `%${search.trim()}%`;
      where[Op.or] = [
        { nama_gejala: { [Op.like]: pattern } },
        { catatan: { [Op.like]: pattern } },
      ];
    }

    const { count, rows } = await Gejala.findAndCountAll({
      where,
      limit,
      offset,
      order: [
        ['waktu', 'DESC'],
        ['id_gejala', 'DESC'],
      ],
    });

    return res.status(200).json({
      success: true,
      message: 'Data gejala berhasil diambil.',
      data: rows,
      meta: formatPaginationMeta({ page, limit, total: count }),
    });
  } catch (err) {
    return next(err);
  }
};

const getById = async (req, res, next) => {
  try {
    const record = await Gejala.findOne({
      where: { id_gejala: req.params.id, id_user: req.user.id_user },
    });

    if (!record) {
      return res.status(404).json({
        success: false,
        message: 'Data gejala tidak ditemukan.',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Detail gejala berhasil diambil.',
      data: record,
    });
  } catch (err) {
    return next(err);
  }
};

const create = async (req, res, next) => {
  try {
    const payload = pickFields(req.body, ALLOWED_FIELDS);
    const record = await Gejala.create({
      ...payload,
      id_user: req.user.id_user,
    });

    return res.status(201).json({
      success: true,
      message: 'Data gejala berhasil ditambahkan.',
      data: record,
    });
  } catch (err) {
    return next(err);
  }
};

const update = async (req, res, next) => {
  try {
    const record = await Gejala.findOne({
      where: { id_gejala: req.params.id, id_user: req.user.id_user },
    });

    if (!record) {
      return res.status(404).json({
        success: false,
        message: 'Data gejala tidak ditemukan.',
      });
    }

    const updates = pickFields(req.body, ALLOWED_FIELDS);
    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Tidak ada data yang diperbarui.',
      });
    }

    await record.update(updates);

    return res.status(200).json({
      success: true,
      message: 'Data gejala berhasil diperbarui.',
      data: record,
    });
  } catch (err) {
    return next(err);
  }
};

const remove = async (req, res, next) => {
  try {
    const record = await Gejala.findOne({
      where: { id_gejala: req.params.id, id_user: req.user.id_user },
    });

    if (!record) {
      return res.status(404).json({
        success: false,
        message: 'Data gejala tidak ditemukan.',
      });
    }

    await record.destroy();

    return res.status(200).json({
      success: true,
      message: 'Data gejala berhasil dihapus.',
    });
  } catch (err) {
    return next(err);
  }
};

module.exports = { getAll, getById, create, update, remove };