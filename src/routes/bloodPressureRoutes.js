const express = require('express');
const authMiddleware = require('../middlewares/authMiddleware');
const validateRequest = require('../middlewares/validateRequest');
const {
  idParamValidator,
  listQueryValidator,
  createBloodPressureValidator,
  updateBloodPressureValidator,
} = require('../validators/bloodPressureValidator');
const {
  getAll,
  getStats,
  getById,
  create,
  update,
  remove,
} = require('../controllers/bloodPressureController');

const router = express.Router();
router.use(authMiddleware);

router.get('/stats', listQueryValidator, validateRequest, getStats);
router.get('/', listQueryValidator, validateRequest, getAll);
router.get('/:id', idParamValidator, validateRequest, getById);
router.post('/', createBloodPressureValidator, validateRequest, create);
router.put('/:id', updateBloodPressureValidator, validateRequest, update);
router.delete('/:id', idParamValidator, validateRequest, remove);

module.exports = router;