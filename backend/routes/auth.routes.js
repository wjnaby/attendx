/**
 * Auth Routes
 */
const express = require('express');
const router = express.Router();
const { register, login, logout, forgotPassword, resetPassword, verifyEmail, getMe, refreshToken } = require('../controllers/auth.controller');
const { authenticate } = require('../middleware/auth.middleware');
const { body } = require('express-validator');
const { validateRequest } = require('../middleware/validate.middleware');

router.post('/register', [
  body('name').trim().isLength({ min: 2, max: 100 }),
  body('email').isEmail().normalizeEmail(),
  body('password').isLength({ min: 8 }),
  validateRequest,
], register);

router.post('/login', [
  body('email').isEmail().normalizeEmail(),
  body('password').notEmpty(),
  validateRequest,
], login);

router.post('/refresh', refreshToken);
router.post('/logout', authenticate, logout);
router.post('/forgot-password', [body('email').isEmail(), validateRequest], forgotPassword);
router.post('/reset-password', [
  body('token').notEmpty(),
  body('password').isLength({ min: 8 }),
  validateRequest,
], resetPassword);
router.post('/verify-email', verifyEmail);
router.get('/me', authenticate, getMe);

module.exports = router;
