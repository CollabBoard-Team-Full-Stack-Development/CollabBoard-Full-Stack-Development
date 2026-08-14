import React from 'react';

const priorityConfig = {
  High: { bg: 'bg-danger/10', text: 'text-danger', border: 'border-danger/30' },
  Medium: { bg: 'bg-warning/10', text: 'text-warning', border: 'border-warning/30' },
  Low: { bg: 'bg-success/10', text: 'text-success', border: 'border-success/30' },
};

const PriorityBadge = ({ priority, size = 'sm' }) => {
  const config = priorityConfig[priority] || priorityConfig.Low;
  const sizeClasses = size === 'xs' ? 'text-[10px] px-1.5 py-0.5' : 'text-xs px-2 py-0.5';

  return (
    <span
      className={`inline-flex items-center font-bold uppercase tracking-wider rounded-md border ${sizeClasses} ${config.bg} ${config.text} ${config.border}`}
    >
      {priority}
    </span>
  );
};

export default PriorityBadge;
