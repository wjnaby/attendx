/**
 * Organization Model
 */

const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Organization = sequelize.define('Organization', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  name: {
    type: DataTypes.STRING(150),
    allowNull: false,
  },
  slug: {
    type: DataTypes.STRING(150),
    allowNull: false,
    unique: true,
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  logo: {
    type: DataTypes.STRING(500),
    allowNull: true,
  },
  type: {
    type: DataTypes.ENUM('school', 'university', 'company', 'organization', 'event', 'team', 'other'),
    defaultValue: 'organization',
  },
  address: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  // Geofencing settings
  latitude: {
    type: DataTypes.DECIMAL(10, 8),
    allowNull: true,
  },
  longitude: {
    type: DataTypes.DECIMAL(11, 8),
    allowNull: true,
  },
  geofence_radius: {
    type: DataTypes.INTEGER,
    defaultValue: 100,
    comment: 'Radius in meters for GPS verification',
  },
  gps_required: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
  },
  join_code: {
    type: DataTypes.STRING(10),
    unique: true,
    allowNull: true,
  },
  is_active: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
  },
  settings: {
    type: DataTypes.JSON,
    defaultValue: {
      allow_manual_attendance: true,
      require_checkout: false,
      attendance_window_minutes: 30,
      late_threshold_minutes: 15,
    },
  },
  owner_id: {
    type: DataTypes.UUID,
    allowNull: false,
  },
}, {
  tableName: 'organizations',
  hooks: {
   beforeCreate: (org) => 
    {
      if (!org.join_code) {
        org.join_code = Math.random().toString(36).substring(2, 8).toUpperCase();
      }
      if (!org.slug) {
        org.slug = org.name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '') + '-' + Date.now();
      }
    },
  },
});

module.exports = Organization;
