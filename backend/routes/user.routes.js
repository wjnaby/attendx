const express = require('express');
const r = express.Router();
const { authenticate, requireRole } = require('../middleware/auth.middleware');
const { User } = require('../models');
const { createError } = require('../utils/helpers');

r.use(authenticate);

// Get current user profile
r.get('/profile', (req, res) => res.json({ user: req.user.toSafeJSON() }));

// Update profile
r.put('/profile', async (req, res, next) => {
  try {
    const { name, phone, timezone, fcm_token } = req.body;
    await req.user.update({ name, phone, timezone, fcm_token });
    res.json({ message: 'Profile updated', user: req.user.toSafeJSON() });
  } catch (e) { next(e); }
});

// Change password
r.put('/change-password', async (req, res, next) => {
  try {
    const { current_password, new_password } = req.body;
    const user = await User.findByPk(req.user.id);
    const valid = await user.verifyPassword(current_password);
    if (!valid) throw createError('Current password is incorrect', 400);
    await user.update({ password: new_password });
    res.json({ message: 'Password changed successfully' });
  } catch (e) { next(e); }
});

// Admin: list all users
r.get('/', requireRole('super_admin'), async (req, res, next) => {
  try {
    const users = await User.findAll({ attributes: { exclude: ['password', 'password_reset_token'] } });
    res.json({ users });
  } catch (e) { next(e); }
});

module.exports = r;
