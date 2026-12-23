const { Op } = require('sequelize');

const parsePagination = (query) => {
  const page = Math.max(parseInt(query.page, 10) || 1, 1);
  const rawLimit = parseInt(query.limit, 10) || 10;
  const limit = Math.min(Math.max(rawLimit, 1), 100);
  const offset = (page - 1) * limit;

  return { page, limit, offset };
};

const formatPaginationMeta = ({ page, limit, total }) => ({
  page,
  limit,
  total,
  totalPages: Math.ceil(total / limit) || 0,
});

const DATE_ONLY_REGEX = /^\d{4}-\d{2}-\d{2}$/;

const buildDateTimeRange = (startDate, endDate) => {
  const range = {};

  if (startDate) {
    range[Op.gte] = DATE_ONLY_REGEX.test(startDate)
      ? new Date(`${startDate}T00:00:00.000Z`)
      : new Date(startDate);
  }

  if (endDate) {
    range[Op.lte] = DATE_ONLY_REGEX.test(endDate)
      ? new Date(`${endDate}T23:59:59.999Z`)
      : new Date(endDate);
  }

  return Object.keys(range).length > 0 ? range : null;
};

const buildDateOnlyRange = (startDate, endDate) => {
  const range = {};
  if (startDate) range[Op.gte] = startDate;
  if (endDate) range[Op.lte] = endDate;
  return Object.keys(range).length > 0 ? range : null;
};

const pickFields = (source, allowedFields) => {
  const result = {};
  for (const field of allowedFields) {
    if (
      Object.prototype.hasOwnProperty.call(source, field) &&
      source[field] !== undefined
    ) {
      result[field] = source[field];
    }
  }
  return result;
};

module.exports = {
  parsePagination,
  formatPaginationMeta,
  buildDateTimeRange,
  buildDateOnlyRange,
  pickFields,
};