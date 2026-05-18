/**
 * AttendX Database Seeder
 * Run: node seeders/index.js
 */

require('dotenv').config();
const bcrypt = require('bcryptjs');
const { sequelize } = require('../config/database');
const { User, Organization, Department, OrganizationMember, Attendance, QRSession } = require('../models');

const seed = async () => {
  try {
    await sequelize.authenticate();
    console.log('✅ Connected to database');

    await sequelize.sync({ force: true });
    console.log('✅ Tables created');

    // ─── Users ───────────────────────────────────────────────────────────────
    const password = await bcrypt.hash('password123', 12);

    const superAdmin = await User.create({
      name: 'Super Admin',
      email: 'admin@attendx.com',
      password: 'password123',
      role: 'super_admin',
      email_verified: true,
      is_active: true,
    });

    const orgAdmin = await User.create({
      name: 'Sarah Johnson',
      email: 'sarah@techcorp.com',
      password: 'password123',
      role: 'org_admin',
      email_verified: true,
      phone: '+1234567890',
    });

    const users = await User.bulkCreate([
      { name: 'Alice Chen', email: 'alice@techcorp.com', password: 'password123', email_verified: true },
      { name: 'Bob Martinez', email: 'bob@techcorp.com', password: 'password123', email_verified: true },
      { name: 'Charlie Kim', email: 'charlie@techcorp.com', password: 'password123', email_verified: true },
      { name: 'Diana Lee', email: 'diana@techcorp.com', password: 'password123', email_verified: true },
      { name: 'Edward Wong', email: 'edward@techcorp.com', password: 'password123', email_verified: true },
    ]);

    console.log('✅ Users seeded');

    // ─── Organization ─────────────────────────────────────────────────────────
    const org = await Organization.create({
      name: 'TechCorp Inc.',
      slug: 'techcorp-inc',
      description: 'A leading technology company',
      type: 'company',
      address: '123 Tech Street, San Francisco, CA',
      latitude: 37.7749,
      longitude: -122.4194,
      geofence_radius: 200,
      gps_required: false,
      owner_id: orgAdmin.id,
      join_code: 'TECH01',
      settings: {
        allow_manual_attendance: true,
        require_checkout: true,
        attendance_window_minutes: 30,
        late_threshold_minutes: 15,
      },
    });

    const schoolOrg = await Organization.create({
      name: 'Springfield University',
      slug: 'springfield-university',
      description: 'A prestigious university',
      type: 'university',
      address: '456 University Ave, Springfield',
      owner_id: superAdmin.id,
      join_code: 'UNIV01',
    });

    console.log('✅ Organizations seeded');

    // ─── Departments ──────────────────────────────────────────────────────────
    const [engDept, hrDept, productDept] = await Department.bulkCreate([
      { name: 'Engineering', description: 'Software Engineering Team', organization_id: org.id, manager_id: users[0].id },
      { name: 'Human Resources', description: 'HR Department', organization_id: org.id },
      { name: 'Product', description: 'Product Management', organization_id: org.id, manager_id: users[2].id },
    ]);

    console.log('✅ Departments seeded');

    // ─── Memberships ──────────────────────────────────────────────────────────
    await OrganizationMember.create({ user_id: orgAdmin.id, organization_id: org.id, role: 'admin' });
    await OrganizationMember.create({ user_id: users[0].id, organization_id: org.id, role: 'manager', department_id: engDept.id });
    await OrganizationMember.create({ user_id: users[1].id, organization_id: org.id, role: 'member', department_id: engDept.id });
    await OrganizationMember.create({ user_id: users[2].id, organization_id: org.id, role: 'manager', department_id: productDept.id });
    await OrganizationMember.create({ user_id: users[3].id, organization_id: org.id, role: 'member', department_id: hrDept.id });
    await OrganizationMember.create({ user_id: users[4].id, organization_id: org.id, role: 'member', department_id: engDept.id });

    console.log('✅ Memberships seeded');

    // ─── Attendance Records (last 30 days) ───────────────────────────────────
    const allUsers = [orgAdmin, ...users];
    const attendanceRecords = [];

    for (let day = 29; day >= 0; day--) {
      const date = new Date();
      date.setDate(date.getDate() - day);
      const dateStr = date.toISOString().split('T')[0];
      const dayOfWeek = date.getDay();
      if (dayOfWeek === 0 || dayOfWeek === 6) continue; // Skip weekends

      for (const user of allUsers) {
        const rand = Math.random();
        if (rand < 0.1) continue; // 10% absent

        const checkInHour = 8 + Math.floor(Math.random() * 2);
        const checkInMin = Math.floor(Math.random() * 59);
        const checkIn = new Date(date);
        checkIn.setHours(checkInHour, checkInMin, 0);

        const checkOut = new Date(checkIn);
        checkOut.setHours(checkInHour + 8 + Math.floor(Math.random() * 2), Math.floor(Math.random() * 59));

        const isLate = checkInHour > 9 || (checkInHour === 9 && checkInMin > 15);

        attendanceRecords.push({
          user_id: user.id,
          organization_id: org.id,
          department_id: engDept.id,
          date: dateStr,
          check_in: checkIn,
          check_out: checkOut,
          status: isLate ? 'late' : 'present',
          method: Math.random() > 0.5 ? 'qr' : 'manual',
          duration_minutes: Math.round((checkOut - checkIn) / 60000),
        });
      }
    }

    await Attendance.bulkCreate(attendanceRecords, { ignoreDuplicates: true });
    console.log(`✅ ${attendanceRecords.length} attendance records seeded`);

    console.log('\n🎉 Seeding complete!\n');
    console.log('Test Accounts:');
    console.log('  Super Admin: admin@attendx.com / password123');
    console.log('  Org Admin:   sarah@techcorp.com / password123');
    console.log('  User:        alice@techcorp.com / password123');
    console.log(`\n  Join Code: TECH01\n`);

    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding failed:', error);
    process.exit(1);
  }
};

seed();
