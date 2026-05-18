const express = require('express');
const r = express.Router();
const { authenticate, requireOrgMember } = require('../middleware/auth.middleware');
const { Department, OrganizationMember } = require('../models');
const { createError } = require('../utils/helpers');

r.use(authenticate);

r.post('/', async (req, res, next) => {
  try {
    const { name, description, organization_id, manager_id } = req.body;
    const dept = await Department.create({ name, description, organization_id, manager_id });
    res.status(201).json({ message: 'Department created', department: dept });
  } catch (e) { next(e); }
});

r.get('/org/:orgId', async (req, res, next) => {
  try {
    const depts = await Department.findAll({ where: { organization_id: req.params.orgId, is_active: true } });
    res.json({ departments: depts });
  } catch (e) { next(e); }
});

r.put('/:id', async (req, res, next) => {
  try {
    const dept = await Department.findByPk(req.params.id);
    if (!dept) throw createError('Department not found', 404);
    await dept.update(req.body);
    res.json({ message: 'Department updated', department: dept });
  } catch (e) { next(e); }
});

r.delete('/:id', async (req, res, next) => {
  try {
    const dept = await Department.findByPk(req.params.id);
    if (!dept) throw createError('Department not found', 404);
    await dept.update({ is_active: false });
    res.json({ message: 'Department deleted' });
  } catch (e) { next(e); }
});

// Assign member to department
r.post('/:deptId/assign', async (req, res, next) => {
  try {
    const { user_id, organization_id } = req.body;
    const member = await OrganizationMember.findOne({ where: { user_id, organization_id, is_active: true } });
    if (!member) throw createError('User is not a member', 404);
    await member.update({ department_id: req.params.deptId });
    res.json({ message: 'Member assigned to department' });
  } catch (e) { next(e); }
});

module.exports = r;
