import React from 'react';
import { Check } from 'lucide-react';

const CAMPAIGN_STATES = [
  { id: 'draft', label: 'Draft', desc: 'Campaign configuration & objectives setup' },
  { id: 'data_preparation', label: 'Data Prep', desc: 'Data upload, profiling, column mapping & joining' },
  { id: 'opportunity_assessment', label: 'Opportunity', desc: 'KPI configuration and segment assessment' },
  { id: 'form_design', label: 'Form Design', desc: 'Form fields builder & spreadsheet schema imports' },
  { id: 'calibration', label: 'Calibration', desc: 'Pre-production reviews alignment' },
  { id: 'review_active', label: 'Review Active', desc: 'Production case evaluation active' },
  { id: 'validation', label: 'Validation', desc: 'Review results verification & taxonomy merging' },
  { id: 'analysis', label: 'Analysis', desc: 'Findings & journey path aggregations' },
  { id: 'story_preparation', label: 'Story Prep', desc: 'Dashboard stories & presentation exports' },
  { id: 'published', label: 'Published', desc: 'Campaign lifecycle lock stage' },
  { id: 'recommendation_tracking', label: 'Tracking', desc: 'Actions and realized benefits tracker' },
  { id: 'archived', label: 'Archived', desc: 'Archived records retention stage' }
];

export const Stepper = ({ currentState }) => {
  const currentIndex = CAMPAIGN_STATES.findIndex(s => s.id === currentState);
  
  return (
    <div className="w-full py-6 overflow-x-auto no-scrollbar">
      <div className="min-w-max flex items-center justify-between relative px-4">
        {/* Background Line */}
        <div className="absolute left-8 right-8 top-1/2 h-1 bg-[var(--border-color)] -translate-y-1/2 z-0"></div>
        
        {/* Progress Line */}
        <div 
          className="absolute left-8 top-1/2 h-1 bg-[image:var(--accent-gradient)] -translate-y-1/2 z-0 transition-all duration-500"
          style={{ width: currentIndex >= 0 ? `calc(${(currentIndex / (CAMPAIGN_STATES.length - 1)) * 100}% - 4rem)` : '0px' }}
        ></div>

        {CAMPAIGN_STATES.map((state, index) => {
          const isCompleted = index < currentIndex;
          const isActive = index === currentIndex;
          const isDisabled = index > currentIndex;
          
          return (
            <div key={state.id} className="relative z-10 flex flex-col items-center group px-2">
              <div 
                className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all duration-300
                  ${isCompleted ? 'bg-[var(--primary)] text-white shadow-md' : 
                    isActive ? 'bg-[image:var(--accent-gradient)] text-white shadow-[0_0_15px_var(--primary)] ring-4 ring-[var(--primary-light)]' : 
                    'bg-[var(--bg-card)] border-2 border-[var(--border-color)] text-[var(--text-secondary)]'
                  }
                `}
                title={state.desc}
              >
                {isCompleted ? <Check className="w-4 h-4" /> : (index + 1)}
              </div>
              
              <div className={`mt-3 text-xs font-semibold uppercase tracking-wider
                ${isActive ? 'text-[var(--primary)]' : isDisabled ? 'text-[var(--text-secondary)] opacity-50' : 'text-[var(--text-primary)]'}
              `}>
                {state.label}
              </div>
              
              {/* Tooltip */}
              <div className="absolute -top-10 scale-0 group-hover:scale-100 transition-transform bg-[var(--bg-card)] border border-[var(--border-color)] shadow-lg px-3 py-1.5 rounded text-xs whitespace-nowrap z-20 pointer-events-none">
                {state.desc}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

