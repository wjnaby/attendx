// notification.routes.js
const express = require('express');
const r = express.Router();
const { authenticate } = require('../middleware/auth.middleware');
const { Notification } = require('../models');
const { Op } = require('sequelize');

r.use(authenticate);

r.get('/', async (req, res, next) => {
  try {
    const notifs = await Notification.findAll({
      where: { user_id: req.user.id },
      order: [['created_at', 'DESC']],
      limit: 30,
    });
    res.json({ notifications: notifs });
  } catch (e) { next(e); }
});

r.put('/:id/read', async (req, res, next) => {
  try {
    await Notification.update({ is_read: true }, { where: { id: req.params.id, user_id: req.user.id } });
    res.json({ message: 'Marked as read' });
  } catch (e) { next(e); }
});

r.put('/read-all', async (req, res, next) => {
  try {
    await Notification.update({ is_read: true }, { where: { user_id: req.user.id, is_read: false } });
    res.json({ message: 'All notifications marked as read' });
  } catch (e) { next(e); }
});

r.get('/unread-count', async (req, res, next) => {
  try {
    const count = await Notification.count({ where: { user_id: req.user.id, is_read: false } });
    res.json({ count });
  } catch (e) { next(e); }
});

module.exports = r;
