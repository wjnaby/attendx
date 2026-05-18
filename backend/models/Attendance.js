/**
 * Attendance Model
 */

const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Attendance = sequelize.define('Attendance', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  user_id: {
    type: DataTypes.UUID,
    allowNull: false,
  },
  organization_id: {
    type: DataTypes.UUID,
    allowNull: false,
  },
  department_id: {
    type: DataTypes.UUID,
    allowNull: true,
  },
  date: {
    type: DataTypes.DATEONLY,
    allowNull: false,
  },
  check_in: {
    type: DataTypes.DATE,
    allowNull: true,
  },
  check_out: {
    type: DataTypes.DATE,
    allowNull: true,
  },
  status: {
    type: DataTypes.ENUM('present', 'absent', 'late', 'half_day', 'leave', 'holiday'),
    defaultValue: 'present',
  },
  method: {
    type: DataTypes.ENUM('qr', 'manual', 'face', 'gps'),
    defaultValue: 'manual',
  },
  // GPS data
  check_in_latitude: { type: DataTypes.DECIMAL(10, 8), allowNull: true },
  check_in_longitude: { type: DataTypes.DECIMAL(11, 8), allowNull: true },
  check_out_latitude: { type: DataTypes.DECIMAL(10, 8), allowNull: true },
  check_out_longitude: { type: DataTypes.DECIMAL(11, 8), allowNull: true },
  gps_verified: { type: DataTypes.BOOLEAN, defaultValue: false },
  // Duration in minutes
  duration_minutes: { type: DataTypes.INTEGER, allowNull: true },
  notes: { type: DataTypes.TEXT, allowNull: true },
  marked_by: {
    type: DataTypes.UUID,
    allowNull: true,
    comment: 'Admin/manager who manually marked this attendance',
  },
  qr_session_id: {
    type: DataTypes.UUID,
    allowNull: true,
  },
  is_verified: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
  },
}, {
  tableName: 'attendance',
  hooks: {
    beforeSave: (record) => {
      if (record.check_in && record.check_out) {
        const diff = new Date(record.check_out) - new Date(record.check_in);
        record.duration_minutes = Math.round(diff / 60000);
      }
    },
  },
});

module.exports = Attendance;
