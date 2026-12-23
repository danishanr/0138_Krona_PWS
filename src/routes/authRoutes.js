const express = require('express');
const {
  register,
  login,
  refresh,
  logout,
  me,
} = require('../controllers/authController');
const {
  registerValidator,
  loginValidator,
  refreshValidator,
} = require('../validators/authValidator');
const validateRequest = require('../middlewares/validateRequest');
const authMiddleware = require('../middlewares/authMiddleware');

const router = express.Router();

router.post('/register', registerValidator, validateRequest, register);
router.post('/login', loginValidator, validateRequest, login);
router.post('/refresh', refreshValidator, validateRequest, refresh);
router.post('/logout', logout);
router.get('/me', authMiddleware, me);

module.exports = router;