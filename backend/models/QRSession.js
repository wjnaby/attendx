/**
 * QR Session Model
 */

const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const QRSession = sequelize.define('QRSession', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  organization_id: { type: DataTypes.UUID, allowNull: false },
  department_id: { type: DataTypes.UUID, allowNull: true },
  created_by: { type: DataTypes.UUID, allowNull: false },
  title: { type: DataTypes.STRING(200), allowNull: false },
  qr_code: { type: DataTypes.TEXT, allowNull: false },
  qr_token: { type: DataTypes.STRING(500), allowNull: false },
  date: { type: DataTypes.DATEONLY, allowNull: false },
  expires_at: { type: DataTypes.DATE, allowNull: false },
  is_active: { type: DataTypes.BOOLEAN, defaultValue: true },
  max_uses: { type: DataTypes.INTEGER, allowNull: true },
  use_count: { type: DataTypes.INTEGER, defaultValue: 0 },
  latitude: { type: DataTypes.DECIMAL(10, 8), allowNull: true },
  longitude: { type: DataTypes.DECIMAL(11, 8), allowNull: true },
}, { tableName: 'qr_sessions' });

module.exports = QRSession;
