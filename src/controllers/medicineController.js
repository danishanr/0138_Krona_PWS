const { Op } = require('sequelize');
const { Obat, KontrolDokter } = require('../models');
const {
  parsePagination,
  formatPaginationMeta,
  pickFields,
} = require('../utils/queryHelper');

const ALLOWED_FIELDS = [
  'id_kontrol',
  'nama_obat',
  'dosis',
  'frekuensi',
  'aturan_penggunaan',
  'tanggal_mulai',
  'tanggal_akhir',
  'status',
];

const ownerInclude = (id_user) => ({
  model: KontrolDokter,
  as: 'kontrol_dokter',
  where: { id_user },
  attributes: ['id_kontrol', 'nama_dokter', 'tanggal'],
  required: true,
});

const getAll = async (req, res, next) => {
  try {
    const { page, limit, offset } = parsePagination(req.query);
    const { search, status, id_kontrol } = req.query;

    const where = {};
    if (status) where.status = status;
    if (id_kontrol) where.id_kontrol = id_kontrol;

    if (search && search.trim()) {
      const pattern = `%${search.trim()}%`;
      where[Op.or] = [
        { nama_obat: { [Op.like]: pattern } },
        { aturan_penggunaan: { [Op.like]: pattern } },
      ];
    }

    const { count, rows } = await Obat.findAndCountAll({
      where,
      include: [ownerInclude(req.user.id_user)],
      limit,
      offset,
      order: [
        ['tanggal_mulai', 'DESC'],
        ['id_obat', 'DESC'],
      ],
    });

    return res.status(200).json({
      success: true,
      message: 'Data obat berhasil diambil.',
      data: rows,
      meta: formatPaginationMeta({ page, limit, total: count }),
    });
  } catch (err) {
    return next(err);
  }
};

const getById = async (req, res, next) => {
  try {
    const record = await Obat.findOne({
      where: { id_obat: req.params.id },
      include: [ownerInclude(req.user.id_user)],
    });

    if (!record) {
      return res.status(404).json({
        success: false,
        message: 'Data obat tidak ditemukan.',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Detail obat berhasil diambil.',
      data: record,
    });
  } catch (err) {
    return next(err);
  }
};

const create = async (req, res, next) => {
  try {
    const payload = pickFields(req.body, ALLOWED_FIELDS);

    const visit = await KontrolDokter.findOne({
      where: { id_kontrol: payload.id_kontrol, id_user: req.user.id_user },
    });

    if (!visit) {
      return res.status(404).json({
        success: false,
        message: 'Data kontrol dokter tidak ditemukan.',
      });
    }

    if (
      payload.tanggal_akhir !== null &&
      payload.tanggal_akhir !== undefined &&
      payload.tanggal_akhir < payload.tanggal_mulai
    ) {
      return res.status(400).json({
        success: false,
        message: 'tanggal_akhir tidak boleh lebih awal dari tanggal_mulai.',
      });
    }

    const record = await Obat.create(payload);

    return res.status(201).json({
      success: true,
      message: 'Data obat berhasil ditambahkan.',
      data: record,
    });
  } catch (err) {
    return next(err);
  }
};

const update = async (req, res, next) => {
  try {
    const record = await Obat.findOne({
      where: { id_obat: req.params.id },
      include: [ownerInclude(req.user.id_user)],
    });

    if (!record) {
      return res.status(404).json({
        success: false,
        message: 'Data obat tidak ditemukan.',
      });
    }

    const updates = pickFields(req.body, ALLOWED_FIELDS);
    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Tidak ada data yang diperbarui.',
      });
    }

    if (updates.id_kontrol !== undefined && updates.id_kontrol !== record.id_kontrol) {
      const targetVisit = await KontrolDokter.findOne({
        where: { id_kontrol: updates.id_kontrol, id_user: req.user.id_user },
      });
      if (!targetVisit) {
        return res.status(404).json({
          success: false,
          message: 'Data kontrol dokter tujuan tidak ditemukan.',
        });
      }
    }

    const nextMulai = updates.tanggal_mulai ?? record.tanggal_mulai;
    const nextAkhir = Object.prototype.hasOwnProperty.call(updates, 'tanggal_akhir')
      ? updates.tanggal_akhir
      : record.tanggal_akhir;

    if (nextAkhir !== null && nextAkhir !== undefined && nextAkhir < nextMulai) {
      return res.status(400).json({
        success: false,
        message: 'tanggal_akhir tidak boleh lebih awal dari tanggal_mulai.',
      });
    }

    await record.update(updates);

    return res.status(200).json({
      success: true,
      message: 'Data obat berhasil diperbarui.',
      data: record,
    });
  } catch (err) {
    return next(err);
  }
};

const remove = async (req, res, next) => {
  try {
    const record = await Obat.findOne({
      where: { id_obat: req.params.id },
      include: [ownerInclude(req.user.id_user)],
    });

    if (!record) {
      return res.status(404).json({
        success: false,
        message: 'Data obat tidak ditemukan.',
      });
    }

    await record.destroy();

    return res.status(200).json({
      success: true,
      message: 'Data obat berhasil dihapus.',
    });
  } catch (err) {
    return next(err);
  }
};

module.exports = { getAll, getById, create, update, remove };