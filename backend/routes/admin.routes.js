const express = require('express');
const r = express.Router();
const { authenticate, requireRole } = require('../middleware/auth.middleware');
const { User, Organization, Attendance, OrganizationMember } = require('../models');
const { fn, col } = require('sequelize');

r.use(authenticate, requireRole('super_admin'));

// Platform-wide stats
r.get('/stats', async (req, res, next) => {
  try {
    const [users, orgs, members, todayAttendance] = await Promise.all([
      User.count(),
      Organization.count(),
      OrganizationMember.count({ where: { is_active: true } }),
      Attendance.count({ where: { date: new Date().toISOString().split('T')[0] } }),
    ]);
    res.json({ stats: { total_users: users, total_organizations: orgs, active_members: members, today_attendance: todayAttendance } });
  } catch (e) { next(e); }
});

// Manage users
r.get('/users', async (req, res, next) => {
  try {
    const users = await User.findAll({
      attributes: { exclude: ['password', 'password_reset_token', 'email_verification_token'] },
      order: [['created_at', 'DESC']],
    });
    res.json({ users });
  } catch (e) { next(e); }
});

r.put('/users/:id/toggle-active', async (req, res, next) => {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) return res.status(404).json({ error: 'User not found' });
    await user.update({ is_active: !user.is_active });
    res.json({ message: `User ${user.is_active ? 'activated' : 'deactivated'}`, user: user.toSafeJSON() });
  } catch (e) { next(e); }
});

// All organizations
r.get('/organizations', async (req, res, next) => {
  try {
    const orgs = await Organization.findAll({ order: [['created_at', 'DESC']] });
    res.json({ organizations: orgs });
  } catch (e) { next(e); }
});

module.exports = r;
