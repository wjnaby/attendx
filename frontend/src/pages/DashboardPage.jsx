/**
 * Dashboard Page
 */

import React, { useEffect, useState } from 'react';
import {
  UsersIcon, ClipboardDocumentCheckIcon,
  ClockIcon, ExclamationCircleIcon, ArrowTrendingUpIcon
} from '@heroicons/react/24/outline';
import {
  Chart as ChartJS, CategoryScale, LinearScale, BarElement,
  Title, Tooltip, Legend, ArcElement, PointElement, LineElement
} from 'chart.js';
import { Bar, Doughnut, Line } from 'react-chartjs-2';
import { dashboardAPI, attendanceAPI } from '../services/api';
import useOrgStore from '../context/OrgStore';
import useAuthStore from '../context/AuthStore';
import { StatCard, Badge, PageHeader, Spinner, EmptyState } from '../components/common/UI';
import { format } from 'date-fns';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement, PointElement, LineElement);

const chartDefaults = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: { legend: { display: false } },
};

export default function DashboardPage() {
  const { activeOrg } = useOrgStore();
  const { user } = useAuthStore();
  const [overview, setOverview] = useState(null);
  const [personal, setPersonal] = useState(null);
  const [todayRecords, setTodayRecords] = useState([]);
  const [topAttendees, setTopAttendees] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!activeOrg?.id) { setLoading(false); return; }
    loadData();
  }, [activeOrg]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [overviewRes, personalRes, todayRes, topRes] = await Promise.all([
        dashboardAPI.overview(activeOrg.id),
        dashboardAPI.personal({ organization_id: activeOrg.id }),
        attendanceAPI.getToday(activeOrg.id),
        dashboardAPI.topAttendees(activeOrg.id),
      ]);
      setOverview(overviewRes.data);
      setPersonal(personalRes.data);
      setTodayRecords(todayRes.data.records || []);
      setTopAttendees(topRes.data.top_attendees || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  if (!activeOrg) {
    return (
      <div className="animate-fade-in">
        <PageHeader title={`Good morning, ${user?.name?.split(' ')[0]} 👋`} subtitle="Select an organization to view your dashboard" />
        <EmptyState
          icon="🏢"
          title="No organization selected"
          description="Join or create an organization to start tracking attendance."
          action={
            <a href="/organizations" className="inline-flex items-center gap-2 px-4 py-2 bg-brand-500 text-white text-sm font-medium rounded-xl hover:bg-brand-600 transition">
              Manage Organizations →
            </a>
          }
        />
      </div>
    );
  }

  const trend = overview?.daily_trend || [];
  const labels = trend.map(d => format(new Date(d.date + 'T00:00:00'), 'MMM d'));

  const barData = {
    labels,
    datasets: [
      {
        label: 'Present', data: trend.map(d => d.present),
        backgroundColor: '#0ea5e9', borderRadius: 6, borderSkipped: false,
      },
      {
        label: 'Late', data: trend.map(d => d.late),
        backgroundColor: '#f59e0b', borderRadius: 6, borderSkipped: false,
      },
    ],
  };

  const doughnutData = {
    labels: ['Present', 'Late', 'Absent'],
    datasets: [{
      data: [
        overview?.today?.present || 0,
        overview?.today?.late || 0,
        overview?.today?.absent || 0,
      ],
      backgroundColor: ['#0ea5e9', '#f59e0b', '#ef4444'],
      borderWidth: 0,
      hoverOffset: 4,
    }],
  };

  const today = overview?.today || {};

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title={`Good morning, ${user?.name?.split(' ')[0]} 👋`}
        subtitle={`${activeOrg.name} · ${format(new Date(), 'EEEE, MMMM d, yyyy')}`}
      />

      {loading ? (
        <div className="flex items-center justify-center py-20"><Spinner size="lg" /></div>
      ) : (
        <>
          {/* Stats Row */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard label="Total Members" value={today.total || 0} icon={UsersIcon} color="blue" />
            <StatCard label="Present Today" value={today.present || 0} icon={ClipboardDocumentCheckIcon} color="green" />
            <StatCard label="Late Today" value={today.late || 0} icon={ClockIcon} color="amber" />
            <StatCard label="Absent Today" value={today.absent || 0} icon={ExclamationCircleIcon} color="red" />
          </div>

          {/* Attendance Rate Banner */}
          <div className="bg-gradient-to-r from-brand-500 to-brand-600 rounded-2xl p-5 text-white flex items-center justify-between">
            <div>
              <p className="text-brand-100 text-sm font-medium">Today's Attendance Rate</p>
              <p className="text-4xl font-display font-bold mt-1">{today.attendance_rate || 0}%</p>
            </div>
            <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center">
              <ArrowTrendingUpIcon className="w-8 h-8 text-white" />
            </div>
          </div>

          {/* Charts Row */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {/* Bar Chart */}
            <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 p-5">
              <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-200 mb-4">Monthly Trend</h3>
              <div className="h-52">
                <Bar data={barData} options={{
                  ...chartDefaults,
                  plugins: { ...chartDefaults.plugins, legend: { display: true, position: 'top' } },
                  scales: {
                    x: { grid: { display: false }, ticks: { font: { size: 11 } } },
                    y: { grid: { color: '#f1f5f9' }, ticks: { font: { size: 11 } } },
                  },
                }} />
              </div>
            </div>

            {/* Doughnut */}
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 p-5">
              <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-200 mb-4">Today's Breakdown</h3>
              <div className="h-40 flex items-center justify-center">
                <Doughnut data={doughnutData} options={{
                  ...chartDefaults,
                  cutout: '70%',
                  plugins: { legend: { display: true, position: 'bottom', labels: { font: { size: 11 }, padding: 12 } } },
                }} />
              </div>
            </div>
          </div>

          {/* Bottom Row */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Recent Check-ins */}
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 p-5">
              <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-200 mb-4">Recent Check-ins</h3>
              <div className="space-y-3">
                {todayRecords.slice(0, 6).map(record => (
                  <div key={record.id} className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-brand-100 dark:bg-brand-900 flex items-center justify-center text-brand-600 dark:text-brand-400 text-xs font-bold flex-shrink-0">
                      {record.user?.name?.[0]?.toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-slate-900 dark:text-white truncate">{record.user?.name}</p>
                      <p className="text-xs text-slate-500">
                        {record.check_in ? format(new Date(record.check_in), 'h:mm a') : 'No check-in'}
                      </p>
                    </div>
                    <Badge status={record.status} />
                  </div>
                ))}
                {todayRecords.length === 0 && (
                  <p className="text-sm text-slate-400 text-center py-6">No check-ins yet today</p>
                )}
              </div>
            </div>

            {/* Top Attendees */}
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 p-5">
              <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-200 mb-4">Top Attendees This Month</h3>
              <div className="space-y-3">
                {topAttendees.slice(0, 6).map((item, index) => (
                  <div key={item.user_id} className="flex items-center gap-3">
                    <span className="text-xs font-bold text-slate-400 w-4">{index + 1}</span>
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-brand-400 to-brand-600 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                      {item.user?.name?.[0]?.toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-slate-900 dark:text-white truncate">{item.user?.name}</p>
                    </div>
                    <span className="text-xs font-semibold text-brand-600 dark:text-brand-400 bg-brand-50 dark:bg-brand-950 px-2 py-0.5 rounded-md">
                      {item.dataValues?.days_present || 0}d
                    </span>
                  </div>
                ))}
                {topAttendees.length === 0 && (
                  <p className="text-sm text-slate-400 text-center py-6">No data yet</p>
                )}
              </div>
            </div>
          </div>

          {/* Personal Stats */}
          {personal && (
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 p-5">
              <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-200 mb-4">My Stats This Month</h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {[
                  { label: 'Days Present', value: personal.stats.present, color: 'text-emerald-600' },
                  { label: 'Days Late', value: personal.stats.late, color: 'text-amber-600' },
                  { label: 'Days Absent', value: personal.stats.absent, color: 'text-red-600' },
                  { label: 'Avg Duration', value: `${personal.stats.avg_duration}m`, color: 'text-brand-600' },
                ].map(s => (
                  <div key={s.label} className="text-center p-3 bg-slate-50 dark:bg-slate-800 rounded-xl">
                    <p className={`text-2xl font-display font-bold ${s.color}`}>{s.value}</p>
                    <p className="text-xs text-slate-500 mt-1">{s.label}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
