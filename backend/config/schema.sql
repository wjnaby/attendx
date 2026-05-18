-- ============================================================
-- AttendX Database Schema
-- Universal Attendance Management System
-- ============================================================

CREATE DATABASE IF NOT EXISTS attendx_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE attendx_db;

-- ─── Users ────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS users (
  id          CHAR(36) PRIMARY KEY DEFAULT (UUID()),
  name        VARCHAR(100) NOT NULL,
  email       VARCHAR(191) NOT NULL UNIQUE,
  password    VARCHAR(255) NOT NULL,
  phone       VARCHAR(20),
  avatar      VARCHAR(500),
  role        ENUM('super_admin','org_admin','user') DEFAULT 'user',
  is_active   BOOLEAN DEFAULT TRUE,
  email_verified              BOOLEAN DEFAULT FALSE,
  email_verification_token    VARCHAR(255),
  password_reset_token        VARCHAR(255),
  password_reset_expires      DATETIME,
  last_login  DATETIME,
  fcm_token   TEXT,
  timezone    VARCHAR(50) DEFAULT 'UTC',
  created_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  deleted_at  DATETIME,
  INDEX idx_email (email),
  INDEX idx_role (role)
);

-- ─── Organizations ────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS organizations (
  id              CHAR(36) PRIMARY KEY DEFAULT (UUID()),
  name            VARCHAR(150) NOT NULL,
  slug            VARCHAR(150) NOT NULL UNIQUE,
  description     TEXT,
  logo            VARCHAR(500),
  type            ENUM('school','university','company','organization','event','team','other') DEFAULT 'organization',
  address         TEXT,
  latitude        DECIMAL(10,8),
  longitude       DECIMAL(11,8),
  geofence_radius INT DEFAULT 100,
  gps_required    BOOLEAN DEFAULT FALSE,
  join_code       VARCHAR(10) UNIQUE,
  is_active       BOOLEAN DEFAULT TRUE,
  settings        JSON,
  owner_id        CHAR(36) NOT NULL,
  created_at      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  deleted_at      DATETIME,
  FOREIGN KEY (owner_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_slug (slug),
  INDEX idx_join_code (join_code),
  INDEX idx_owner (owner_id)
);

-- ─── Departments ──────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS departments (
  id              CHAR(36) PRIMARY KEY DEFAULT (UUID()),
  name            VARCHAR(100) NOT NULL,
  description     TEXT,
  organization_id CHAR(36) NOT NULL,
  manager_id      CHAR(36),
  is_active       BOOLEAN DEFAULT TRUE,
  created_at      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  deleted_at      DATETIME,
  FOREIGN KEY (organization_id) REFERENCES organizations(id) ON DELETE CASCADE,
  FOREIGN KEY (manager_id) REFERENCES users(id) ON DELETE SET NULL,
  INDEX idx_org (organization_id)
);

-- ─── Organization Members ─────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS organization_members (
  id              CHAR(36) PRIMARY KEY DEFAULT (UUID()),
  user_id         CHAR(36) NOT NULL,
  organization_id CHAR(36) NOT NULL,
  department_id   CHAR(36),
  role            ENUM('admin','manager','member') DEFAULT 'member',
  is_active       BOOLEAN DEFAULT TRUE,
  joined_at       DATETIME DEFAULT CURRENT_TIMESTAMP,
  created_at      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  deleted_at      DATETIME,
  UNIQUE KEY uk_user_org (user_id, organization_id),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (organization_id) REFERENCES organizations(id) ON DELETE CASCADE,
  FOREIGN KEY (department_id) REFERENCES departments(id) ON DELETE SET NULL,
  INDEX idx_org_member (organization_id, is_active)
);

-- ─── QR Sessions ─────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS qr_sessions (
  id              CHAR(36) PRIMARY KEY DEFAULT (UUID()),
  organization_id CHAR(36) NOT NULL,
  department_id   CHAR(36),
  created_by      CHAR(36) NOT NULL,
  title           VARCHAR(200) NOT NULL,
  qr_code         LONGTEXT NOT NULL,
  qr_token        TEXT NOT NULL,
  date            DATE NOT NULL,
  expires_at      DATETIME NOT NULL,
  is_active       BOOLEAN DEFAULT TRUE,
  max_uses        INT,
  use_count       INT DEFAULT 0,
  latitude        DECIMAL(10,8),
  longitude       DECIMAL(11,8),
  created_at      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  deleted_at      DATETIME,
  FOREIGN KEY (organization_id) REFERENCES organizations(id) ON DELETE CASCADE,
  FOREIGN KEY (created_by) REFERENCES users(id),
  INDEX idx_org_date (organization_id, date),
  INDEX idx_active (is_active, expires_at)
);

-- ─── Attendance ───────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS attendance (
  id                  CHAR(36) PRIMARY KEY DEFAULT (UUID()),
  user_id             CHAR(36) NOT NULL,
  organization_id     CHAR(36) NOT NULL,
  department_id       CHAR(36),
  date                DATE NOT NULL,
  check_in            DATETIME,
  check_out           DATETIME,
  status              ENUM('present','absent','late','half_day','leave','holiday') DEFAULT 'present',
  method              ENUM('qr','manual','face','gps') DEFAULT 'manual',
  check_in_latitude   DECIMAL(10,8),
  check_in_longitude  DECIMAL(11,8),
  check_out_latitude  DECIMAL(10,8),
  check_out_longitude DECIMAL(11,8),
  gps_verified        BOOLEAN DEFAULT FALSE,
  duration_minutes    INT,
  notes               TEXT,
  marked_by           CHAR(36),
  qr_session_id       CHAR(36),
  is_verified         BOOLEAN DEFAULT TRUE,
  created_at          DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at          DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  deleted_at          DATETIME,
  UNIQUE KEY uk_user_org_date (user_id, organization_id, date),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (organization_id) REFERENCES organizations(id) ON DELETE CASCADE,
  FOREIGN KEY (department_id) REFERENCES departments(id) ON DELETE SET NULL,
  FOREIGN KEY (marked_by) REFERENCES users(id) ON DELETE SET NULL,
  FOREIGN KEY (qr_session_id) REFERENCES qr_sessions(id) ON DELETE SET NULL,
  INDEX idx_user_date (user_id, date),
  INDEX idx_org_date (organization_id, date),
  INDEX idx_status (status)
);

-- ─── Notifications ────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS notifications (
  id              CHAR(36) PRIMARY KEY DEFAULT (UUID()),
  user_id         CHAR(36) NOT NULL,
  organization_id CHAR(36),
  title           VARCHAR(200) NOT NULL,
  message         TEXT NOT NULL,
  type            ENUM('attendance','reminder','system','alert','report') DEFAULT 'system',
  is_read         BOOLEAN DEFAULT FALSE,
  data            JSON,
  created_at      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  deleted_at      DATETIME,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_user_read (user_id, is_read)
);
