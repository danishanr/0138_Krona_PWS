const express = require('express');
const authMiddleware = require('../middlewares/authMiddleware');
const validateRequest = require('../middlewares/validateRequest');
const {
  idParamValidator,
  listQueryValidator,
  createMedicineValidator,
  updateMedicineValidator,
} = require('../validators/medicineValidator');
const { getAll, getById, create, update, remove } = require('../controllers/medicineController');

const router = express.Router();
router.use(authMiddleware);

router.get('/', listQueryValidator, validateRequest, getAll);
router.get('/:id', idParamValidator, validateRequest, getById);
router.post('/', createMedicineValidator, validateRequest, create);
router.put('/:id', updateMedicineValidator, validateRequest, update);
router.delete('/:id', idParamValidator, validateRequest, remove);

module.exports = router;