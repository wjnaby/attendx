/**
 * Organizations Page
 */

import React, { useState } from 'react';
import { orgAPI } from '../services/api';
import useOrgStore from '../context/OrgStore';
import { PageHeader, Button, Badge, Modal, EmptyState } from '../components/common/UI';
import toast from 'react-hot-toast';
import { BuildingOfficeIcon, PlusIcon, LinkIcon, CheckIcon } from '@heroicons/react/24/outline';

export default function OrganizationsPage() {
  const { organizations, fetchOrgs, createOrg, joinOrg, setActiveOrg, activeOrg } = useOrgStore();
  const [showCreate, setShowCreate] = useState(false);
  const [showJoin, setShowJoin] = useState(false);
  const [joinCode, setJoinCode] = useState('');
  const [form, setForm] = useState({ name: '', description: '', type: 'company', address: '' });
  const [loading, setLoading] = useState(false);

  const handleCreate = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await createOrg(form);
      toast.success('Organization created!');
      setShowCreate(false);
      setForm({ name: '', description: '', type: 'company', address: '' });
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to create');
    } finally { setLoading(false); }
  };

  const handleJoin = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await joinOrg(joinCode.toUpperCase());
      toast.success('Joined organization!');
      setShowJoin(false);
      setJoinCode('');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Invalid code');
    } finally { setLoading(false); }
  };

  const orgTypeIcons = { school: '🏫', university: '🎓', company: '🏢', organization: '🌐', event: '🎉', team: '👥', other: '📌' };

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Organizations"
        subtitle="Manage your organizations and memberships"
        actions={
          <div className="flex gap-2">
            <Button variant="secondary" size="sm" onClick={() => setShowJoin(true)}>
              <LinkIcon className="w-4 h-4" /> Join
            </Button>
            <Button size="sm" onClick={() => setShowCreate(true)}>
              <PlusIcon className="w-4 h-4" /> Create
            </Button>
          </div>
        }
      />

      {organizations.length === 0 ? (
        <EmptyState icon="🏢" title="No organizations yet"
          description="Create a new organization or join one using an invite code."
          action={
            <div className="flex gap-3">
              <Button onClick={() => setShowCreate(true)}><PlusIcon className="w-4 h-4" /> Create</Button>
              <Button variant="secondary" onClick={() => setShowJoin(true)}><LinkIcon className="w-4 h-4" /> Join</Button>
            </div>
          }
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {organizations.map(org => (
            <div key={org.id}
              onClick={() => setActiveOrg(org)}
              className={`bg-white dark:bg-slate-900 rounded-2xl border-2 transition-all cursor-pointer hover:shadow-card-hover ${
                activeOrg?.id === org.id
                  ? 'border-brand-400 shadow-brand'
                  : 'border-slate-100 dark:border-slate-800'
              }`}
            >
              <div className="p-5">
                <div className="flex items-start justify-between mb-3">
                  <div className="w-11 h-11 rounded-xl bg-slate-50 dark:bg-slate-800 flex items-center justify-center text-2xl">
                    {orgTypeIcons[org.type] || '🏢'}
                  </div>
                  <div className="flex items-center gap-2">
                    {activeOrg?.id === org.id && (
                      <span className="flex items-center gap-1 text-xs text-brand-600 font-medium bg-brand-50 dark:bg-brand-950 px-2 py-0.5 rounded-md">
                        <CheckIcon className="w-3 h-3" /> Active
                      </span>
                    )}
                    <Badge status={org.is_active ? 'active' : 'inactive'} />
                  </div>
                </div>
                <h3 className="font-display font-semibold text-slate-900 dark:text-white">{org.name}</h3>
                {org.description && <p className="text-xs text-slate-500 mt-1 line-clamp-2">{org.description}</p>}
                <div className="flex items-center gap-3 mt-3 pt-3 border-t border-slate-50 dark:border-slate-800">
                  <span className="text-xs text-slate-400 capitalize">{org.type}</span>
                  {org.join_code && (
                    <span className="text-xs font-mono text-slate-500 ml-auto">Code: {org.join_code}</span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create Modal */}
      <Modal isOpen={showCreate} onClose={() => setShowCreate(false)} title="Create Organization">
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5 block">Organization Name *</label>
            <input required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })}
              placeholder="TechCorp Inc."
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>
          <div>
            <label className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5 block">Type</label>
            <select value={form.type} onChange={e => setForm({ ...form, type: e.target.value })}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500">
              <option value="company">Company</option>
              <option value="school">School</option>
              <option value="university">University</option>
              <option value="organization">Organization</option>
              <option value="event">Event</option>
              <option value="team">Team</option>
              <option value="other">Other</option>
            </select>
          </div>
          <div>
            <label className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5 block">Description</label>
            <textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })}
              placeholder="Brief description..." rows={3}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500 resize-none"
            />
          </div>
          <div>
            <label className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5 block">Address</label>
            <input value={form.address} onChange={e => setForm({ ...form, address: e.target.value })}
              placeholder="123 Main St, City"
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>
          <div className="flex gap-3 pt-2">
            <Button type="submit" disabled={loading}>{loading ? 'Creating...' : 'Create Organization'}</Button>
            <Button variant="secondary" onClick={() => setShowCreate(false)}>Cancel</Button>
          </div>
        </form>
      </Modal>

      {/* Join Modal */}
      <Modal isOpen={showJoin} onClose={() => setShowJoin(false)} title="Join Organization" size="sm">
        <form onSubmit={handleJoin} className="space-y-4">
          <div>
            <label className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5 block">Join Code</label>
            <input required value={joinCode} onChange={e => setJoinCode(e.target.value.toUpperCase())}
              placeholder="e.g. TECH01" maxLength={10}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-mono tracking-widest focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
            <p className="text-xs text-slate-400 mt-1">Ask your organization admin for the join code.</p>
          </div>
          <div className="flex gap-3">
            <Button type="submit" disabled={loading}>{loading ? 'Joining...' : 'Join'}</Button>
            <Button variant="secondary" onClick={() => setShowJoin(false)}>Cancel</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
