/**
 * Attendance Controller
 */

const { Attendance, User, Organization, Department, QRSession, OrganizationMember } = require('../models');
const { createError } = require('../utils/helpers');
const { Op } = require('sequelize');
const { calculateDistance } = require('../utils/geo');

/**
 * POST /api/attendance/check-in - Manual or QR check-in
 */
const checkIn = async (req, res, next) => {
  try {
    const { organization_id, department_id, method = 'manual', latitude, longitude, notes } = req.body;

    // Verify membership
    const member = await OrganizationMember.findOne({
      where: { user_id: req.user.id, organization_id, is_active: true },
    });
    if (!member) throw createError('Not a member of this organization', 403);

    const org = await Organization.findByPk(organization_id);
    if (!org) throw createError('Organization not found', 404);

    const today = new Date().toISOString().split('T')[0];

    // Check for duplicate check-in today
    const existing = await Attendance.findOne({
      where: { user_id: req.user.id, organization_id, date: today },
    });
    if (existing && existing.check_in) {
      if (!existing.check_out) {
        throw createError('Already checked in. Please check out first.', 409);
      }
    }

    // GPS verification if required
    let gps_verified = false;
    if (org.gps_required) {
      if (!latitude || !longitude) {
        throw createError('GPS coordinates required for this organization', 400);
      }
      if (org.latitude && org.longitude) {
        const distance = calculateDistance(latitude, longitude, org.latitude, org.longitude);
        if (distance > org.geofence_radius) {
          throw createError(`You are ${Math.round(distance)}m away. Must be within ${org.geofence_radius}m.`, 403);
        }
        gps_verified = true;
      }
    } else if (latitude && longitude && org.latitude && org.longitude) {
      const distance = calculateDistance(latitude, longitude, org.latitude, org.longitude);
      gps_verified = distance <= org.geofence_radius;
    }

    // Determine status (late check)
    const now = new Date();
    let status = 'present';
    const settings = org.settings || {};
    if (settings.late_threshold_minutes) {
      // Simple late check - customizable per org
      const lateHour = 9; // 9 AM threshold (can be made configurable)
      if (now.getHours() > lateHour || (now.getHours() === lateHour && now.getMinutes() > settings.late_threshold_minutes)) {
        status = 'late';
      }
    }

    const attendance = await Attendance.create({
      user_id: req.user.id,
      organization_id,
      department_id: department_id || member.department_id,
      date: today,
      check_in: now,
      status,
      method,
      check_in_latitude: latitude,
      check_in_longitude: longitude,
      gps_verified,
      notes,
    });

    // Emit real-time update
    const io = req.app.get('io');
    io.to(`org:${organization_id}`).emit('attendance:checkin', {
      attendance_id: attendance.id,
      user_id: req.user.id,
      user_name: req.user.name,
      time: now,
    });

    res.status(201).json({ message: 'Checked in successfully', attendance });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/attendance/check-out
 */
const checkOut = async (req, res, next) => {
  try {
    const { organization_id, latitude, longitude } = req.body;
    const today = new Date().toISOString().split('T')[0];

    const attendance = await Attendance.findOne({
      where: { user_id: req.user.id, organization_id, date: today },
    });

    if (!attendance) throw createError('No check-in found for today', 404);
    if (attendance.check_out) throw createError('Already checked out', 409);

    const now = new Date();
    await attendance.update({
      check_out: now,
      check_out_latitude: latitude,
      check_out_longitude: longitude,
    });

    // Emit real-time update
    const io = req.app.get('io');
    io.to(`org:${organization_id}`).emit('attendance:checkout', {
      attendance_id: attendance.id,
      user_id: req.user.id,
      time: now,
    });

    res.json({ message: 'Checked out successfully', attendance });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/attendance - Get attendance records
 */
const getAttendance = async (req, res, next) => {
  try {
    const { organization_id, user_id, date_from, date_to, status, page = 1, limit = 20 } = req.query;

    const where = {};
    if (organization_id) where.organization_id = organization_id;
    if (status) where.status = status;

    // Regular users can only see their own
    if (req.user.role === 'user') {
      where.user_id = req.user.id;
    } else if (user_id) {
      where.user_id = user_id;
    }

    if (date_from || date_to) {
      where.date = {};
      if (date_from) where.date[Op.gte] = date_from;
      if (date_to) where.date[Op.lte] = date_to;
    }

    const { count, rows } = await Attendance.findAndCountAll({
      where,
      include: [
        { model: User, as: 'user', attributes: ['id', 'name', 'email', 'avatar'] },
        { model: Organization, as: 'organization', attributes: ['id', 'name', 'logo'] },
        { model: Department, as: 'department', attributes: ['id', 'name'], required: false },
      ],
      order: [['date', 'DESC'], ['check_in', 'DESC']],
      limit: parseInt(limit),
      offset: (page - 1) * parseInt(limit),
    });

    res.json({ records: rows, total: count, page: parseInt(page), limit: parseInt(limit) });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/attendance/manual - Admin marks attendance manually
 */
const markManual = async (req, res, next) => {
  try {
    const { user_id, organization_id, department_id, date, status, check_in, check_out, notes } = req.body;

    // Check admin/manager permission
    const myMembership = await OrganizationMember.findOne({
      where: { user_id: req.user.id, organization_id, is_active: true },
    });
    if (!myMembership || (myMembership.role === 'member' && req.user.role !== 'super_admin')) {
      throw createError('Insufficient permissions', 403);
    }

    const [attendance, created] = await Attendance.findOrCreate({
      where: { user_id, organization_id, date },
      defaults: {
        department_id,
        status: status || 'present',
        check_in: check_in ? new Date(check_in) : null,
        check_out: check_out ? new Date(check_out) : null,
        method: 'manual',
        marked_by: req.user.id,
        notes,
      },
    });

    if (!created) {
      await attendance.update({
        status: status || attendance.status,
        check_in: check_in ? new Date(check_in) : attendance.check_in,
        check_out: check_out ? new Date(check_out) : attendance.check_out,
        notes: notes || attendance.notes,
        marked_by: req.user.id,
      });
    }

    res.json({ message: created ? 'Attendance marked' : 'Attendance updated', attendance });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/attendance/today/:orgId - Today's attendance for org
 */
const getTodayAttendance = async (req, res, next) => {
  try {
    const today = new Date().toISOString().split('T')[0];
    const records = await Attendance.findAll({
      where: { organization_id: req.params.orgId, date: today },
      include: [{ model: User, as: 'user', attributes: ['id', 'name', 'email', 'avatar'] }],
      order: [['check_in', 'DESC']],
    });

    const totalMembers = await OrganizationMember.count({
      where: { organization_id: req.params.orgId, is_active: true },
    });

    const stats = {
      present: records.filter(r => r.status === 'present').length,
      late: records.filter(r => r.status === 'late').length,
      absent: totalMembers - records.length,
      total: totalMembers,
    };

    res.json({ date: today, records, stats });
  } catch (error) {
    next(error);
  }
};

module.exports = { checkIn, checkOut, getAttendance, markManual, getTodayAttendance };
