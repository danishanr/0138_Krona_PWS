const { Op, fn, col } = require('sequelize');
const { TekananDarah } = require('../models');
const {
  parsePagination,
  formatPaginationMeta,
  buildDateTimeRange,
  pickFields,
} = require('../utils/queryHelper');

const ALLOWED_FIELDS = ['sistolik', 'diastolik', 'waktu', 'catatan'];

const roundOneDecimal = (val) =>
  val === null || val === undefined ? null : Math.round(Number(val) * 10) / 10;

const getAll = async (req, res, next) => {
  try {
    const { page, limit, offset } = parsePagination(req.query);
    const { search, startDate, endDate } = req.query;

    const where = { id_user: req.user.id_user };
    const dateRange = buildDateTimeRange(startDate, endDate);
    if (dateRange) where.waktu = dateRange;

    if (search && search.trim()) {
      where.catatan = { [Op.like]: `%${search.trim()}%` };
    }

    const { count, rows } = await TekananDarah.findAndCountAll({
      where,
      limit,
      offset,
      order: [
        ['waktu', 'DESC'],
        ['id_pengukuran', 'DESC'],
      ],
    });

    return res.status(200).json({
      success: true,
      message: 'Data tekanan darah berhasil diambil.',
      data: rows,
      meta: formatPaginationMeta({ page, limit, total: count }),
    });
  } catch (err) {
    return next(err);
  }
};

const getStats = async (req, res, next) => {
  try {
    const { startDate, endDate } = req.query;
    const where = { id_user: req.user.id_user };
    const dateRange = buildDateTimeRange(startDate, endDate);
    if (dateRange) where.waktu = dateRange;

    const aggregate = await TekananDarah.findOne({
      where,
      attributes: [
        [fn('COUNT', col('id_pengukuran')), 'total'],
        [fn('AVG', col('sistolik')), 'rata_rata_sistolik'],
        [fn('MIN', col('sistolik')), 'min_sistolik'],
        [fn('MAX', col('sistolik')), 'max_sistolik'],
        [fn('AVG', col('diastolik')), 'rata_rata_diastolik'],
        [fn('MIN', col('diastolik')), 'min_diastolik'],
        [fn('MAX', col('diastolik')), 'max_diastolik'],
      ],
      raw: true,
    });

    const total = Number(aggregate?.total) || 0;
    const latest =
      total > 0
        ? await TekananDarah.findOne({
            where,
            order: [
              ['waktu', 'DESC'],
              ['id_pengukuran', 'DESC'],
            ],
          })
        : null;

    return res.status(200).json({
      success: true,
      message: 'Statistik tekanan darah berhasil diambil.',
      data: {
        total,
        sistolik: {
          rata_rata: total > 0 ? roundOneDecimal(aggregate.rata_rata_sistolik) : null,
          min: total > 0 ? Number(aggregate.min_sistolik) : null,
          max: total > 0 ? Number(aggregate.max_sistolik) : null,
        },
        diastolik: {
          rata_rata: total > 0 ? roundOneDecimal(aggregate.rata_rata_diastolik) : null,
          min: total > 0 ? Number(aggregate.min_diastolik) : null,
          max: total > 0 ? Number(aggregate.max_diastolik) : null,
        },
        terbaru: latest,
      },
    });
  } catch (err) {
    return next(err);
  }
};

const getById = async (req, res, next) => {
  try {
    const record = await TekananDarah.findOne({
      where: { id_pengukuran: req.params.id, id_user: req.user.id_user },
    });

    if (!record) {
      return res.status(404).json({
        success: false,
        message: 'Data tekanan darah tidak ditemukan.',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Detail tekanan darah berhasil diambil.',
      data: record,
    });
  } catch (err) {
    return next(err);
  }
};

const create = async (req, res, next) => {
  try {
    const payload = pickFields(req.body, ALLOWED_FIELDS);

    if (payload.diastolik >= payload.sistolik) {
      return res.status(400).json({
        success: false,
        message: 'Nilai diastolik harus lebih kecil dari sistolik.',
      });
    }

    const record = await TekananDarah.create({
      ...payload,
      id_user: req.user.id_user,
    });

    return res.status(201).json({
      success: true,
      message: 'Data tekanan darah berhasil ditambahkan.',
      data: record,
    });
  } catch (err) {
    return next(err);
  }
};

const update = async (req, res, next) => {
  try {
    const record = await TekananDarah.findOne({
      where: { id_pengukuran: req.params.id, id_user: req.user.id_user },
    });

    if (!record) {
      return res.status(404).json({
        success: false,
        message: 'Data tekanan darah tidak ditemukan.',
      });
    }

    const updates = pickFields(req.body, ALLOWED_FIELDS);
    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Tidak ada data yang diperbarui.',
      });
    }

    const nextSistolik = updates.sistolik ?? record.sistolik;
    const nextDiastolik = updates.diastolik ?? record.diastolik;
    if (nextDiastolik >= nextSistolik) {
      return res.status(400).json({
        success: false,
        message: 'Nilai diastolik harus lebih kecil dari sistolik.',
      });
    }

    await record.update(updates);

    return res.status(200).json({
      success: true,
      message: 'Data tekanan darah berhasil diperbarui.',
      data: record,
    });
  } catch (err) {
    return next(err);
  }
};

const remove = async (req, res, next) => {
  try {
    const record = await TekananDarah.findOne({
      where: { id_pengukuran: req.params.id, id_user: req.user.id_user },
    });

    if (!record) {
      return res.status(404).json({
        success: false,
        message: 'Data tekanan darah tidak ditemukan.',
      });
    }

    await record.destroy();

    return res.status(200).json({
      success: true,
      message: 'Data tekanan darah berhasil dihapus.',
    });
  } catch (err) {
    return next(err);
  }
};

module.exports = { getAll, getStats, getById, create, update, remove };