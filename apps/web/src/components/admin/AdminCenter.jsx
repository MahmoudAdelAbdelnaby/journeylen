import React, { useState, useEffect } from 'react';
import { Card, Badge } from '../ui/UI';
import { Shield, ShieldAlert, Terminal } from 'lucide-react';
import { api } from '../../lib/api';

const AdminCenter = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const res = await api('/audit');
      if (res.success) {
        setLogs(res.data || []);
      }
    } catch (err) {
      console.error('Failed to load global audit logs:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  return (
    <div className="space-y-6 animate-in fade-in">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg bg-orange-500/20 text-orange-500 flex items-center justify-center">
          <Shield className="w-6 h-6" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-[var(--text-primary)]">Platform Admin Center</h1>
          <p className="text-sm text-[var(--text-secondary)] mt-1">Superuser access and global audit logging.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card glass className="p-6 border border-orange-500/20 bg-orange-500/5">
          <ShieldAlert className="w-8 h-8 text-orange-500 mb-4" />
          <h3 className="text-lg font-semibold text-[var(--text-primary)]">System Alerts</h3>
          <p className="text-2xl font-bold mt-2 text-orange-500">0 Active</p>
        </Card>
        <Card glass className="p-6 border border-[var(--border-color)]">
          <Terminal className="w-8 h-8 text-[var(--primary)] mb-4" />
          <h3 className="text-lg font-semibold text-[var(--text-primary)]">Connection Status</h3>
          <p className="text-2xl font-bold mt-2 text-emerald-500">Online</p>
        </Card>
      </div>

      <Card glass className="border border-[var(--border-color)] overflow-hidden">
        <div className="p-4 border-b border-[var(--border-color)] bg-[var(--bg-card)]/50 flex justify-between items-center">
          <h3 className="font-semibold text-[var(--text-primary)]">Global Audit Log</h3>
          <button className="text-xs text-[var(--primary)] font-medium" onClick={fetchLogs}>Reload Logs</button>
        </div>
        <div className="overflow-x-auto">
          {loading ? (
            <div className="p-12 text-center text-[var(--text-secondary)]">Loading logs...</div>
          ) : logs.length === 0 ? (
            <div className="p-12 text-center text-[var(--text-secondary)]">No logs recorded yet.</div>
          ) : (
            <table className="w-full text-left text-sm whitespace-nowrap">
              <thead className="bg-[var(--bg-base)] text-[var(--text-secondary)] uppercase text-xs font-semibold border-b border-[var(--border-color)]">
                <tr>
                  <th className="px-6 py-4">Timestamp</th>
                  <th className="px-6 py-4">Category</th>
                  <th className="px-6 py-4">Event Type</th>
                  <th className="px-6 py-4">Entity ID</th>
                  <th className="px-6 py-4">Actor ID</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-color)] font-mono text-xs">
                {logs.map((log) => (
                  <tr key={log.id} className="hover:bg-[var(--bg-card-hover)] transition-colors">
                    <td className="px-6 py-3 text-[var(--text-secondary)]">{new Date(log.created_at).toLocaleString()}</td>
                    <td className="px-6 py-3"><Badge state="info">{log.event_category}</Badge></td>
                    <td className="px-6 py-3 text-[var(--text-primary)]">{log.event_type}</td>
                    <td className="px-6 py-3 text-[var(--text-secondary)] truncate max-w-xs">{log.entity_id}</td>
                    <td className="px-6 py-3 text-[var(--text-secondary)]">{log.actor_id || 'system'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </Card>
    </div>
  );
};

export default AdminCenter;

