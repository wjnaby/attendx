/**
 * Admin Page (Super Admin only)
 */

import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { PageHeader, Badge, StatCard, Table, Button } from '../components/common/UI';
import { UsersIcon, BuildingOfficeIcon, ClipboardDocumentCheckIcon, UserGroupIcon } from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';

export default function AdminPage() {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [orgs, setOrgs] = useState([]);
  const [tab, setTab] = useState('overview');
  const [loading, setLoading] = useState(true);

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [statsRes, usersRes, orgsRes] = await Promise.all([
        api.get('/admin/stats'),
        api.get('/admin/users'),
        api.get('/admin/organizations'),
      ]);
      setStats(statsRes.data.stats);
      setUsers(usersRes.data.users || []);
      setOrgs(orgsRes.data.organizations || []);
    } catch (e) {} finally { setLoading(false); }
  };

  const toggleUser = async (id) => {
    try {
      const { data } = await api.put(`/admin/users/${id}/toggle-active`);
      setUsers(prev => prev.map(u => u.id === id ? data.user : u));
      toast.success(data.message);
    } catch { toast.error('Failed'); }
  };

  const userColumns = [
    { key: 'name', label: 'User', render: r => (
      <div className="flex items-center gap-2">
        <div className="w-7 h-7 rounded-full bg-brand-100 flex items-center justify-center text-brand-600 text-xs font-bold">
          {r.name?.[0]?.toUpperCase()}
        </div>
        <div>
          <p className="text-sm font-medium text-slate-900 dark:text-white">{r.name}</p>
          <p className="text-xs text-slate-400">{r.email}</p>
        </div>
      </div>
    )},
    { key: 'role', label: 'Role', render: r => <Badge status={r.role} /> },
    { key: 'is_active', label: 'Status', render: r => <Badge status={r.is_active ? 'active' : 'inactive'} /> },
    { key: 'last_login', label: 'Last Login', render: r => r.last_login ? new Date(r.last_login).toLocaleDateString() : '—' },
    { key: 'actions', label: '', render: r => (
      <Button variant="ghost" size="sm" onClick={() => toggleUser(r.id)}>
        {r.is_active ? 'Deactivate' : 'Activate'}
      </Button>
    )},
  ];

  const orgColumns = [
    { key: 'name', label: 'Organization', render: r => (
      <div>
        <p className="text-sm font-medium text-slate-900 dark:text-white">{r.name}</p>
        <p className="text-xs text-slate-400 capitalize">{r.type}</p>
      </div>
    )},
    { key: 'join_code', label: 'Join Code', render: r => <span className="font-mono text-xs">{r.join_code}</span> },
    { key: 'is_active', label: 'Status', render: r => <Badge status={r.is_active ? 'active' : 'inactive'} /> },
    { key: 'created_at', label: 'Created', render: r => new Date(r.created_at).toLocaleDateString() },
  ];

  const tabs = [
    { id: 'overview', label: 'Overview' },
    { id: 'users', label: `Users (${users.length})` },
    { id: 'organizations', label: `Organizations (${orgs.length})` },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader title="Admin Console" subtitle="Platform-wide management" />

      {/* Tabs */}
      <div className="flex gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl w-fit">
        {tabs.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)}
            className={`px-4 py-1.5 text-sm font-medium rounded-lg transition-all ${
              tab === t.id ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-card' : 'text-slate-500 hover:text-slate-700'
            }`}>
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'overview' && stats && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard label="Total Users" value={stats.total_users} icon={UsersIcon} color="blue" />
          <StatCard label="Organizations" value={stats.total_organizations} icon={BuildingOfficeIcon} color="purple" />
          <StatCard label="Active Members" value={stats.active_members} icon={UserGroupIcon} color="green" />
          <StatCard label="Today's Attendance" value={stats.today_attendance} icon={ClipboardDocumentCheckIcon} color="amber" />
        </div>
      )}

      {tab === 'users' && <Table columns={userColumns} data={users} loading={loading} />}
      {tab === 'organizations' && <Table columns={orgColumns} data={orgs} loading={loading} />}
    </div>
  );
}
