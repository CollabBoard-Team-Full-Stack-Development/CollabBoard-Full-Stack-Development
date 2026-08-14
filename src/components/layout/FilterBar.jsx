import React from 'react';

/**
 * FilterBar — Reusable filter controls row.
 * Used on Tasks, Calendar, Activity pages.
 */
const FilterBar = ({ filters, activeFilters, onFilterChange }) => {
  return (
    <div className="flex flex-wrap items-center gap-3">
      {filters.map((filter) => (
        <div key={filter.key} className="relative">
          <select
            value={activeFilters[filter.key] || ''}
            onChange={(e) => onFilterChange(filter.key, e.target.value)}
            className="appearance-none bg-card hover:bg-cardHover text-text-primary text-xs font-medium pl-3 pr-8 py-2 rounded-xl border border-border cursor-pointer focus:outline-none focus:border-purple transition-all"
          >
            <option value="">{filter.label}</option>
            {filter.options.map((opt) => (
              <option key={opt.value} value={opt.value} className="bg-sidebar text-text-primary">
                {opt.label}
              </option>
            ))}
          </select>
          <div className="absolute inset-y-0 right-2 flex items-center pointer-events-none">
            <svg className="w-3.5 h-3.5 text-text-muted" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </div>
        </div>
      ))}

      {Object.values(activeFilters).some((v) => v) && (
        <button
          onClick={() => {
            const cleared = {};
            filters.forEach((f) => { cleared[f.key] = ''; });
            Object.keys(cleared).forEach((key) => onFilterChange(key, ''));
          }}
          className="text-xs text-purple hover:text-purple-hover font-medium transition-colors"
        >
          Clear filters
        </button>
      )}
    </div>
  );
};

export default FilterBar;
