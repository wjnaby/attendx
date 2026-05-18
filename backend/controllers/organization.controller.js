/**
 * Organization Controller
 */

const { Organization, OrganizationMember, Department, User, Attendance } = require('../models');
const { createError } = require('../utils/helpers');
const { Op } = require('sequelize');

/**
 * POST /api/organizations - Create organization
 */
const createOrganization = async (req, res, next) => {
  try {
    const { name, description, type, address, latitude, longitude, geofence_radius, gps_required } = req.body;

    const org = await Organization.create({
      name, description, type, address, latitude, longitude,
      geofence_radius: geofence_radius || 100,
      gps_required: gps_required || false,
      owner_id: req.user.id,
    });

    // Add creator as admin member
    await OrganizationMember.create({
      user_id: req.user.id,
      organization_id: org.id,
      role: 'admin',
    });

    // Update user role to org_admin if not super_admin
    if (req.user.role === 'user') {
      await User.update({ role: 'org_admin' }, { where: { id: req.user.id } });
    }

    res.status(201).json({ message: 'Organization created', organization: org });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/organizations - List user's organizations
 */
const getOrganizations = async (req, res, next) => {
  try {
    let orgs;
    if (req.user.role === 'super_admin') {
      orgs = await Organization.findAll({
        include: [{ model: User, as: 'owner', attributes: ['id', 'name', 'email'] }],
        order: [['created_at', 'DESC']],
      });
    } else {
      const memberships = await OrganizationMember.findAll({
        where: { user_id: req.user.id, is_active: true },
        include: [{
          model: Organization,
          as: 'organization',
          include: [{ model: User, as: 'owner', attributes: ['id', 'name', 'email'] }],
        }],
      });
      orgs = memberships.map(m => ({ ...m.organization.toJSON(), member_role: m.role }));
    }
    res.json({ organizations: orgs });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/organizations/:orgId - Get single organization
 */
const getOrganization = async (req, res, next) => {
  try {
    const org = await Organization.findByPk(req.params.orgId, {
      include: [
        { model: User, as: 'owner', attributes: ['id', 'name', 'email'] },
        { model: Department, as: 'departments', where: { is_active: true }, required: false },
      ],
    });
    if (!org) throw createError('Organization not found', 404);

    const memberCount = await OrganizationMember.count({
      where: { organization_id: org.id, is_active: true },
    });

    res.json({ organization: { ...org.toJSON(), member_count: memberCount } });
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/organizations/:orgId - Update organization
 */
const updateOrganization = async (req, res, next) => {
  try {
    const org = await Organization.findByPk(req.params.orgId);
    if (!org) throw createError('Organization not found', 404);

    if (org.owner_id !== req.user.id && req.user.role !== 'super_admin') {
      throw createError('Only the owner can update this organization', 403);
    }

    const allowed = ['name', 'description', 'type', 'address', 'latitude', 'longitude',
      'geofence_radius', 'gps_required', 'settings', 'is_active'];
    const updates = {};
    allowed.forEach(k => { if (req.body[k] !== undefined) updates[k] = req.body[k]; });

    await org.update(updates);
    res.json({ message: 'Organization updated', organization: org });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/organizations/join - Join via join code
 */
const joinOrganization = async (req, res, next) => {
  try {
    const { join_code } = req.body;
    const org = await Organization.findOne({ where: { join_code, is_active: true } });
    if (!org) throw createError('Invalid join code', 404);

    const existing = await OrganizationMember.findOne({
      where: { user_id: req.user.id, organization_id: org.id },
    });
    if (existing) {
      if (existing.is_active) throw createError('Already a member of this organization', 409);
      await existing.update({ is_active: true });
      return res.json({ message: 'Rejoined organization', organization: org });
    }

    await OrganizationMember.create({
      user_id: req.user.id,
      organization_id: org.id,
      role: 'member',
    });

    res.json({ message: 'Joined organization successfully', organization: org });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/organizations/:orgId/members - Get organization members
 */
const getMembers = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, search } = req.query;
    const offset = (page - 1) * limit;

    const where = { organization_id: req.params.orgId, is_active: true };
    const userWhere = {};
    if (search) userWhere.name = { [Op.like]: `%${search}%` };

    const { count, rows } = await OrganizationMember.findAndCountAll({
      where,
      include: [{
        model: User, as: 'user',
        attributes: ['id', 'name', 'email', 'phone', 'avatar', 'role'],
        where: userWhere,
      }, {
        model: Department, as: 'department', required: false,
        attributes: ['id', 'name'],
      }],
      limit: parseInt(limit),
      offset,
      order: [['joined_at', 'DESC']],
    });

    res.json({ members: rows, total: count, page: parseInt(page), limit: parseInt(limit) });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/organizations/:orgId/members/:userId - Remove member
 */
const removeMember = async (req, res, next) => {
  try {
    const member = await OrganizationMember.findOne({
      where: { user_id: req.params.userId, organization_id: req.params.orgId },
    });
    if (!member) throw createError('Member not found', 404);

    await member.update({ is_active: false });
    res.json({ message: 'Member removed' });
  } catch (error) {
    next(error);
  }
};

module.exports = { createOrganization, getOrganizations, getOrganization, updateOrganization, joinOrganization, getMembers, removeMember };
