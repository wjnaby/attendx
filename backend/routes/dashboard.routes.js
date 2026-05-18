// dashboard.routes.js
const express = require('express');
const r = express.Router();
const ctrl = require('../controllers/dashboard.controller');
const { authenticate } = require('../middleware/auth.middleware');
r.use(authenticate);
r.get('/overview/:orgId', ctrl.getOverview);
r.get('/personal', ctrl.getPersonalStats);
r.get('/top-attendance/:orgId', ctrl.getTopAttendees);
module.exports = r;
