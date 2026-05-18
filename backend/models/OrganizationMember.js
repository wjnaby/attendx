/**
 * Organization Member Model (pivot table)
 */

const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const OrganizationMember = sequelize.define('OrganizationMember', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  user_id: { type: DataTypes.UUID, allowNull: false },
  organization_id: { type: DataTypes.UUID, allowNull: false },
  department_id: { type: DataTypes.UUID, allowNull: true },
  role: {
    type: DataTypes.ENUM('admin', 'manager', 'member'),
    defaultValue: 'member',
  },
  is_active: { type: DataTypes.BOOLEAN, defaultValue: true },
  joined_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
}, { tableName: 'organization_members' });

module.exports = OrganizationMember;
