import { useMemo, useRef, useState } from 'react';
import { type BatchValidationResult, validateBatch } from './domain';
import { buildValidationCsv, downloadCsvContent } from './utils/csvExport';
import {
  filterValidationResults,
  paginateResults,
  type SortDirection,
  type SortField,
  sortValidationResults,
  type StatusFilter,
  type TypeFilter,
} from './utils/resultFilters';
import { IdentifierInput, SYNTHETIC_SAMPLE_INPUT } from './components/input/IdentifierInput';
import { HeroSection } from './components/layout/HeroSection';
import { MainLayout } from './components/layout/MainLayout';
import type { NavSectionId } from './components/layout/Sidebar';
import { AnalyticsSection } from './components/results/AnalyticsSection';
import { CinAnatomyPanel } from './components/results/CinAnatomyPanel';
import { EmptyState } from './components/results/EmptyState';
import { FormatGuideSection } from './components/results/FormatGuideSection';
import { PrivacyCard } from './components/results/PrivacyCard';
import { QuickActionsCard } from './components/results/QuickActionsCard';
import { ResultsTable } from './components/results/ResultsTable';
import { SummaryCards } from './components/results/SummaryCards';

/**
 * FileSure — Corporate Identity Intelligence Dashboard.
 * Delegates all parsing and validation strictly to src/domain.
 */
export function App() {
  const [activeSection, setActiveSection] = useState<NavSectionId>('overview');
  const [rawInput, setRawInput] = useState<string>('');
  const [importedFileName, setImportedFileName] = useState<string | null>(null);
  const [validatedInputSnapshot, setValidatedInputSnapshot] = useState<string | null>(null);
  const [batchResult, setBatchResult] = useState<BatchValidationResult | null>(null);

  const [statusFilter, setStatusFilter] = useState<StatusFilter>('ALL');
  const [typeFilter, setTypeFilter] = useState<TypeFilter>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortField, setSortField] = useState<SortField>('lineNumber');
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(50);
  const [expandedLineNumbers, setExpandedLineNumbers] = useState<Set<number>>(() => new Set());
  const [exportNotice, setExportNotice] = useState<string | null>(null);

  const txtInputRef = useRef<HTMLInputElement | null>(null);
  const csvInputRef = useRef<HTMLInputElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const overviewRef = useRef<HTMLDivElement | null>(null);
  const validateRef = useRef<HTMLDivElement | null>(null);
  const resultsRef = useRef<HTMLDivElement | null>(null);
  const analyticsRef = useRef<HTMLDivElement | null>(null);
  const quickActionsRef = useRef<HTMLDivElement | null>(null);
  const guideRef = useRef<HTMLDivElement | null>(null);
  const privacyRef = useRef<HTMLDivElement | null>(null);

  const navigateToSection = (section: NavSectionId) => {
    setActiveSection(section);
    const refMap: Record<NavSectionId, HTMLDivElement | null> = {
      overview: overviewRef.current,
      validate: validateRef.current,
      results: resultsRef.current,
      analytics: analyticsRef.current,
      'import-export': quickActionsRef.current,
      guide: guideRef.current,
      privacy: privacyRef.current,
    };

    const target = refMap[section];
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    if (section === 'validate') {
      textareaRef.current?.focus({ preventScroll: true });
    }
  };

  const canValidate = useMemo(() => {
    if (rawInput.length === 0) return false;
    return rawInput.split(/\r?\n/).some((line) => line.trim().length > 0);
  }, [rawInput]);

  const handleValidate = () => {
    if (!canValidate) return;
    const nextResult = validateBatch(rawInput);
    setBatchResult(nextResult);
    setValidatedInputSnapshot(rawInput);
    setStatusFilter('ALL');
    setTypeFilter('ALL');
    setSearchQuery('');
    setSortField('lineNumber');
    setSortDirection('asc');
    setCurrentPage(1);
    setExpandedLineNumbers(new Set());
    setExportNotice(null);
  };

  const handleClear = () => {
    setRawInput('');
    setImportedFileName(null);
    setValidatedInputSnapshot(null);
    setBatchResult(null);
    setStatusFilter('ALL');
    setTypeFilter('ALL');
    setSearchQuery('');
    setSortField('lineNumber');
    setSortDirection('asc');
    setCurrentPage(1);
    setExpandedLineNumbers(new Set());
    setExportNotice(null);
  };

  const handleLoadSample = (sampleValue: string) => {
    setRawInput(sampleValue);
    setImportedFileName(null);
  };

  const handleImportContent = (nextValue: string, fileName: string) => {
    setRawInput(nextValue);
    setImportedFileName(fileName);
  };

  const handleResetFilters = () => {
    setStatusFilter('ALL');
    setTypeFilter('ALL');
    setSearchQuery('');
    setCurrentPage(1);
  };

  const handleSortChange = (field: SortField) => {
    if (sortField === field) {
      setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
    setCurrentPage(1);
  };

  const handleStatusFilterChange = (next: StatusFilter) => {
    setStatusFilter(next);
    setCurrentPage(1);
  };

  const handleTypeFilterChange = (next: TypeFilter) => {
    setTypeFilter(next);
    setCurrentPage(1);
  };

  const handleSearchQueryChange = (next: string) => {
    setSearchQuery(next);
    setCurrentPage(1);
  };

  const handlePageSizeChange = (nextSize: number) => {
    setPageSize(nextSize);
    setCurrentPage(1);
  };

  const handleToggleExpand = (lineNumber: number) => {
    setExpandedLineNumbers((prev) => {
      const next = new Set(prev);
      if (next.has(lineNumber)) {
        next.delete(lineNumber);
      } else {
        next.add(lineNumber);
      }
      return next;
    });
  };

  const visibleResults = useMemo(() => {
    if (!batchResult) return [];
    const filtered = filterValidationResults(
      batchResult.results,
      statusFilter,
      typeFilter,
      searchQuery,
    );
    return sortValidationResults(filtered, sortField, sortDirection);
  }, [batchResult, statusFilter, typeFilter, searchQuery, sortField, sortDirection]);

  const paginatedResults = useMemo(
    () => paginateResults(visibleResults, currentPage, pageSize),
    [visibleResults, currentPage, pageSize],
  );

  const handleExportAll = () => {
    if (!batchResult || batchResult.results.length === 0) return;
    const csv = buildValidationCsv(batchResult.results);
    downloadCsvContent(csv, 'filesure-all-results.csv');
    setExportNotice(
      `Exported ${batchResult.results.length} ${batchResult.results.length === 1 ? 'row' : 'rows'} to filesure-all-results.csv`,
    );
  };

  const handleExportFiltered = () => {
    if (visibleResults.length === 0) return;
    const csv = buildValidationCsv(visibleResults);
    downloadCsvContent(csv, 'filesure-filtered-results.csv');
    setExportNotice(
      `Exported ${visibleResults.length} filtered ${visibleResults.length === 1 ? 'row' : 'rows'} to filesure-filtered-results.csv`,
    );
  };

  const handleKpiStatusFilter = (nextStatus: StatusFilter) => {
    setStatusFilter(nextStatus);
    setTypeFilter('ALL');
    setCurrentPage(1);
    navigateToSection('results');
  };

  const handleKpiTypeFilter = (nextType: TypeFilter) => {
    setStatusFilter('ALL');
    setTypeFilter(nextType);
    setCurrentPage(1);
    navigateToSection('results');
  };

  const hasStaleResults =
    batchResult !== null &&
    validatedInputSnapshot !== null &&
    rawInput !== validatedInputSnapshot;

  return (
    <MainLayout activeSection={activeSection} onSelectSection={navigateToSection}>
      <div ref={overviewRef} className="space-y-5 scroll-mt-20">
        {/* Hero Section */}
        <HeroSection
          onStartValidating={() => navigateToSection('validate')}
          onExploreGuide={() => navigateToSection('guide')}
        />

        {/* 6 Real-Data KPI Cards */}
        <SummaryCards
          summary={batchResult?.summary ?? null}
          activeStatusFilter={statusFilter}
          activeTypeFilter={typeFilter}
          onSelectStatusFilter={handleKpiStatusFilter}
          onSelectTypeFilter={handleKpiTypeFilter}
        />

        {/* Screen-reader live summary announcement */}
        {batchResult !== null && (
          <div className="sr-only" role="status" aria-live="polite">
            Validated {batchResult.summary.totalNonBlankLines}{' '}
            {batchResult.summary.totalNonBlankLines === 1 ? 'identifier' : 'identifiers'}:{' '}
            {batchResult.summary.validFormatCount} valid format,{' '}
            {batchResult.summary.checkCount} needs review,{' '}
            {batchResult.summary.invalidCount} invalid.
          </div>
        )}

        {/* Main Middle Row: Validation Workspace (8 cols) + CIN Anatomy (4 cols) */}
        <div
          ref={validateRef}
          className="grid grid-cols-1 gap-4 scroll-mt-20 xl:grid-cols-12"
        >
          <div className="xl:col-span-8">
            <IdentifierInput
              value={rawInput}
              importedFileName={importedFileName}
              txtInputRef={txtInputRef}
              csvInputRef={csvInputRef}
              textareaRef={textareaRef}
              onChange={setRawInput}
              onImportContent={handleImportContent}
              onDismissImportedFile={() => setImportedFileName(null)}
              onValidate={handleValidate}
              onClear={handleClear}
              onLoadSample={handleLoadSample}
              hasStaleResults={hasStaleResults}
            />
          </div>

          <div className="xl:col-span-4">
            <CinAnatomyPanel onOpenGuide={() => navigateToSection('guide')} />
          </div>
        </div>

        {/* Analytics + Quick Actions + Privacy Row */}
        <div
          ref={analyticsRef}
          className="grid grid-cols-1 gap-4 scroll-mt-20 xl:grid-cols-12"
        >
          <div className="xl:col-span-6">
            <AnalyticsSection summary={batchResult?.summary ?? null} />
          </div>

          <div ref={quickActionsRef} className="scroll-mt-20 sm:grid sm:grid-cols-2 sm:gap-4 xl:col-span-6">
            <QuickActionsCard
              canValidate={canValidate}
              hasResults={batchResult !== null && batchResult.results.length > 0}
              hasFilteredResults={visibleResults.length > 0}
              onValidate={handleValidate}
              onImportTxt={() => txtInputRef.current?.click()}
              onImportCsv={() => csvInputRef.current?.click()}
              onExportAll={handleExportAll}
              onExportFiltered={handleExportFiltered}
              onOpenGuide={() => navigateToSection('guide')}
            />

            <div ref={privacyRef} className="mt-4 scroll-mt-20 sm:mt-0">
              <PrivacyCard />
            </div>
          </div>
        </div>

        {/* Results Explorer */}
        <div ref={resultsRef} className="scroll-mt-20">
          {batchResult === null ? (
            <EmptyState
              mode="initial"
              onLoadSampleAndFocus={() => {
                handleLoadSample(SYNTHETIC_SAMPLE_INPUT);
                navigateToSection('validate');
              }}
            />
          ) : (
            <ResultsTable
              allResults={batchResult.results}
              visibleResults={visibleResults}
              paginated={paginatedResults}
              statusFilter={statusFilter}
              typeFilter={typeFilter}
              searchQuery={searchQuery}
              sortField={sortField}
              sortDirection={sortDirection}
              expandedLineNumbers={expandedLineNumbers}
              exportNotice={exportNotice}
              onDismissExportNotice={() => setExportNotice(null)}
              onStatusFilterChange={handleStatusFilterChange}
              onTypeFilterChange={handleTypeFilterChange}
              onSearchQueryChange={handleSearchQueryChange}
              onSortChange={handleSortChange}
              onPageChange={setCurrentPage}
              onPageSizeChange={handlePageSizeChange}
              onResetFilters={handleResetFilters}
              onExportAll={handleExportAll}
              onExportFiltered={handleExportFiltered}
              onToggleExpand={handleToggleExpand}
            />
          )}
        </div>

        {/* CIN & LLPIN Reference Guide */}
        <div ref={guideRef} className="scroll-mt-20">
          <FormatGuideSection />
        </div>
      </div>
    </MainLayout>
  );
}
