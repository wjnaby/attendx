/**
 * Reports Page - Export PDF, Excel, view summaries
 */

import React, { useState, useEffect } from 'react';
import { reportAPI } from '../services/api';
import useOrgStore from '../context/OrgStore';
import { PageHeader, Button, EmptyState, Spinner } from '../components/common/UI';
import toast from 'react-hot-toast';
import { format } from 'date-fns';
import { DocumentArrowDownIcon, TableCellsIcon } from '@heroicons/react/24/outline';

export default function ReportsPage() {
  const { activeOrg } = useOrgStore();
  const [summary, setSummary] = useState([]);
  const [loading, setLoading] = useState(false);
  const [exporting, setExporting] = useState('');
  const [filters, setFilters] = useState({
    month: format(new Date(), 'yyyy-MM'),
    date_from: '',
    date_to: '',
  });

  useEffect(() => {
    if (activeOrg?.id) loadSummary();
  }, [activeOrg, filters.month]);

  const loadSummary = async () => {
    setLoading(true);
    try {
      const { data } = await reportAPI.summary(activeOrg.id, { month: filters.month });
      setSummary(data.summary || []);
    } catch (e) {} finally { setLoading(false); }
  };

  const downloadFile = (blob, filename) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = filename; a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportPDF = async () => {
    setExporting('pdf');
    try {
      const params = {
        organization_id: activeOrg.id,
        date_from: filters.date_from || `${filters.month}-01`,
        date_to: filters.date_to || format(new Date(), 'yyyy-MM-dd'),
      };
      const { data } = await reportAPI.exportPDF(params);
      downloadFile(data, `attendance-report-${filters.month}.pdf`);
      toast.success('PDF exported!');
    } catch (e) { toast.error('Export failed'); }
    finally { setExporting(''); }
  };

  const handleExportExcel = async () => {
    setExporting('excel');
    try {
      const params = {
        organization_id: activeOrg.id,
        date_from: filters.date_from || `${filters.month}-01`,
        date_to: filters.date_to || format(new Date(), 'yyyy-MM-dd'),
      };
      const { data } = await reportAPI.exportExcel(params);
      downloadFile(data, `attendance-${filters.month}.xlsx`);
      toast.success('Excel exported!');
    } catch (e) { toast.error('Export failed'); }
    finally { setExporting(''); }
  };

  if (!activeOrg) {
    return (
      <div className="animate-fade-in">
        <PageHeader title="Reports" subtitle="Export attendance data" />
        <EmptyState icon="📊" title="Select an organization" description="Choose an organization to generate reports." />
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader title="Reports" subtitle={`${activeOrg.name} · Attendance reports & exports`} />

      {/* Export Card */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 p-6">
        <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-200 mb-4">Export Attendance Data</h3>
        <div className="flex flex-wrap gap-3 mb-4">
          <div>
            <label className="text-xs font-medium text-slate-500 mb-1 block">Month</label>
            <input type="month" value={filters.month} onChange={e => setFilters({ ...filters, month: e.target.value })}
              className="px-3 py-1.5 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>
          <div>
            <label className="text-xs font-medium text-slate-500 mb-1 block">Custom From</label>
            <input type="date" value={filters.date_from} onChange={e => setFilters({ ...filters, date_from: e.target.value })}
              className="px-3 py-1.5 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>
          <div>
            <label className="text-xs font-medium text-slate-500 mb-1 block">Custom To</label>
            <input type="date" value={filters.date_to} onChange={e => setFilters({ ...filters, date_to: e.target.value })}
              className="px-3 py-1.5 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>
        </div>
        <div className="flex gap-3">
          <Button onClick={handleExportPDF} disabled={!!exporting}>
            <DocumentArrowDownIcon className="w-4 h-4" />
            {exporting === 'pdf' ? 'Exporting...' : 'Export PDF'}
          </Button>
          <Button variant="secondary" onClick={handleExportExcel} disabled={!!exporting}>
            <TableCellsIcon className="w-4 h-4" />
            {exporting === 'excel' ? 'Exporting...' : 'Export Excel'}
          </Button>
        </div>
      </div>

      {/* Summary Table */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 p-6">
        <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-200 mb-4">
          Monthly Summary — {format(new Date(filters.month + '-01'), 'MMMM yyyy')}
        </h3>
        {loading ? (
          <div className="flex justify-center py-8"><Spinner /></div>
        ) : summary.length === 0 ? (
          <EmptyState icon="📋" title="No data" description="No attendance records for this period." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-800">
                  {['Member', 'Email', 'Present', 'Late', 'Absent', 'Total', 'Rate'].map(h => (
                    <th key={h} className="text-left pb-3 text-xs font-semibold text-slate-500 uppercase tracking-wider pr-4">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 dark:divide-slate-800">
                {summary.map(row => {
                  const rate = row.total > 0 ? Math.round(((row.present + row.late) / row.total) * 100) : 0;
                  return (
                    <tr key={row.user?.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                      <td className="py-3 pr-4">
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 rounded-full bg-brand-100 dark:bg-brand-900 flex items-center justify-center text-brand-600 text-xs font-bold">
                            {row.user?.name?.[0]?.toUpperCase()}
                          </div>
                          <span className="font-medium text-slate-900 dark:text-white">{row.user?.name}</span>
                        </div>
                      </td>
                      <td className="py-3 pr-4 text-slate-500 text-xs">{row.user?.email}</td>
                      <td className="py-3 pr-4 text-emerald-600 font-semibold">{row.present}</td>
                      <td className="py-3 pr-4 text-amber-600 font-semibold">{row.late}</td>
                      <td className="py-3 pr-4 text-red-600 font-semibold">{row.absent}</td>
                      <td className="py-3 pr-4 text-slate-700 dark:text-slate-300">{row.total}</td>
                      <td className="py-3">
                        <div className="flex items-center gap-2">
                          <div className="flex-1 h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full w-16">
                            <div className="h-full bg-brand-500 rounded-full" style={{ width: `${rate}%` }} />
                          </div>
                          <span className="text-xs font-medium text-slate-700 dark:text-slate-300">{rate}%</span>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
