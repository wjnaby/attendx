/**
 * Members Page
 */

import React, { useState, useEffect } from 'react';
import { orgAPI } from '../services/api';
import useOrgStore from '../context/OrgStore';
import { PageHeader, Badge, Table, Button, EmptyState } from '../components/common/UI';
import toast from 'react-hot-toast';
import { UserMinusIcon, MagnifyingGlassIcon } from '@heroicons/react/24/outline';
import useAuthStore from '../context/AuthStore';

export default function MembersPage() {
  const { activeOrg } = useOrgStore();
  const { user } = useAuthStore();
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [total, setTotal] = useState(0);

  useEffect(() => {
    if (activeOrg?.id) loadMembers();
  }, [activeOrg, search]);

  const loadMembers = async () => {
    setLoading(true);
    try {
      const { data } = await orgAPI.getMembers(activeOrg.id, { search, limit: 50 });
      setMembers(data.members || []);
      setTotal(data.total || 0);
    } catch (e) {} finally { setLoading(false); }
  };

  const handleRemove = async (userId) => {
    if (!window.confirm('Remove this member?')) return;
    try {
      await orgAPI.removeMember(activeOrg.id, userId);
      toast.success('Member removed');
      loadMembers();
    } catch (e) { toast.error('Failed to remove'); }
  };

  const columns = [
    { key: 'user', label: 'Member', render: r => (
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-brand-400 to-brand-600 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
          {r.user?.name?.[0]?.toUpperCase()}
        </div>
        <div>
          <p className="font-medium text-slate-900 dark:text-white text-sm">{r.user?.name}</p>
          <p className="text-xs text-slate-400">{r.user?.email}</p>
        </div>
      </div>
    )},
    { key: 'department', label: 'Department', render: r => r.department?.name || <span className="text-slate-400">—</span> },
    { key: 'role', label: 'Org Role', render: r => <Badge status={r.role} /> },
    { key: 'joined_at', label: 'Joined', render: r => new Date(r.joined_at).toLocaleDateString() },
    { key: 'is_active', label: 'Status', render: r => <Badge status={r.is_active ? 'active' : 'inactive'} /> },
    {
      key: 'actions', label: '',
      render: r => (user?.role === 'org_admin' || user?.role === 'super_admin') ? (
        <button onClick={() => handleRemove(r.user_id)}
          className="p-1.5 text-slate-400 hover:text-red-500 rounded-lg hover:bg-red-50 transition-colors">
          <UserMinusIcon className="w-4 h-4" />
        </button>
      ) : null,
    },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader title="Members" subtitle={activeOrg ? `${activeOrg.name} · ${total} members` : 'Select an organization'} />

      {!activeOrg ? (
        <EmptyState icon="👥" title="Select an organization" description="Choose an organization to view its members." />
      ) : (
        <>
          <div className="flex items-center gap-3">
            <div className="relative flex-1 max-w-sm">
              <MagnifyingGlassIcon className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input value={search} onChange={e => setSearch(e.target.value)}
                placeholder="Search members..."
                className="w-full pl-9 pr-4 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>
          </div>
          <Table columns={columns} data={members} loading={loading}
            emptyState={<EmptyState icon="👤" title="No members found" description="No members match your search." />}
          />
        </>
      )}
    </div>
  );
}
