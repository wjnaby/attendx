/**
 * Models Index - Defines all associations
 */

const User = require('./User');
const Organization = require('./Organization');
const Department = require('./Department');
const Attendance = require('./Attendance');
const QRSession = require('./QRSession');
const OrganizationMember = require('./OrganizationMember');
const Notification = require('./Notification');

// ─── Associations ──────────────────────────────────────────────────────────────

// User <-> Organization (many-to-many through OrganizationMember)
User.belongsToMany(Organization, {
  through: OrganizationMember,
  foreignKey: 'user_id',
  otherKey: 'organization_id',
  as: 'organizations',
});
Organization.belongsToMany(User, {
  through: OrganizationMember,
  foreignKey: 'organization_id',
  otherKey: 'user_id',
  as: 'members',
});

// Organization owner
Organization.belongsTo(User, { foreignKey: 'owner_id', as: 'owner' });
User.hasMany(Organization, { foreignKey: 'owner_id', as: 'owned_organizations' });

// Department
Department.belongsTo(Organization, { foreignKey: 'organization_id', as: 'organization' });
Organization.hasMany(Department, { foreignKey: 'organization_id', as: 'departments' });

Department.belongsTo(User, { foreignKey: 'manager_id', as: 'manager' });
OrganizationMember.belongsTo(Department, { foreignKey: 'department_id', as: 'department' });

// Attendance
Attendance.belongsTo(User, { foreignKey: 'user_id', as: 'user' });
Attendance.belongsTo(Organization, { foreignKey: 'organization_id', as: 'organization' });
Attendance.belongsTo(Department, { foreignKey: 'department_id', as: 'department' });
Attendance.belongsTo(QRSession, { foreignKey: 'qr_session_id', as: 'qr_session' });
Attendance.belongsTo(User, { foreignKey: 'marked_by', as: 'marked_by_user' });

User.hasMany(Attendance, { foreignKey: 'user_id', as: 'attendance_records' });
Organization.hasMany(Attendance, { foreignKey: 'organization_id', as: 'attendance_records' });

// QR Sessions
QRSession.belongsTo(Organization, { foreignKey: 'organization_id', as: 'organization' });
QRSession.belongsTo(User, { foreignKey: 'created_by', as: 'creator' });
QRSession.belongsTo(Department, { foreignKey: 'department_id', as: 'department' });

// Notifications
Notification.belongsTo(User, { foreignKey: 'user_id', as: 'user' });
Notification.belongsTo(Organization, { foreignKey: 'organization_id', as: 'organization' });
User.hasMany(Notification, { foreignKey: 'user_id', as: 'notifications' });

// OrganizationMember
OrganizationMember.belongsTo(User, { foreignKey: 'user_id', as: 'user' });
OrganizationMember.belongsTo(Organization, { foreignKey: 'organization_id', as: 'organization' });

module.exports = {
  User,
  Organization,
  Department,
  Attendance,
  QRSession,
  OrganizationMember,
  Notification,
};
