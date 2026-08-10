import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, Button, Modal } from '../ui/UI';
import { Stepper } from '../ui/Stepper';
import { ArrowLeft, Settings, Users, History, Activity, AlertCircle, Plus, Trash2, Copy } from 'lucide-react';
import { api } from '../../lib/api';
import { useAuthStore } from '../../store/useAuthStore';

const CampaignDetailView = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user: currentUser } = useAuthStore();
  const [activeTab, setActiveTab] = useState('overview');
  const [campaign, setCampaign] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Tab dynamic states
  const [members, setMembers] = useState([]);
  const [auditLog, setAuditLog] = useState([]);
  const [isAdvanceModalOpen, setIsAdvanceModalOpen] = useState(false);
  const [transitionReason, setTransitionReason] = useState('');
  
  // Settings Form States
  const [name, setName] = useState('');
  const [objective, setObjective] = useState('');
  const [hypothesis, setHypothesis] = useState('');
  const [scope, setScope] = useState('');
  const [updatingSettings, setUpdatingSettings] = useState(false);

  // Add Member State
  const [newMemberId, setNewMemberId] = useState('');
  const [newMemberRole, setNewMemberRole] = useState('reviewer');
  const [allUsers, setAllUsers] = useState([]); // Simplified for assignment list

  const TABS = [
    { id: 'overview', label: 'Overview', icon: Activity },
    { id: 'team', label: 'Team', icon: Users },
    { id: 'audit', label: 'Audit Log', icon: History },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const CAMPAIGN_STATES_LIST = [
    'draft', 'data_preparation', 'opportunity_assessment', 'form_design',
    'calibration', 'review_active', 'validation', 'analysis',
    'story_preparation', 'published', 'recommendation_tracking', 'archived'
  ];

  const fetchCampaign = async () => {
    setLoading(true);
    try {
      const res = await api(`/campaigns/${id}`);
      if (res.success) {
        setCampaign(res.data);
        setName(res.data.name || '');
        setObjective(res.data.objective || '');
        setHypothesis(res.data.hypothesis || '');
        setScope(res.data.scope || '');
      } else {
        setError(res.error?.message || 'Failed to load campaign');
      }
    } catch (err) {
      setError(err.message || 'Failed to load campaign');
    } finally {
      setLoading(false);
    }
  };

  const fetchMembers = async () => {
    try {
      const res = await api(`/campaigns/${id}/members`);
      if (res.success) {
        setMembers(res.data || []);
      }
    } catch (err) {
      console.error('Failed to fetch members:', err);
    }
  };

  const fetchAuditLog = async () => {
    try {
      const res = await api(`/campaigns/${id}/audit`);
      if (res.success) {
        setAuditLog(res.data || []);
      }
    } catch (err) {
      console.error('Failed to fetch audit log:', err);
    }
  };

  useEffect(() => {
    fetchCampaign();
  }, [id]);

  useEffect(() => {
    if (activeTab === 'team') {
      fetchMembers();
    } else if (activeTab === 'audit') {
      fetchAuditLog();
    }
  }, [activeTab, id]);

  const handleUpdateSettings = async (e) => {
    e.preventDefault();
    setUpdatingSettings(true);
    try {
      const res = await api(`/campaigns/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ name, objective, hypothesis, scope })
      });
      if (res.success) {
        setCampaign(res.data);
        alert('Settings updated successfully!');
      } else {
        alert(res.error?.message || 'Failed to update campaign');
      }
    } catch (err) {
      alert(err.message || 'Failed to update campaign');
    } finally {
      setUpdatingSettings(false);
    }
  };

  const handleCloneCampaign = async () => {
    if (!window.confirm('Do you want to clone this campaign? Metadata will be copied into a new Draft campaign.')) return;
    try {
      const res = await api(`/campaigns/${id}/clone`, { method: 'POST' });
      if (res.success) {
        alert('Campaign cloned successfully!');
        navigate(`/campaigns/${res.data.id}`);
      } else {
        alert(res.error?.message || 'Failed to clone campaign');
      }
    } catch (err) {
      alert(err.message || 'Failed to clone campaign');
    }
  };

  const handleAddMember = async (e) => {
    e.preventDefault();
    if (!newMemberId) return;
    try {
      const res = await api(`/campaigns/${id}/members`, {
        method: 'POST',
        body: JSON.stringify({ user_id: newMemberId, role: newMemberRole })
      });
      if (res.success) {
        fetchMembers();
        setNewMemberId('');
      } else {
        alert(res.error?.message || 'Failed to add member');
      }
    } catch (err) {
      alert(err.message || 'Failed to add member');
    }
  };

  const handleRemoveMember = async (targetUserId) => {
    if (!window.confirm('Are you sure you want to remove this member?')) return;
    try {
      const res = await api(`/campaigns/${id}/members/${targetUserId}`, {
        method: 'DELETE'
      });
      if (res.success) {
        fetchMembers();
      } else {
        alert(res.error?.message || 'Failed to remove member');
      }
    } catch (err) {
      alert(err.message || 'Failed to remove member');
    }
  };

  const handleAdvanceState = async () => {
    const currIdx = CAMPAIGN_STATES_LIST.indexOf(campaign.state);
    if (currIdx === -1 || currIdx >= CAMPAIGN_STATES_LIST.length - 1) return;
    const nextState = CAMPAIGN_STATES_LIST[currIdx + 1];

    try {
      const res = await api(`/campaigns/${id}/state`, {
        method: 'POST',
        body: JSON.stringify({ to_state: nextState, reason: transitionReason })
      });
      if (res.success) {
        setCampaign(res.data);
        setIsAdvanceModalOpen(false);
        setTransitionReason('');
        fetchAuditLog();
      } else {
        alert(res.error?.message || 'Failed to advance state');
      }
    } catch (err) {
      alert(err.message || 'Failed to advance state');
    }
  };

  if (loading) return <div className="p-12 text-center text-[var(--text-secondary)]">Loading campaign details...</div>;
  if (error) return <div className="p-12 text-center text-red-500">Error: {error}</div>;
  if (!campaign) return <div className="p-12 text-center text-[var(--text-secondary)]">Campaign not found</div>;

  const currIdx = CAMPAIGN_STATES_LIST.indexOf(campaign.state);
  const nextState = currIdx > -1 && currIdx < CAMPAIGN_STATES_LIST.length - 1 ? CAMPAIGN_STATES_LIST[currIdx + 1] : null;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate('/campaigns')} className="p-2 hover:bg-[var(--bg-card-hover)] rounded-full transition-colors">
            <ArrowLeft className="w-5 h-5 text-[var(--text-secondary)]" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-[var(--text-primary)]">{campaign.name}</h1>
            <p className="text-sm text-[var(--text-secondary)] mt-1">ID: {campaign.id} • Archetype: {campaign.archetype || 'N/A'}</p>
          </div>
        </div>
        <div className="flex gap-3">
          <Button variant="secondary" onClick={handleCloneCampaign} className="flex items-center gap-2">
            <Copy className="w-4 h-4" /> Clone Campaign
          </Button>
          {nextState && (
            <Button variant="gradient" onClick={() => setIsAdvanceModalOpen(true)}>Advance State</Button>
          )}
        </div>
      </div>

      {/* Stepper Hero */}
      <Card glass className="border border-[var(--border-color)]">
        <Stepper currentState={campaign.state} />
      </Card>

      {/* Tabs Layout */}
      <div className="flex flex-col lg:flex-row gap-6 mt-6">
        {/* Sidebar Nav */}
        <div className="w-full lg:w-64 shrink-0 space-y-1">
          {TABS.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-lg transition-all
                ${activeTab === tab.id 
                  ? 'bg-[var(--primary)] text-white' 
                  : 'text-[var(--text-secondary)] hover:bg-[var(--bg-card-hover)] hover:text-[var(--text-primary)]'}
              `}
            >
              <tab.icon className="w-5 h-5" />
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div className="flex-1">
          <Card glass className="p-6 border border-[var(--border-color)] min-h-[400px]">
            {activeTab === 'overview' && (
              <div className="space-y-6 animate-in fade-in">
                <h3 className="text-lg font-semibold border-b border-[var(--border-color)] pb-3">Campaign Overview</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 rounded-lg border border-[var(--border-color)] bg-[var(--bg-card-hover)]/30">
                    <p className="text-sm text-[var(--text-secondary)]">Objective</p>
                    <p className="text-sm text-[var(--text-primary)] mt-1 font-medium whitespace-pre-wrap">{campaign.objective || 'No objective configured.'}</p>
                  </div>
                  <div className="p-4 rounded-lg border border-[var(--border-color)] bg-[var(--bg-card-hover)]/30">
                    <p className="text-sm text-[var(--text-secondary)]">Hypothesis</p>
                    <p className="text-sm text-[var(--text-primary)] mt-1 font-medium whitespace-pre-wrap">{campaign.hypothesis || 'No hypothesis configured.'}</p>
                  </div>
                </div>

                <div className="p-4 rounded-lg border border-[var(--border-color)] bg-[var(--bg-card-hover)]/30">
                  <p className="text-sm text-[var(--text-secondary)]">Scope</p>
                  <p className="text-sm text-[var(--text-primary)] mt-1 font-medium whitespace-pre-wrap">{campaign.scope || 'No scope configured.'}</p>
                </div>

                <div className="p-4 rounded-lg bg-[var(--primary)]/10 border border-[var(--primary)]/20 flex gap-3 text-[var(--primary)]">
                  <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                  <div className="text-sm">
                    <p className="font-semibold">Next Phase: {nextState ? nextState.replace('_', ' ').toUpperCase() : 'Completed'}</p>
                    <p className="mt-1">Advance this campaign state to transition to the next phase of the Journey study.</p>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'team' && (
              <div className="space-y-6 animate-in fade-in">
                <div className="flex justify-between items-center border-b border-[var(--border-color)] pb-3">
                  <h3 className="text-lg font-semibold">Assigned Team</h3>
                </div>

                <form onSubmit={handleAddMember} className="flex gap-4 p-4 border border-[var(--border-color)] rounded-lg bg-[var(--bg-card)]/50 items-end">
                  <div className="flex-1">
                    <label className="block text-xs font-semibold text-[var(--text-secondary)] uppercase mb-1">User ID</label>
                    <input
                      type="text"
                      placeholder="e.g. uuid of the user"
                      value={newMemberId}
                      onChange={(e) => setNewMemberId(e.target.value)}
                      className="w-full px-3 py-2 border border-[var(--border-color)] rounded-lg bg-[var(--bg-base)] outline-none text-sm"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[var(--text-secondary)] uppercase mb-1">Role</label>
                    <select
                      value={newMemberRole}
                      onChange={(e) => setNewMemberRole(e.target.value)}
                      className="px-3 py-2 border border-[var(--border-color)] rounded-lg bg-[var(--bg-base)] outline-none text-sm"
                    >
                      <option value="owner">Owner</option>
                      <option value="sme">SME</option>
                      <option value="reviewer">Reviewer</option>
                      <option value="operations_contributor">Operations Contributor</option>
                      <option value="viewer">Viewer</option>
                    </select>
                  </div>
                  <Button type="submit" variant="gradient" className="flex items-center gap-1.5 py-2">
                    <Plus className="w-4 h-4" /> Add
                  </Button>
                </form>

                <div className="overflow-x-auto border border-[var(--border-color)] rounded-lg">
                  <table className="w-full text-left text-sm whitespace-nowrap">
                    <thead className="bg-[var(--bg-base)] text-[var(--text-secondary)] text-xs uppercase font-semibold border-b border-[var(--border-color)]">
                      <tr>
                        <th className="px-6 py-4">User ID</th>
                        <th className="px-6 py-4">Role</th>
                        <th className="px-6 py-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border-color)]">
                      {members.map(m => (
                        <tr key={m.id} className="hover:bg-[var(--bg-card-hover)] transition-colors">
                          <td className="px-6 py-4 font-mono text-xs">{m.user_id}</td>
                          <td className="px-6 py-4"><Badge state={m.role === 'owner' ? 'success' : 'default'}>{m.role}</Badge></td>
                          <td className="px-6 py-4 text-right">
                            <button
                              onClick={() => handleRemoveMember(m.user_id)}
                              className="text-red-500 hover:text-red-700 p-1.5 rounded transition-colors"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {activeTab === 'audit' && (
              <div className="animate-in fade-in space-y-4">
                <h3 className="text-lg font-semibold border-b border-[var(--border-color)] pb-3 mb-4">Transition & Audit Logs</h3>
                {auditLog.length === 0 ? (
                  <p className="text-sm text-[var(--text-secondary)]">No audit events logged yet.</p>
                ) : (
                  <div className="relative border-l-2 border-[var(--border-color)] pl-6 space-y-6 ml-4">
                    {auditLog.map(log => (
                      <div key={log.id} className="relative">
                        <div className="absolute -left-[31px] top-1.5 w-3.5 h-3.5 rounded-full bg-[var(--primary)] border-4 border-[var(--bg-card)]"></div>
                        <div className="text-xs text-[var(--text-secondary)]">{new Date(log.created_at).toLocaleString()}</div>
                        <div className="text-sm text-[var(--text-primary)] font-semibold mt-1 capitalize">{log.event_type.replace('_', ' ')}</div>
                        <div className="text-xs text-[var(--text-secondary)] font-mono mt-0.5">Actor: {log.actor_id}</div>
                        {log.metadata && log.metadata !== '{}' && (
                          <pre className="text-[10px] bg-[var(--bg-base)] border border-[var(--border-color)] p-2 rounded mt-2 overflow-x-auto text-[var(--text-secondary)] max-h-24">
                            {JSON.stringify(JSON.parse(log.metadata), null, 2)}
                          </pre>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'settings' && (
              <div className="animate-in fade-in space-y-6">
                <h3 className="text-lg font-semibold border-b border-[var(--border-color)] pb-3">Edit Campaign Settings</h3>
                <form onSubmit={handleUpdateSettings} className="space-y-4 max-w-xl">
                  <div>
                    <label className="block text-sm font-semibold text-[var(--text-secondary)] mb-1">Campaign Name</label>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full px-3 py-2 border border-[var(--border-color)] rounded-lg bg-[var(--bg-base)] outline-none text-sm text-[var(--text-primary)] font-medium"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-[var(--text-secondary)] mb-1">Objective</label>
                    <textarea
                      value={objective}
                      onChange={(e) => setObjective(e.target.value)}
                      rows={3}
                      className="w-full px-3 py-2 border border-[var(--border-color)] rounded-lg bg-[var(--bg-base)] outline-none text-sm text-[var(--text-primary)]"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-[var(--text-secondary)] mb-1">Hypothesis</label>
                    <textarea
                      value={hypothesis}
                      onChange={(e) => setHypothesis(e.target.value)}
                      rows={3}
                      className="w-full px-3 py-2 border border-[var(--border-color)] rounded-lg bg-[var(--bg-base)] outline-none text-sm text-[var(--text-primary)]"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-[var(--text-secondary)] mb-1">Scope</label>
                    <textarea
                      value={scope}
                      onChange={(e) => setScope(e.target.value)}
                      rows={3}
                      className="w-full px-3 py-2 border border-[var(--border-color)] rounded-lg bg-[var(--bg-base)] outline-none text-sm text-[var(--text-primary)]"
                    />
                  </div>
                  <Button type="submit" variant="gradient" loading={updatingSettings}>Save Changes</Button>
                </form>
              </div>
            )}
          </Card>
        </div>
      </div>

      {/* Advance Modal */}
      <Modal isOpen={isAdvanceModalOpen} onClose={() => setIsAdvanceModalOpen(false)} title="Advance Campaign State">
        <div className="space-y-4">
          <p className="text-sm text-[var(--text-secondary)]">
            Are you sure you want to transition this campaign state from <strong>{campaign.state}</strong> to <strong>{nextState}</strong>?
          </p>
          <div>
            <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1">Transition Reason (Optional)</label>
            <textarea
              placeholder="e.g. Design checklist complete"
              value={transitionReason}
              onChange={(e) => setTransitionReason(e.target.value)}
              rows={2}
              className="w-full px-3 py-2 border border-[var(--border-color)] rounded-lg bg-[var(--bg-base)] outline-none text-sm text-[var(--text-primary)]"
            />
          </div>
          <div className="flex justify-end gap-3 mt-6">
            <Button variant="ghost" onClick={() => setIsAdvanceModalOpen(false)}>Cancel</Button>
            <Button variant="gradient" onClick={handleAdvanceState}>Confirm Transition</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default CampaignDetailView;

