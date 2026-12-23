const express = require('express');
const authMiddleware = require('../middlewares/authMiddleware');
const validateRequest = require('../middlewares/validateRequest');
const {
  idParamValidator,
  listQueryValidator,
  createSymptomValidator,
  updateSymptomValidator,
} = require('../validators/symptomValidator');
const { getAll, getById, create, update, remove } = require('../controllers/symptomController');

const router = express.Router();
router.use(authMiddleware);

router.get('/', listQueryValidator, validateRequest, getAll);
router.get('/:id', idParamValidator, validateRequest, getById);
router.post('/', createSymptomValidator, validateRequest, create);
router.put('/:id', updateSymptomValidator, validateRequest, update);
router.delete('/:id', idParamValidator, validateRequest, remove);

module.exports = router;