import { useEffect, useMemo, useState } from 'react';
import Layout from './components/Layout';
import SearchHero from './components/SearchHero';
import FilterBar from './components/FilterBar';
import CsvExportButton from './components/CsvExportButton';
import ResultsList from './components/ResultsList';
import EmptyState from './components/EmptyState';
import { loadCompanies } from './data/loadCompanies';
import { createCompanySearchIndex, MAX_QUERY_LENGTH } from './utils/searchEngine';
import {
  clearAllFilters,
  clearFilter,
  DEFAULT_FILTERS,
  hasActiveFilters,
  queryAndFilterCompanies,
} from './utils/companyFilters';

const PAGE_SIZE = 30;

export default function App() {
  const dataset = useMemo(() => {
    try {
      const loaded = loadCompanies();
      return {
        ...loaded,
        loadError:
          loaded.records.length === 0 && loaded.parseErrors.length > 0
            ? loaded.parseErrors[0]
            : null,
      };
    } catch (err) {
      return {
        records: [],
        invalidRecords: [],
        parseErrors: [err?.message || 'Failed to load company dataset'],
        facets: { states: [], statuses: [] },
        totalRaw: 0,
        loadError: err?.message || 'Failed to load company dataset',
      };
    }
  }, []);

  const searchIndex = useMemo(
    () => createCompanySearchIndex(dataset.records),
    [dataset.records]
  );

  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [showAllDirectory, setShowAllDirectory] = useState(false);
  const [visibleLimit, setVisibleLimit] = useState(PAGE_SIZE);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedQuery(query);
    }, 150);
    return () => window.clearTimeout(timer);
  }, [query]);

  const trimmedQuery = debouncedQuery.trim();
  const isQueryTooLong = query.trim().length > MAX_QUERY_LENGTH;
  const isSymbolOnlyInvalid =
    trimmedQuery.length > 0 && !/[a-zA-Z0-9]/.test(trimmedQuery);
  const isInvalidQuery = isQueryTooLong || isSymbolOnlyInvalid;

  const active = hasActiveFilters(filters, debouncedQuery);

  const results = useMemo(() => {
    if (dataset.loadError || isInvalidQuery) return [];
    return queryAndFilterCompanies(searchIndex, debouncedQuery, filters);
  }, [dataset.loadError, isInvalidQuery, searchIndex, debouncedQuery, filters]);

  const handleQueryChange = (nextQuery, immediate = false) => {
    setQuery(nextQuery);
    if (immediate) {
      setDebouncedQuery(nextQuery);
    }
    setVisibleLimit(PAGE_SIZE);
    if (nextQuery.trim()) {
      setShowAllDirectory(false);
    }
  };

  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
    setVisibleLimit(PAGE_SIZE);
  };

  const handleClearFilter = (key) => {
    setFilters((prev) => clearFilter(prev, key));
    setVisibleLimit(PAGE_SIZE);
  };

  const handleResetAll = () => {
    setQuery('');
    setDebouncedQuery('');
    setFilters(clearAllFilters());
    setShowAllDirectory(false);
    setVisibleLimit(PAGE_SIZE);
  };

  const renderBody = () => {
    if (dataset.loadError) {
      return <EmptyState variant="error" errorDetails={dataset.loadError} />;
    }

    if (isInvalidQuery) {
      return (
        <EmptyState
          variant="invalid-query"
          query={trimmedQuery}
          onClearQuery={() => handleQueryChange('')}
        />
      );
    }

    if (!active && !showAllDirectory) {
      return (
        <EmptyState
          variant="initial"
          onSelectExample={(sample) => handleQueryChange(sample, true)}
          onBrowseAll={() => setShowAllDirectory(true)}
        />
      );
    }

    if (results.length === 0) {
      if (trimmedQuery.toLowerCase() === 'llpin') {
        return (
          <EmptyState
            variant="no-llpin-records"
            query={trimmedQuery}
            onClearQuery={() => handleQueryChange('', true)}
          />
        );
      }
      if (trimmedQuery.toLowerCase() === 'cin') {
        return (
          <EmptyState
            variant="cin-keyword"
            query={trimmedQuery}
            onSelectExample={(sample) => handleQueryChange(sample, true)}
            onClearQuery={() => handleQueryChange('', true)}
          />
        );
      }
      const hasFacetFilter =
        filters.state !== 'ALL' || filters.status !== 'ALL';
      return (
        <EmptyState
          variant={hasFacetFilter ? 'no-filtered-results' : 'no-search-results'}
          query={trimmedQuery}
          onClearQuery={() => handleQueryChange('', true)}
          onClearFilters={() => setFilters(clearAllFilters())}
          onResetAll={handleResetAll}
        />
      );
    }

    return (
      <ResultsList
        results={results}
        totalCount={dataset.records.length}
        visibleLimit={visibleLimit}
        onShowMore={() => setVisibleLimit((n) => n + PAGE_SIZE)}
        query={debouncedQuery}
      />
    );
  };

  return (
    <Layout
      totalCompanies={dataset.records.length}
      onResetHome={handleResetAll}
    >
      <SearchHero
        query={query}
        onQueryChange={handleQueryChange}
        onSubmit={() => {
          setDebouncedQuery(query);
          setVisibleLimit(PAGE_SIZE);
          if (!query.trim() && !hasActiveFilters(filters, '')) {
            setShowAllDirectory(true);
          }
        }}
        onClear={() => handleQueryChange('', true)}
        isQueryTooLong={isQueryTooLong}
      />

      {!dataset.loadError && (
        <FilterBar
          facets={dataset.facets}
          filters={filters}
          onFilterChange={handleFilterChange}
          onClearFilter={handleClearFilter}
          onClearAll={handleResetAll}
          hasQueryOrFilters={active || showAllDirectory}
          rightSlot={
            <CsvExportButton
              results={results}
              totalCount={dataset.records.length}
              filters={filters}
              query={debouncedQuery}
            />
          }
        />
      )}

      {renderBody()}
    </Layout>
  );
}
