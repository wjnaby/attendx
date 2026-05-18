const express = require('express');
const r = express.Router();
const ctrl = require('../controllers/report.controller');
const { authenticate } = require('../middleware/auth.middleware');
r.use(authenticate);
r.get('/export/pdf', ctrl.exportPDF);
r.get('/export/excel', ctrl.exportExcel);
r.get('/summary/:orgId', ctrl.getSummary);
module.exports = r;
