import { getActiveFilterList } from '../utils/companyFilters';

export default function FilterBar({
  facets,
  filters,
  onFilterChange,
  onClearFilter,
  onClearAll,
  hasQueryOrFilters,
  rightSlot,
}) {
  const activeFilters = getActiveFilterList(filters);

  return (
    <div className="mt-3 sm:mt-4 flex flex-col gap-2.5">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-3 bg-surface border border-border rounded-xl p-3.5 sm:p-4 shadow-card">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 flex-1">
          <div>
            <label
              htmlFor="filter-state"
              className="block text-xs font-medium text-ink-secondary mb-1"
            >
              State / Jurisdiction
            </label>
            <select
              id="filter-state"
              value={filters.state}
              onChange={(e) => onFilterChange('state', e.target.value)}
              className="w-full h-10 px-3 rounded-lg bg-surface border border-border-strong text-sm text-ink focus:outline-none focus:border-forest-600 focus:ring-2 focus:ring-forest-100"
            >
              <option value="ALL">All States ({facets.states.length})</option>
              {facets.states.map((state) => (
                <option key={state} value={state}>
                  {state}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="filter-status"
              className="block text-xs font-medium text-ink-secondary mb-1"
            >
              Company Status
            </label>
            <select
              id="filter-status"
              value={filters.status}
              onChange={(e) => onFilterChange('status', e.target.value)}
              className="w-full h-10 px-3 rounded-lg bg-surface border border-border-strong text-sm text-ink focus:outline-none focus:border-forest-600 focus:ring-2 focus:ring-forest-100"
            >
              <option value="ALL">All Statuses ({facets.statuses.length})</option>
              {facets.statuses.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="w-full lg:w-auto flex flex-wrap items-center gap-2 lg:pl-2">
          {rightSlot}
        </div>
      </div>

      {(activeFilters.length > 0 || hasQueryOrFilters) && (
        <div className="flex flex-wrap items-center gap-2 text-xs">
          {activeFilters.map((f) => (
            <span
              key={f.key}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-forest-50 text-forest-800 border border-forest-200 font-medium"
            >
              <span className="text-forest-600">{f.label}:</span>
              <span>{f.value}</span>
              <button
                type="button"
                onClick={() => onClearFilter(f.key)}
                aria-label={`Remove ${f.label} filter`}
                className="ml-0.5 text-forest-700 hover:text-forest-950 focus:outline-none cursor-pointer"
              >
                ×
              </button>
            </span>
          ))}

          {hasQueryOrFilters && (
            <button
              type="button"
              onClick={onClearAll}
              className="text-xs font-medium text-ink-secondary hover:text-forest-700 underline underline-offset-2 px-1.5 py-1 cursor-pointer"
            >
              Clear all filters
            </button>
          )}
        </div>
      )}
    </div>
  );
}
