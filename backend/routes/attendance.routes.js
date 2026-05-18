const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/attendance.controller');
const { authenticate } = require('../middleware/auth.middleware');

router.use(authenticate);
router.post('/check-in', ctrl.checkIn);
router.post('/check-out', ctrl.checkOut);
router.get('/', ctrl.getAttendance);
router.post('/manual', ctrl.markManual);
router.get('/today/:orgId', ctrl.getTodayAttendance);

module.exports = router;
