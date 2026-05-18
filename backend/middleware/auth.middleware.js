/**
 * Authentication & Authorization Middleware
 */

const jwt = require('jsonwebtoken');
const { User, OrganizationMember } = require('../models');

/**
 * Verify JWT token and attach user to request
 */
const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Access token required' });
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await User.findByPk(decoded.id, {
      attributes: { exclude: ['password', 'password_reset_token', 'email_verification_token'] },
    });

    if (!user || !user.is_active) {
      return res.status(401).json({ error: 'User not found or account deactivated' });
    }

    req.user = user;
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ error: 'Token expired', code: 'TOKEN_EXPIRED' });
    }
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({ error: 'Invalid token' });
    }
    next(error);
  }
};

/**
 * Require specific global roles
 */
const requireRole = (...roles) => (req, res, next) => {
  if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
  if (!roles.includes(req.user.role)) {
    return res.status(403).json({ error: 'Insufficient permissions' });
  }
  next();
};

/**
 * Require organization membership and optional org-level role
 */
const requireOrgMember = (orgRoles = []) => async (req, res, next) => {
  try {
    const orgId = req.params.orgId || req.body.organization_id || req.query.organization_id;
    if (!orgId) return res.status(400).json({ error: 'Organization ID required' });

    // Super admins bypass org check
    if (req.user.role === 'super_admin') {
      req.orgMember = { role: 'admin' };
      return next();
    }

    const member = await OrganizationMember.findOne({
      where: { user_id: req.user.id, organization_id: orgId, is_active: true },
    });

    if (!member) return res.status(403).json({ error: 'Not a member of this organization' });
    if (orgRoles.length && !orgRoles.includes(member.role)) {
      return res.status(403).json({ error: 'Insufficient organization permissions' });
    }

    req.orgMember = member;
    next();
  } catch (error) {
    next(error);
  }
};

module.exports = { authenticate, requireRole, requireOrgMember };
