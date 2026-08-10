import React, { useState, useEffect } from 'react';
import { Card } from '../ui/UI';
import { Users, Activity, Target, Zap, ArrowUpRight, Clock } from 'lucide-react';
import { Link } from 'react-router-dom';
import { api } from '../../lib/api';

const DashboardView = () => {
  const [campaigns, setCampaigns] = useState([]);
  
  useEffect(() => {
    api('/campaigns')
      .then(res => {
        if (res.success) setCampaigns(res.data || []);
      })
      .catch(console.error);
  }, []);

  const stats = [
    { title: 'Total Campaigns', value: String(campaigns.length), change: '+2.5%', icon: Activity, color: 'text-blue-500', bg: 'bg-blue-500/10' },
    { title: 'Active Studies', value: String(campaigns.filter(c => c.state === 'review_active').length), change: '0%', icon: Users, color: 'text-green-500', bg: 'bg-green-500/10' },
    { title: 'Goal Success', value: '100%', change: '+0.5%', icon: Target, color: 'text-purple-500', bg: 'bg-purple-500/10' },
    { title: 'Audit Logs', value: 'Recent', change: 'New', icon: Zap, color: 'text-orange-500', bg: 'bg-orange-500/10' },
  ];

  const recentActivity = [
    { id: 1, action: 'Platform Active', target: 'Journey study dashboard loaded', time: 'Just now', user: 'System' },
    { id: 2, action: 'Campaign Database Connected', target: 'journey.db connection established', time: 'Just now', user: 'SQLite Backend' },
  ];

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-[var(--text-primary)]">Dashboard</h1>
          <p className="text-[var(--text-secondary)] mt-1">Here is what's happening with your campaigns today.</p>
        </div>
        <Link to="/campaigns/new" className="hidden sm:flex bg-[image:var(--accent-gradient)] text-white px-4 py-2 rounded-lg font-medium shadow-md hover:shadow-lg transition-all hover:scale-105">
          New Campaign
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, i) => (
          <Card key={i} glass className="p-6 border border-[var(--border-color)] relative overflow-hidden group">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm font-medium text-[var(--text-secondary)]">{stat.title}</p>
                <h3 className="text-2xl font-bold mt-2 text-[var(--text-primary)]">{stat.value}</h3>
              </div>
              <div className={`p-2 rounded-lg ${stat.bg} ${stat.color} group-hover:scale-110 transition-transform`}>
                <stat.icon className="w-5 h-5" />
              </div>
            </div>
            <div className="mt-4 flex items-center text-sm">
              <span className="text-emerald-500 flex items-center font-medium">
                <ArrowUpRight className="w-4 h-4 mr-1" />
                {stat.change}
              </span>
              <span className="text-[var(--text-secondary)] ml-2">vs last month</span>
            </div>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card glass className="col-span-1 lg:col-span-2 p-6 border border-[var(--border-color)] min-h-[400px] flex flex-col">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-semibold text-[var(--text-primary)]">Performance Overview</h3>
            <select className="bg-[var(--bg-card-hover)] border border-[var(--border-color)] rounded-md px-3 py-1 text-sm outline-none">
              <option>Last 7 days</option>
              <option>Last 30 days</option>
            </select>
          </div>
          <div className="flex-1 border-2 border-dashed border-[var(--border-color)] rounded-xl flex items-center justify-center bg-[var(--bg-card-hover)]/30">
            <p className="text-[var(--text-secondary)] text-sm flex items-center gap-2">
              <Activity className="w-5 h-5" /> Chart Data Placeholder
            </p>
          </div>
        </Card>

        <Card glass className="col-span-1 p-6 border border-[var(--border-color)]">
          <h3 className="text-lg font-semibold text-[var(--text-primary)] mb-6">Recent Activity</h3>
          <div className="space-y-6">
            {recentActivity.map((activity, i) => (
              <div key={activity.id} className="flex gap-4 relative">
                {i !== recentActivity.length - 1 && (
                  <div className="absolute top-8 left-4 w-[1px] h-full bg-[var(--border-color)] -translate-x-1/2"></div>
                )}
                <div className="w-8 h-8 rounded-full bg-[var(--bg-card-hover)] border border-[var(--border-color)] flex items-center justify-center shrink-0 z-10">
                  <Clock className="w-4 h-4 text-[var(--text-secondary)]" />
                </div>
                <div>
                  <p className="text-sm font-medium text-[var(--text-primary)]">{activity.action}</p>
                  <p className="text-sm text-[var(--primary)] font-medium mt-0.5">{activity.target}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-xs text-[var(--text-secondary)]">{activity.time}</span>
                    <span className="text-xs text-[var(--text-secondary)]">•</span>
                    <span className="text-xs text-[var(--text-secondary)]">{activity.user}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <button className="w-full mt-6 py-2 text-sm text-[var(--primary)] font-medium hover:bg-[var(--primary-light)] rounded-lg transition-colors">
            View All Activity
          </button>
        </Card>
      </div>

    </div>
  );
};

export default DashboardView;

