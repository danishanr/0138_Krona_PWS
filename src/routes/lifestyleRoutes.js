const express = require('express');
const authMiddleware = require('../middlewares/authMiddleware');
const validateRequest = require('../middlewares/validateRequest');
const {
  idParamValidator,
  listQueryValidator,
  createLifestyleValidator,
  updateLifestyleValidator,
} = require('../validators/lifestyleValidator');
const { getAll, getById, create, update, remove } = require('../controllers/lifestyleController');

const router = express.Router();
router.use(authMiddleware);

router.get('/', listQueryValidator, validateRequest, getAll);
router.get('/:id', idParamValidator, validateRequest, getById);
router.post('/', createLifestyleValidator, validateRequest, create);
router.put('/:id', updateLifestyleValidator, validateRequest, update);
router.delete('/:id', idParamValidator, validateRequest, remove);

module.exports = router;