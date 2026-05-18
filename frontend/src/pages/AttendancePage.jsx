/**
 * Attendance Page - View, check-in, check-out, manual marking
 */

import React, { useState, useEffect } from 'react';
import { attendanceAPI } from '../services/api';
import useOrgStore from '../context/OrgStore';
import useAuthStore from '../context/AuthStore';
import { PageHeader, Badge, Table, Button, Modal, EmptyState } from '../components/common/UI';
import toast from 'react-hot-toast';
import { format } from 'date-fns';
import {
  CheckCircleIcon, ArrowRightOnRectangleIcon,
  PlusIcon, MapPinIcon
} from '@heroicons/react/24/outline';

export default function AttendancePage() {
  const { activeOrg } = useOrgStore();
  const { user } = useAuthStore();
  const [records, setRecords] = useState([]);
  const [todayStatus, setTodayStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showManual, setShowManual] = useState(false);
  const [gpsLoading, setGpsLoading] = useState(false);
  const [filters, setFilters] = useState({
    date_from: format(new Date(new Date().setDate(1)), 'yyyy-MM-dd'),
    date_to: format(new Date(), 'yyyy-MM-dd'),
    status: '',
  });
  const [manualForm, setManualForm] = useState({ user_id: '', date: format(new Date(), 'yyyy-MM-dd'), status: 'present', check_in: '', check_out: '' });

  useEffect(() => {
    if (activeOrg?.id) loadData();
  }, [activeOrg, filters]);

  const loadData = async () => {
    setLoading(true);
    try {
      const params = { organization_id: activeOrg.id, ...filters };
      if (!filters.status) delete params.status;
      const [listRes, todayRes] = await Promise.all([
        attendanceAPI.list(params),
        attendanceAPI.getToday(activeOrg.id),
      ]);
      setRecords(listRes.data.records || []);
      const myToday = todayRes.data.records?.find(r => r.user_id === user?.id);
      setTodayStatus(myToday || null);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const getGPS = () => new Promise((resolve, reject) => {
    if (!navigator.geolocation) return resolve(null);
    setGpsLoading(true);
    navigator.geolocation.getCurrentPosition(
      pos => { setGpsLoading(false); resolve({ latitude: pos.coords.latitude, longitude: pos.coords.longitude }); },
      () => { setGpsLoading(false); resolve(null); },
      { timeout: 8000 }
    );
  });

  const handleCheckIn = async () => {
    try {
      const gps = await getGPS();
      await attendanceAPI.checkIn({ organization_id: activeOrg.id, method: 'manual', ...gps });
      toast.success('Checked in successfully!');
      loadData();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Check-in failed');
    }
  };

  const handleCheckOut = async () => {
    try {
      const gps = await getGPS();
      await attendanceAPI.checkOut({ organization_id: activeOrg.id, ...gps });
      toast.success('Checked out successfully!');
      loadData();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Check-out failed');
    }
  };

  const handleManualSubmit = async (e) => {
    e.preventDefault();
    try {
      await attendanceAPI.markManual({ organization_id: activeOrg.id, ...manualForm });
      toast.success('Attendance marked');
      setShowManual(false);
      loadData();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to mark attendance');
    }
  };

  const columns = [
    { key: 'user', label: 'Member', render: r => (
      <div className="flex items-center gap-2">
        <div className="w-7 h-7 rounded-full bg-brand-100 dark:bg-brand-900 flex items-center justify-center text-brand-600 text-xs font-bold">
          {r.user?.name?.[0]?.toUpperCase()}
        </div>
        <div>
          <p className="font-medium text-slate-900 dark:text-white text-xs">{r.user?.name}</p>
          <p className="text-slate-400 text-xs">{r.user?.email}</p>
        </div>
      </div>
    )},
    { key: 'date', label: 'Date', render: r => <span className="font-mono text-xs">{r.date}</span> },
    { key: 'check_in', label: 'Check In', render: r => r.check_in ? (
      <span className="text-xs">{format(new Date(r.check_in), 'h:mm a')}</span>
    ) : <span className="text-slate-400 text-xs">—</span> },
    { key: 'check_out', label: 'Check Out', render: r => r.check_out ? (
      <span className="text-xs">{format(new Date(r.check_out), 'h:mm a')}</span>
    ) : <span className="text-slate-400 text-xs">—</span> },
    { key: 'duration', label: 'Duration', render: r => r.duration_minutes ? (
      <span className="text-xs">{Math.floor(r.duration_minutes / 60)}h {r.duration_minutes % 60}m</span>
    ) : <span className="text-slate-400 text-xs">—</span> },
    { key: 'status', label: 'Status', render: r => <Badge status={r.status} /> },
    { key: 'method', label: 'Method', render: r => <Badge status={r.method} /> },
    { key: 'gps', label: 'GPS', render: r => r.gps_verified ? (
      <span className="text-emerald-500 text-xs flex items-center gap-1"><MapPinIcon className="w-3 h-3" />Verified</span>
    ) : <span className="text-slate-400 text-xs">—</span> },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Attendance"
        subtitle={activeOrg ? `${activeOrg.name}` : 'Select an organization'}
        actions={
          <div className="flex gap-2">
            {(user?.role === 'org_admin' || user?.role === 'super_admin') && (
              <Button variant="secondary" size="sm" onClick={() => setShowManual(true)}>
                <PlusIcon className="w-4 h-4" /> Manual Mark
              </Button>
            )}
          </div>
        }
      />

      {activeOrg && (
        <>
          {/* Check-in Card */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 p-5">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Today's Status</p>
                {todayStatus ? (
                  <div className="flex items-center gap-3 mt-1">
                    <Badge status={todayStatus.status} />
                    <span className="text-sm text-slate-600 dark:text-slate-400">
                      In: {todayStatus.check_in ? format(new Date(todayStatus.check_in), 'h:mm a') : '—'}
                      {' '} · Out: {todayStatus.check_out ? format(new Date(todayStatus.check_out), 'h:mm a') : '—'}
                    </span>
                  </div>
                ) : (
                  <p className="text-slate-900 dark:text-white font-semibold mt-1">Not checked in</p>
                )}
              </div>
              <div className="flex gap-2">
                {(!todayStatus || !todayStatus.check_in) && (
                  <Button onClick={handleCheckIn} disabled={gpsLoading}>
                    <CheckCircleIcon className="w-4 h-4" />
                    {gpsLoading ? 'Getting GPS...' : 'Check In'}
                  </Button>
                )}
                {todayStatus?.check_in && !todayStatus?.check_out && (
                  <Button variant="secondary" onClick={handleCheckOut} disabled={gpsLoading}>
                    <ArrowRightOnRectangleIcon className="w-4 h-4" />
                    {gpsLoading ? 'Getting GPS...' : 'Check Out'}
                  </Button>
                )}
              </div>
            </div>
          </div>

          {/* Filters */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 p-4">
            <div className="flex flex-wrap gap-3">
              <div>
                <label className="text-xs font-medium text-slate-500 mb-1 block">From</label>
                <input type="date" value={filters.date_from}
                  onChange={e => setFilters({ ...filters, date_from: e.target.value })}
                  className="px-3 py-1.5 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-slate-500 mb-1 block">To</label>
                <input type="date" value={filters.date_to}
                  onChange={e => setFilters({ ...filters, date_to: e.target.value })}
                  className="px-3 py-1.5 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-slate-500 mb-1 block">Status</label>
                <select value={filters.status} onChange={e => setFilters({ ...filters, status: e.target.value })}
                  className="px-3 py-1.5 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-500">
                  <option value="">All</option>
                  <option value="present">Present</option>
                  <option value="late">Late</option>
                  <option value="absent">Absent</option>
                </select>
              </div>
            </div>
          </div>

          {/* Table */}
          <Table columns={columns} data={records} loading={loading}
            emptyState={<EmptyState icon="📋" title="No attendance records" description="No records match your current filters." />}
          />
        </>
      )}

      {!activeOrg && <EmptyState icon="🏢" title="Select an organization" description="Choose an organization from the sidebar to view attendance." />}

      {/* Manual Mark Modal */}
      <Modal isOpen={showManual} onClose={() => setShowManual(false)} title="Mark Attendance Manually">
        <form onSubmit={handleManualSubmit} className="space-y-4">
          <div>
            <label className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5 block">User ID</label>
            <input value={manualForm.user_id} onChange={e => setManualForm({ ...manualForm, user_id: e.target.value })}
              placeholder="Enter user UUID" required
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>
          <div>
            <label className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5 block">Date</label>
            <input type="date" value={manualForm.date} onChange={e => setManualForm({ ...manualForm, date: e.target.value })}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>
          <div>
            <label className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5 block">Status</label>
            <select value={manualForm.status} onChange={e => setManualForm({ ...manualForm, status: e.target.value })}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500">
              <option value="present">Present</option>
              <option value="late">Late</option>
              <option value="absent">Absent</option>
              <option value="leave">Leave</option>
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5 block">Check In Time</label>
              <input type="datetime-local" value={manualForm.check_in} onChange={e => setManualForm({ ...manualForm, check_in: e.target.value })}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5 block">Check Out Time</label>
              <input type="datetime-local" value={manualForm.check_out} onChange={e => setManualForm({ ...manualForm, check_out: e.target.value })}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>
          </div>
          <div className="flex gap-3 pt-2">
            <Button type="submit">Mark Attendance</Button>
            <Button variant="secondary" onClick={() => setShowManual(false)}>Cancel</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
