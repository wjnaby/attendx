/**
 * Auth Controller
 * Handles registration, login, logout, password reset
 */

const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const { User } = require('../models');
const { sendEmail } = require('../utils/email');
const { createError } = require('../utils/helpers');

/**
 * Generate JWT tokens
 */
const generateTokens = (userId) => {
  const access = jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
  const refresh = jwt.sign({ id: userId }, process.env.JWT_REFRESH_SECRET, {
    expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '30d',
  });
  return { access, refresh };
};

/**
 * POST /api/auth/register
 */
const register = async (req, res, next) => {
  try {
    const { name, email, password, phone } = req.body;

    const existing = await User.findOne({ where: { email } });
    if (existing) throw createError('Email already registered', 409);

    const verificationToken = crypto.randomBytes(32).toString('hex');

    const user = await User.create({
      name, email, password, phone,
      email_verification_token: verificationToken,
    });

    // Send verification email (non-blocking)
    sendEmail({
      to: email,
      subject: 'Welcome to AttendX - Verify Your Email',
      template: 'verify-email',
      data: { name, token: verificationToken, url: `${process.env.FRONTEND_URL}/verify-email?token=${verificationToken}` },
    }).catch(console.error);

    const tokens = generateTokens(user.id);

    res.status(201).json({
      message: 'Account created successfully. Please verify your email.',
      user: user.toSafeJSON(),
      tokens,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/auth/login
 */
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ where: { email } });
    if (!user) throw createError('Invalid credentials', 401);

    const valid = await user.verifyPassword(password);
    if (!valid) throw createError('Invalid credentials', 401);

    if (!user.is_active) throw createError('Account deactivated. Contact support.', 403);

    await user.update({ last_login: new Date() });

    const tokens = generateTokens(user.id);

    res.json({
      message: 'Login successful',
      user: user.toSafeJSON(),
      tokens,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/auth/refresh
 */
const refreshToken = async (req, res, next) => {
  try {
    const { refresh_token } = req.body;
    if (!refresh_token) throw createError('Refresh token required', 400);

    const decoded = jwt.verify(refresh_token, process.env.JWT_REFRESH_SECRET);
    const user = await User.findByPk(decoded.id);
    if (!user || !user.is_active) throw createError('Invalid refresh token', 401);

    const tokens = generateTokens(user.id);
    res.json({ tokens });
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return next(createError('Refresh token expired, please login again', 401));
    }
    next(error);
  }
};

/**
 * POST /api/auth/forgot-password
 */
const forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ where: { email } });

    // Always return success (don't leak whether email exists)
    if (!user) {
      return res.json({ message: 'If that email exists, a reset link has been sent.' });
    }

    const resetToken = crypto.randomBytes(32).toString('hex');
    const resetExpires = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

    await user.update({
      password_reset_token: resetToken,
      password_reset_expires: resetExpires,
    });

    sendEmail({
      to: email,
      subject: 'AttendX - Password Reset Request',
      template: 'reset-password',
      data: {
        name: user.name,
        url: `${process.env.FRONTEND_URL}/reset-password?token=${resetToken}`,
      },
    }).catch(console.error);

    res.json({ message: 'If that email exists, a reset link has been sent.' });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/auth/reset-password
 */
const resetPassword = async (req, res, next) => {
  try {
    const { token, password } = req.body;

    const user = await User.findOne({
      where: { password_reset_token: token },
    });

    if (!user || new Date() > user.password_reset_expires) {
      throw createError('Invalid or expired reset token', 400);
    }

    await user.update({
      password,
      password_reset_token: null,
      password_reset_expires: null,
    });

    res.json({ message: 'Password reset successful. You can now login.' });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/auth/verify-email
 */
const verifyEmail = async (req, res, next) => {
  try {
    const { token } = req.body;
    const user = await User.findOne({ where: { email_verification_token: token } });

    if (!user) throw createError('Invalid verification token', 400);

    await user.update({ email_verified: true, email_verification_token: null });

    res.json({ message: 'Email verified successfully' });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/auth/me
 */
const getMe = async (req, res) => {
  res.json({ user: req.user.toSafeJSON() });
};

/**
 * POST /api/auth/logout (client-side token invalidation)
 */
const logout = (req, res) => {
  res.json({ message: 'Logged out successfully' });
};

module.exports = { register, login, refreshToken, forgotPassword, resetPassword, verifyEmail, getMe, logout };
