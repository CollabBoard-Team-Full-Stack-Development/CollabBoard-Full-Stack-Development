import React from 'react';
import { useApp } from '../context/AppContext';
import ActivityItem from '../components/layout/ActivityItem';

export const Activity = () => {
  const { activities } = useApp();
  
  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-text-primary tracking-tight">Workspace Activity</h1>
        <p className="text-sm text-text-secondary mt-1">Audit log of all actions across projects and tasks.</p>
      </div>

      <div className="glass-card rounded-2xl p-5 border border-border shadow-card-glow">
        <div className="space-y-3">
          {activities.map((activity) => (
            <div key={activity.id} className="p-3 bg-card rounded-xl border border-border/50">
              <ActivityItem activity={activity} />
            </div>
          ))}
          
          {activities.length === 0 && (
            <div className="py-8 text-center text-text-muted text-sm">
              No activity recorded yet.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Activity;
