/**
 * QR Code Page - Generate and manage QR sessions
 */

import React, { useState, useEffect } from 'react';
import { qrAPI, deptAPI } from '../services/api';
import useOrgStore from '../context/OrgStore';
import { PageHeader, Button, Badge, EmptyState, Modal } from '../components/common/UI';
import toast from 'react-hot-toast';
import { format } from 'date-fns';
import { QrCodeIcon, PlusIcon, TrashIcon, ClockIcon } from '@heroicons/react/24/outline';

export default function QRPage() {
  const { activeOrg } = useOrgStore();
  const [sessions, setSessions] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showCreate, setShowCreate] = useState(false);
  const [activeQR, setActiveQR] = useState(null);
  const [form, setForm] = useState({
    title: '', expires_minutes: 15, department_id: '', max_uses: ''
  });
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    if (activeOrg?.id) {
      loadSessions();
      loadDepartments();
    }
  }, [activeOrg]);

  const loadSessions = async () => {
    setLoading(true);
    try {
      const { data } = await qrAPI.getSessions(activeOrg.id);
      setSessions(data.sessions || []);
    } catch (e) {} finally { setLoading(false); }
  };

  const loadDepartments = async () => {
    try {
      const { data } = await deptAPI.getByOrg(activeOrg.id);
      setDepartments(data.departments || []);
    } catch (e) {}
  };

  const handleGenerate = async (e) => {
    e.preventDefault();
    setGenerating(true);
    try {
      const payload = {
        organization_id: activeOrg.id,
        title: form.title || `QR - ${format(new Date(), 'MMM d h:mm a')}`,
        expires_minutes: parseInt(form.expires_minutes),
        department_id: form.department_id || undefined,
        max_uses: form.max_uses ? parseInt(form.max_uses) : undefined,
      };
      const { data } = await qrAPI.generate(payload);
      setActiveQR(data.session);
      setShowCreate(false);
      toast.success('QR Code generated!');
      loadSessions();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to generate QR');
    } finally { setGenerating(false); }
  };

  const handleDeactivate = async (id) => {
    if (!window.confirm('Deactivate this QR session?')) return;
    try {
      await qrAPI.deactivate(id);
      toast.success('QR session deactivated');
      loadSessions();
      if (activeQR?.id === id) setActiveQR(null);
    } catch (e) { toast.error('Failed to deactivate'); }
  };

  const isExpired = (session) => new Date() > new Date(session.expires_at);

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="QR Attendance"
        subtitle="Generate QR codes for quick attendance tracking"
        actions={
          activeOrg && (
            <Button onClick={() => setShowCreate(true)}>
              <PlusIcon className="w-4 h-4" /> Generate QR
            </Button>
          )
        }
      />

      {!activeOrg ? (
        <EmptyState icon="📱" title="Select an organization" description="Choose an organization to manage QR codes." />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Active QR Display */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 p-6">
            <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-200 mb-4 flex items-center gap-2">
              <QrCodeIcon className="w-4 h-4" /> Active QR Code
            </h3>
            {activeQR && !isExpired(activeQR) ? (
              <div className="flex flex-col items-center gap-4">
                <div className="p-4 bg-white rounded-2xl shadow-card border border-slate-100">
                  <img src={activeQR.qr_code} alt="QR Code" className="w-56 h-56" />
                </div>
                <div className="text-center">
                  <p className="font-semibold text-slate-900 dark:text-white">{activeQR.title}</p>
                  <div className="flex items-center justify-center gap-2 mt-1 text-sm text-slate-500">
                    <ClockIcon className="w-4 h-4" />
                    Expires: {format(new Date(activeQR.expires_at), 'h:mm a')}
                  </div>
                  {activeQR.max_uses && (
                    <p className="text-xs text-slate-400 mt-1">
                      {activeQR.use_count}/{activeQR.max_uses} uses
                    </p>
                  )}
                </div>
                <div className="flex gap-2 w-full">
                  <Button variant="secondary" className="flex-1" onClick={() => {
                    const link = document.createElement('a');
                    link.href = activeQR.qr_code;
                    link.download = `qr-${activeQR.id}.png`;
                    link.click();
                  }}>Download</Button>
                  <Button variant="secondary" className="flex-1" onClick={() => {
                    const w = window.open();
                    w.document.write(`<img src="${activeQR.qr_code}" style="width:100%;max-width:500px"/>`);
                    w.print();
                  }}>Print</Button>
                </div>
              </div>
            ) : (
              <EmptyState
                icon="🔲"
                title="No active QR code"
                description="Generate a QR code for members to scan and mark attendance."
                action={
                  <Button onClick={() => setShowCreate(true)}>
                    <PlusIcon className="w-4 h-4" /> Generate QR Code
                  </Button>
                }
              />
            )}
          </div>

          {/* Sessions List */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 p-6">
            <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-200 mb-4">QR Sessions</h3>
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {loading ? (
                <p className="text-sm text-slate-400 text-center py-6">Loading...</p>
              ) : sessions.length === 0 ? (
                <p className="text-sm text-slate-400 text-center py-6">No QR sessions yet</p>
              ) : sessions.map(session => (
                <div
                  key={session.id}
                  onClick={() => !isExpired(session) && session.is_active && setActiveQR(session)}
                  className={`flex items-center justify-between p-3 rounded-xl border transition-all cursor-pointer ${
                    activeQR?.id === session.id
                      ? 'border-brand-300 bg-brand-50 dark:bg-brand-950 dark:border-brand-700'
                      : 'border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                >
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-900 dark:text-white truncate">{session.title}</p>
                    <p className="text-xs text-slate-500">
                      {format(new Date(session.created_at), 'MMM d, h:mm a')} · {session.use_count} scans
                    </p>
                  </div>
                  <div className="flex items-center gap-2 ml-3">
                    {isExpired(session) || !session.is_active
                      ? <Badge status="inactive" />
                      : <Badge status="active" />
                    }
                    <button onClick={(e) => { e.stopPropagation(); handleDeactivate(session.id); }}
                      className="p-1 text-slate-400 hover:text-red-500 rounded transition-colors">
                      <TrashIcon className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Generate Modal */}
      <Modal isOpen={showCreate} onClose={() => setShowCreate(false)} title="Generate QR Code">
        <form onSubmit={handleGenerate} className="space-y-4">
          <div>
            <label className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5 block">Title (optional)</label>
            <input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })}
              placeholder="e.g. Morning Class - Monday"
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>
          {departments.length > 0 && (
            <div>
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5 block">Department (optional)</label>
              <select value={form.department_id} onChange={e => setForm({ ...form, department_id: e.target.value })}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500">
                <option value="">All departments</option>
                {departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
              </select>
            </div>
          )}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5 block">Expires In (minutes)</label>
              <select value={form.expires_minutes} onChange={e => setForm({ ...form, expires_minutes: e.target.value })}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500">
                <option value="5">5 minutes</option>
                <option value="15">15 minutes</option>
                <option value="30">30 minutes</option>
                <option value="60">1 hour</option>
                <option value="120">2 hours</option>
                <option value="480">8 hours</option>
              </select>
            </div>
            <div>
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5 block">Max Uses (optional)</label>
              <input type="number" value={form.max_uses} onChange={e => setForm({ ...form, max_uses: e.target.value })}
                placeholder="Unlimited" min="1"
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>
          </div>
          <div className="flex gap-3 pt-2">
            <Button type="submit" disabled={generating}>
              {generating ? 'Generating...' : 'Generate QR Code'}
            </Button>
            <Button variant="secondary" onClick={() => setShowCreate(false)}>Cancel</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
