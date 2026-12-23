const { Op } = require('sequelize');
const { GayaHidup } = require('../models');
const {
  parsePagination,
  formatPaginationMeta,
  buildDateTimeRange,
  pickFields,
} = require('../utils/queryHelper');

const ALLOWED_FIELDS = ['judul', 'kategori', 'target', 'nilai', 'waktu'];

const getAll = async (req, res, next) => {
  try {
    const { page, limit, offset } = parsePagination(req.query);
    const { search, kategori, startDate, endDate } = req.query;

    const where = { id_user: req.user.id_user };
    if (kategori) where.kategori = kategori;

    const dateRange = buildDateTimeRange(startDate, endDate);
    if (dateRange) where.waktu = dateRange;

    if (search && search.trim()) {
      const pattern = `%${search.trim()}%`;
      where[Op.or] = [
        { judul: { [Op.like]: pattern } },
        { target: { [Op.like]: pattern } },
        { nilai: { [Op.like]: pattern } },
      ];
    }

    const { count, rows } = await GayaHidup.findAndCountAll({
      where,
      limit,
      offset,
      order: [
        ['waktu', 'DESC'],
        ['id_gaya_hidup', 'DESC'],
      ],
    });

    return res.status(200).json({
      success: true,
      message: 'Data gaya hidup berhasil diambil.',
      data: rows,
      meta: formatPaginationMeta({ page, limit, total: count }),
    });
  } catch (err) {
    return next(err);
  }
};

const getById = async (req, res, next) => {
  try {
    const record = await GayaHidup.findOne({
      where: { id_gaya_hidup: req.params.id, id_user: req.user.id_user },
    });

    if (!record) {
      return res.status(404).json({
        success: false,
        message: 'Data gaya hidup tidak ditemukan.',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Detail gaya hidup berhasil diambil.',
      data: record,
    });
  } catch (err) {
    return next(err);
  }
};

const create = async (req, res, next) => {
  try {
    const payload = pickFields(req.body, ALLOWED_FIELDS);
    const record = await GayaHidup.create({
      ...payload,
      id_user: req.user.id_user,
    });

    return res.status(201).json({
      success: true,
      message: 'Data gaya hidup berhasil ditambahkan.',
      data: record,
    });
  } catch (err) {
    return next(err);
  }
};

const update = async (req, res, next) => {
  try {
    const record = await GayaHidup.findOne({
      where: { id_gaya_hidup: req.params.id, id_user: req.user.id_user },
    });

    if (!record) {
      return res.status(404).json({
        success: false,
        message: 'Data gaya hidup tidak ditemukan.',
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
      message: 'Data gaya hidup berhasil diperbarui.',
      data: record,
    });
  } catch (err) {
    return next(err);
  }
};

const remove = async (req, res, next) => {
  try {
    const record = await GayaHidup.findOne({
      where: { id_gaya_hidup: req.params.id, id_user: req.user.id_user },
    });

    if (!record) {
      return res.status(404).json({
        success: false,
        message: 'Data gaya hidup tidak ditemukan.',
      });
    }

    await record.destroy();

    return res.status(200).json({
      success: true,
      message: 'Data gaya hidup berhasil dihapus.',
    });
  } catch (err) {
    return next(err);
  }
};

module.exports = { getAll, getById, create, update, remove };