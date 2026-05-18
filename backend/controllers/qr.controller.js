/**
 * QR Code Controller
 */

const QRCode = require('qrcode');
const jwt = require('jsonwebtoken');
const { QRSession, Attendance, OrganizationMember } = require('../models');
const { createError } = require('../utils/helpers');

/**
 * POST /api/qr/generate - Generate QR session
 */
const generateQR = async (req, res, next) => {
  try {
    const { organization_id, department_id, title, expires_minutes = 15, max_uses, latitude, longitude } = req.body;

    const date = new Date().toISOString().split('T')[0];
    const expiresAt = new Date(Date.now() + expires_minutes * 60 * 1000);

    // Create signed QR token
    const qrData = { organization_id, department_id, date, type: 'attendance' };
    const qrToken = jwt.sign(qrData, process.env.QR_SECRET || process.env.JWT_SECRET, {
      expiresIn: `${expires_minutes}m`,
    });

    // Generate QR code image (base64)
    const qrPayload = JSON.stringify({ token: qrToken, org: organization_id });
    const qrCodeImage = await QRCode.toDataURL(qrPayload, {
      errorCorrectionLevel: 'H',
      width: 400,
      margin: 2,
      color: { dark: '#0f172a', light: '#ffffff' },
    });

    const session = await QRSession.create({
      organization_id,
      department_id,
      created_by: req.user.id,
      title: title || `Attendance ${date}`,
      qr_code: qrCodeImage,
      qr_token: qrToken,
      date,
      expires_at: expiresAt,
      max_uses,
      latitude,
      longitude,
    });

    // Broadcast to organization room
    const io = req.app.get('io');
    io.to(`org:${organization_id}`).emit('qr:generated', {
      session_id: session.id,
      expires_at: expiresAt,
    });

    res.status(201).json({ session });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/qr/scan - Scan QR and record attendance
 */
const scanQR = async (req, res, next) => {
  try {
    const { token, latitude, longitude } = req.body;
    if (!token) throw createError('QR token required', 400);

    // Verify QR token
    let decoded;
    try {
      decoded = jwt.verify(token, process.env.QR_SECRET || process.env.JWT_SECRET);
    } catch {
      throw createError('Invalid or expired QR code', 400);
    }

    const { organization_id, department_id, date } = decoded;

    // Find active QR session
    const session = await QRSession.findOne({
      where: { qr_token: token, is_active: true },
    });
    if (!session) throw createError('QR session not found or expired', 404);

    if (new Date() > session.expires_at) {
      await session.update({ is_active: false });
      throw createError('QR code has expired', 400);
    }

    if (session.max_uses && session.use_count >= session.max_uses) {
      throw createError('QR code maximum uses reached', 400);
    }

    // Verify membership
    const member = await OrganizationMember.findOne({
      where: { user_id: req.user.id, organization_id, is_active: true },
    });
    if (!member) throw createError('Not a member of this organization', 403);

    // Check duplicate
    const existing = await Attendance.findOne({
      where: { user_id: req.user.id, organization_id, date },
    });
    if (existing?.check_in) throw createError('Already marked attendance for today', 409);

    // Create attendance
    const attendance = await Attendance.create({
      user_id: req.user.id,
      organization_id,
      department_id: department_id || member.department_id,
      date,
      check_in: new Date(),
      status: 'present',
      method: 'qr',
      qr_session_id: session.id,
      check_in_latitude: latitude,
      check_in_longitude: longitude,
    });

    // Increment use count
    await session.increment('use_count');

    // Real-time update
    const io = req.app.get('io');
    io.to(`org:${organization_id}`).emit('attendance:qr_scan', {
      user_id: req.user.id,
      user_name: req.user.name,
      time: new Date(),
    });

    res.json({ message: 'Attendance recorded via QR', attendance });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/qr/sessions/:orgId - Get QR sessions for org
 */
const getSessions = async (req, res, next) => {
  try {
    const sessions = await QRSession.findAll({
      where: { organization_id: req.params.orgId },
      order: [['created_at', 'DESC']],
      limit: 20,
    });
    res.json({ sessions });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/qr/sessions/:sessionId - Deactivate QR session
 */
const deactivateSession = async (req, res, next) => {
  try {
    const session = await QRSession.findByPk(req.params.sessionId);
    if (!session) throw createError('Session not found', 404);
    await session.update({ is_active: false });
    res.json({ message: 'QR session deactivated' });
  } catch (error) {
    next(error);
  }
};

module.exports = { generateQR, scanQR, getSessions, deactivateSession };
