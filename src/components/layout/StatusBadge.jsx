import React from 'react';

const statusConfig = {
  'To Do': { bg: 'bg-warning/10', text: 'text-warning', border: 'border-warning/30' },
  'In Progress': { bg: 'bg-purple/10', text: 'text-purple', border: 'border-purple/30' },
  'Done': { bg: 'bg-success/10', text: 'text-success', border: 'border-success/30' },
};

const StatusBadge = ({ status, size = 'sm' }) => {
  const config = statusConfig[status] || statusConfig['To Do'];
  const sizeClasses = size === 'xs' ? 'text-[10px] px-1.5 py-0.5' : 'text-xs px-2 py-0.5';

  return (
    <span
      className={`inline-flex items-center font-semibold rounded-md border ${sizeClasses} ${config.bg} ${config.text} ${config.border}`}
    >
      {status}
    </span>
  );
};

export default StatusBadge;
