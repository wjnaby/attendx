// organization.routes.js
const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/organization.controller');
const { authenticate, requireRole, requireOrgMember } = require('../middleware/auth.middleware');

router.use(authenticate);
router.post('/', ctrl.createOrganization);
router.get('/', ctrl.getOrganizations);
router.post('/join', ctrl.joinOrganization);
router.get('/:orgId', ctrl.getOrganization);
router.put('/:orgId', ctrl.updateOrganization);
router.get('/:orgId/members', requireOrgMember(['admin', 'manager']), ctrl.getMembers);
router.delete('/:orgId/members/:userId', requireOrgMember(['admin']), ctrl.removeMember);

module.exports = router;
