const express = require('express');
const authMiddleware = require('../middlewares/authMiddleware');
const validateRequest = require('../middlewares/validateRequest');
const {
  idParamValidator,
  listQueryValidator,
  createDoctorVisitValidator,
  updateDoctorVisitValidator,
} = require('../validators/doctorVisitValidator');
const {
  getAll,
  getById,
  create,
  update,
  remove,
} = require('../controllers/doctorVisitController');

const router = express.Router();
router.use(authMiddleware);

router.get('/', listQueryValidator, validateRequest, getAll);
router.get('/:id', idParamValidator, validateRequest, getById);
router.post('/', createDoctorVisitValidator, validateRequest, create);
router.put('/:id', updateDoctorVisitValidator, validateRequest, update);
router.delete('/:id', idParamValidator, validateRequest, remove);

module.exports = router;