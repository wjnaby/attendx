/**
 * Dashboard Controller
 */

const { Attendance, User, Organization, OrganizationMember, Department } = require('../models');
const { Op, fn, col, literal } = require('sequelize');
const { sequelize } = require('../config/database');

/**
 * GET /api/dashboard/overview/:orgId
 */
const getOverview = async (req, res, next) => {
  try {
    const { orgId } = req.params;
    const today = new Date().toISOString().split('T')[0];
    const thisMonth = new Date().toISOString().slice(0, 7); // YYYY-MM

    const [totalMembers, todayAttendance, monthlyStats] = await Promise.all([
      OrganizationMember.count({ where: { organization_id: orgId, is_active: true } }),

      Attendance.findAll({
        where: { organization_id: orgId, date: today },
        attributes: ['status'],
      }),

      Attendance.findAll({
        where: {
          organization_id: orgId,
          date: { [Op.like]: `${thisMonth}%` },
        },
        attributes: ['status', 'date'],
      }),
    ]);

    const todayStats = {
      present: todayAttendance.filter(r => r.status === 'present').length,
      late: todayAttendance.filter(r => r.status === 'late').length,
      absent: totalMembers - todayAttendance.length,
      total: totalMembers,
      attendance_rate: totalMembers > 0 ? Math.round((todayAttendance.length / totalMembers) * 100) : 0,
    };

    // Group monthly by date
    const byDate = {};
    monthlyStats.forEach(r => {
      if (!byDate[r.date]) byDate[r.date] = { present: 0, late: 0, absent: 0 };
      if (r.status === 'present') byDate[r.date].present++;
      else if (r.status === 'late') byDate[r.date].late++;
    });

    const dailyTrend = Object.entries(byDate).map(([date, stats]) => ({
      date,
      ...stats,
      absent: totalMembers - stats.present - stats.late,
    })).sort((a, b) => a.date.localeCompare(b.date));

    res.json({ today: todayStats, daily_trend: dailyTrend, total_members: totalMembers });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/dashboard/personal - Personal attendance stats
 */
const getPersonalStats = async (req, res, next) => {
  try {
    const { organization_id, month } = req.query;
    const targetMonth = month || new Date().toISOString().slice(0, 7);

    const where = {
      user_id: req.user.id,
      date: { [Op.like]: `${targetMonth}%` },
    };
    if (organization_id) where.organization_id = organization_id;

    const records = await Attendance.findAll({ where, order: [['date', 'ASC']] });

    const stats = {
      present: records.filter(r => r.status === 'present').length,
      late: records.filter(r => r.status === 'late').length,
      absent: records.filter(r => r.status === 'absent').length,
      total_days: records.length,
      avg_duration: 0,
    };

    const durations = records.filter(r => r.duration_minutes).map(r => r.duration_minutes);
    if (durations.length) {
      stats.avg_duration = Math.round(durations.reduce((a, b) => a + b, 0) / durations.length);
    }

    res.json({ stats, records, month: targetMonth });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/dashboard/top-attendance/:orgId
 */
const getTopAttendees = async (req, res, next) => {
  try {
    const { month } = req.query;
    const targetMonth = month || new Date().toISOString().slice(0, 7);

    const results = await Attendance.findAll({
      where: {
        organization_id: req.params.orgId,
        date: { [Op.like]: `${targetMonth}%` },
        status: { [Op.in]: ['present', 'late'] },
      },
      attributes: ['user_id', [fn('COUNT', col('id')), 'days_present']],
      include: [{ model: User, as: 'user', attributes: ['id', 'name', 'email', 'avatar'] }],
      group: ['user_id', 'user.id'],
      order: [[literal('days_present'), 'DESC']],
      limit: 10,
    });

    res.json({ top_attendees: results });
  } catch (error) {
    next(error);
  }
};

module.exports = { getOverview, getPersonalStats, getTopAttendees };
