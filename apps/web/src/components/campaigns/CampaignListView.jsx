import React, { useState, useEffect } from 'react';
import { Card, Badge, Button } from '../ui/UI';
import { Search, Filter, Plus, MoreHorizontal } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { api } from '../../lib/api';

const getStateColor = (state) => {
  const colors = {
    draft: 'default',
    data_preparation: 'info',
    opportunity_assessment: 'warning',
    form_design: 'warning',
    calibration: 'warning',
    review_active: 'success',
    validation: 'warning',
    analysis: 'info',
    story_preparation: 'info',
    published: 'success',
    recommendation_tracking: 'success',
    archived: 'default'
  };
  return colors[state] || 'default';
};

const CampaignListView = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const fetchCampaigns = async () => {
    setLoading(true);
    try {
      let url = '/campaigns';
      const params = [];
      if (searchTerm) params.push(`search=${encodeURIComponent(searchTerm)}`);
      if (params.length > 0) url += `?${params.join('&')}`;
      
      const res = await api(url);
      if (res.success) {
        setCampaigns(res.data || []);
      }
    } catch (err) {
      console.error('Failed to load campaigns:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCampaigns();
  }, [searchTerm]);

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[var(--text-primary)]">Campaigns</h1>
          <p className="text-sm text-[var(--text-secondary)] mt-1">Manage and orchestrate all your customer journeys.</p>
        </div>
        <Button variant="gradient" onClick={() => navigate('/campaigns/new')}>
          <Plus className="w-4 h-4 mr-2" /> New Campaign
        </Button>
      </div>

      <Card glass className="border border-[var(--border-color)]">
        <div className="p-4 border-b border-[var(--border-color)] flex flex-col sm:flex-row gap-4 justify-between items-center bg-[var(--bg-card)]/50">
          <div className="relative w-full sm:w-96">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-secondary)]" />
            <input 
              type="text" 
              placeholder="Search campaigns..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 rounded-lg border border-[var(--border-color)] bg-[var(--bg-base)] focus:ring-2 focus:ring-[var(--primary)] outline-none text-sm transition-all"
            />
          </div>
          <Button variant="secondary" className="w-full sm:w-auto" onClick={fetchCampaigns}>
            <Filter className="w-4 h-4 mr-2" /> Refresh
          </Button>
        </div>

        <div className="overflow-x-auto">
          {loading ? (
            <div className="p-12 text-center text-[var(--text-secondary)]">Loading campaigns...</div>
          ) : campaigns.length === 0 ? (
            <div className="p-12 text-center text-[var(--text-secondary)]">
              No campaigns found. Click "New Campaign" to create one.
            </div>
          ) : (
            <table className="w-full text-left text-sm whitespace-nowrap">
              <thead className="bg-[var(--bg-base)] text-[var(--text-secondary)] uppercase text-xs font-semibold border-b border-[var(--border-color)]">
                <tr>
                  <th className="px-6 py-4">Campaign Name</th>
                  <th className="px-6 py-4">Archetype</th>
                  <th className="px-6 py-4">State</th>
                  <th className="px-6 py-4">Created At</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-color)]">
                {campaigns.map((camp) => (
                  <tr key={camp.id} className="hover:bg-[var(--bg-card-hover)] transition-colors group cursor-pointer" onClick={() => navigate(`/campaigns/${camp.id}`)}>
                    <td className="px-6 py-4 font-medium text-[var(--text-primary)]">
                      {camp.name}
                    </td>
                    <td className="px-6 py-4 text-[var(--text-secondary)]">{camp.archetype || 'N/A'}</td>
                    <td className="px-6 py-4">
                      <Badge state={getStateColor(camp.state)} className="uppercase tracking-wider">{camp.state}</Badge>
                    </td>
                    <td className="px-6 py-4 text-[var(--text-secondary)]">{new Date(camp.created_at).toLocaleDateString()}</td>
                    <td className="px-6 py-4 text-right">
                      <button className="text-[var(--text-secondary)] hover:text-[var(--primary)] p-1 rounded transition-colors" onClick={(e) => { e.stopPropagation(); }}>
                        <MoreHorizontal className="w-5 h-5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
        <div className="p-4 border-t border-[var(--border-color)] text-xs text-center text-[var(--text-secondary)]">
          Showing {campaigns.length} campaigns
        </div>
      </Card>
    </div>
  );
};

export default CampaignListView;

