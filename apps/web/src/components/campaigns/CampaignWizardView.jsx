import React, { useState } from 'react';
import { Card, Button } from '../ui/UI';
import { ArrowLeft, Rocket, Mail, Users, Star } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { api } from '../../lib/api';

const ARCHETYPES = [
  { id: 'journey_study', name: 'Journey Study', icon: Rocket, desc: 'Map and analyze end-to-end customer or operational journeys with friction points and handoffs.' },
  { id: 'process_discovery', name: 'Process Discovery', icon: Mail, desc: 'Investigate process execution patterns, deviations, and optimization opportunities.' },
  { id: 'root_cause_analysis', name: 'Root Cause Analysis', icon: Users, desc: 'Deep-dive into specific issues to identify systemic root causes and quantify impact.' },
  { id: 'custom', name: 'Custom Study', icon: Star, desc: 'Define a custom study archetype with flexible configuration.' }
];

const CampaignWizardView = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    archetype: '',
    objective: '',
    hypothesis: '',
    scope: '',
    startDate: '',
    endDate: ''
  });

  const handleNext = async () => {
    if (step < 3) setStep(step + 1);
    else {
      setLoading(true);
      try {
        const res = await api('/campaigns', {
          method: 'POST',
          body: JSON.stringify({
            name: formData.name,
            archetype: formData.archetype,
            objective: formData.objective,
            hypothesis: formData.hypothesis,
            scope: formData.scope,
            start_date: formData.startDate || null,
            end_date: formData.endDate || null
          })
        });
        if (res.success) {
          navigate(`/campaigns/${res.data.id}`);
        } else {
          alert(res.error?.message || 'Failed to create campaign');
        }
      } catch (err) {
        alert(err.message || 'Failed to create campaign');
      } finally {
        setLoading(false);
      }
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-in fade-in">
      <div className="flex items-center gap-4">
        <button onClick={() => navigate('/campaigns')} className="p-2 hover:bg-[var(--bg-card-hover)] rounded-full transition-colors">
          <ArrowLeft className="w-5 h-5 text-[var(--text-secondary)]" />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-[var(--text-primary)]">Create Campaign</h1>
          <p className="text-sm text-[var(--text-secondary)]">Step {step} of 3</p>
        </div>
      </div>

      <Card glass className="p-8 border border-[var(--border-color)]">
        {step === 1 && (
          <div className="space-y-6 animate-in slide-in-from-right-8">
            <h2 className="text-xl font-semibold text-[var(--text-primary)] mb-4">Select Archetype</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {ARCHETYPES.map((arch) => (
                <div 
                  key={arch.id}
                  onClick={() => setFormData({ ...formData, archetype: arch.id })}
                  className={`p-6 rounded-xl border-2 cursor-pointer transition-all duration-200
                    ${formData.archetype === arch.id 
                      ? 'border-[var(--primary)] bg-[var(--primary-light)]/20 shadow-md scale-[1.02]' 
                      : 'border-[var(--border-color)] hover:border-[var(--primary)]/50 hover:bg-[var(--bg-card-hover)]'}
                  `}
                >
                  <arch.icon className={`w-8 h-8 mb-4 ${formData.archetype === arch.id ? 'text-[var(--primary)]' : 'text-[var(--text-secondary)]'}`} />
                  <h3 className="text-lg font-medium text-[var(--text-primary)]">{arch.name}</h3>
                  <p className="text-sm text-[var(--text-secondary)] mt-1">{arch.desc}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-6 animate-in slide-in-from-right-8">
            <h2 className="text-xl font-semibold text-[var(--text-primary)] mb-4">Basic Details</h2>
            <div className="space-y-4 max-w-lg">
              <div>
                <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1">Campaign Name</label>
                <input 
                  type="text" 
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-4 py-2 rounded-lg border border-[var(--border-color)] bg-[var(--bg-base)] focus:ring-2 focus:ring-[var(--primary)] outline-none"
                  placeholder="e.g. Q3 Onboarding Sequence"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1">Start Date</label>
                  <input 
                    type="date" 
                    value={formData.startDate}
                    onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                    className="w-full px-4 py-2 rounded-lg border border-[var(--border-color)] bg-[var(--bg-base)] focus:ring-2 focus:ring-[var(--primary)] outline-none [color-scheme:dark]"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1">End Date</label>
                  <input 
                    type="date" 
                    value={formData.endDate}
                    onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                    className="w-full px-4 py-2 rounded-lg border border-[var(--border-color)] bg-[var(--bg-base)] focus:ring-2 focus:ring-[var(--primary)] outline-none [color-scheme:dark]"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1">Objective</label>
                <textarea 
                  value={formData.objective}
                  onChange={(e) => setFormData({ ...formData, objective: e.target.value })}
                  rows={2}
                  className="w-full px-4 py-2 rounded-lg border border-[var(--border-color)] bg-[var(--bg-base)] focus:ring-2 focus:ring-[var(--primary)] outline-none"
                  placeholder="What is the objective of this journey study?"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1">Hypothesis</label>
                <textarea 
                  value={formData.hypothesis}
                  onChange={(e) => setFormData({ ...formData, hypothesis: e.target.value })}
                  rows={2}
                  className="w-full px-4 py-2 rounded-lg border border-[var(--border-color)] bg-[var(--bg-base)] focus:ring-2 focus:ring-[var(--primary)] outline-none"
                  placeholder="What is the hypothesis under test?"
                />
              </div>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-6 animate-in slide-in-from-right-8">
            <h2 className="text-xl font-semibold text-[var(--text-primary)] mb-4">Review & Create</h2>
            <div className="bg-[var(--bg-card-hover)] rounded-xl p-6 border border-[var(--border-color)] space-y-4">
              <div className="grid grid-cols-3 gap-4 border-b border-[var(--border-color)] pb-4">
                <div className="text-[var(--text-secondary)] text-sm">Archetype</div>
                <div className="col-span-2 text-[var(--text-primary)] font-medium capitalize">{formData.archetype.replace('_', ' ')}</div>
              </div>
              <div className="grid grid-cols-3 gap-4 border-b border-[var(--border-color)] pb-4">
                <div className="text-[var(--text-secondary)] text-sm">Name</div>
                <div className="col-span-2 text-[var(--text-primary)] font-medium">{formData.name || 'Untitled Campaign'}</div>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div className="text-[var(--text-secondary)] text-sm">Timeline</div>
                <div className="col-span-2 text-[var(--text-primary)] font-medium">
                  {formData.startDate || 'TBD'} to {formData.endDate || 'TBD'}
                </div>
              </div>
            </div>
            <p className="text-sm text-[var(--text-secondary)]">
              Once created, the campaign will be in Draft state. You can continue designing the journey in the Campaign Hub.
            </p>
          </div>
        )}

        <div className="mt-8 pt-6 border-t border-[var(--border-color)] flex justify-between">
          <Button 
            variant="ghost" 
            onClick={() => setStep(step - 1)}
            disabled={step === 1}
            className={step === 1 ? 'opacity-0 pointer-events-none' : ''}
          >
            Back
          </Button>
          <Button 
            variant="gradient" 
            onClick={handleNext}
            disabled={(step === 1 && !formData.archetype) || (step === 2 && !formData.name)}
            loading={loading}
          >
            {step === 3 ? 'Create Campaign' : 'Next Step'}
          </Button>
        </div>
      </Card>
    </div>
  );
};

export default CampaignWizardView;

