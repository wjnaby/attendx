const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/qr.controller');
const { authenticate } = require('../middleware/auth.middleware');

router.use(authenticate);
router.post('/generate', ctrl.generateQR);
router.post('/scan', ctrl.scanQR);
router.get('/sessions/:orgId', ctrl.getSessions);
router.delete('/sessions/:sessionId', ctrl.deactivateSession);

module.exports = router;
