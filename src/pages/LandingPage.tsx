import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Logo } from '@/components/Logo';
import { SearchBar } from '@/components/SearchBar';
import { ExamCard } from '@/components/ExamCard';
import { LevelFilter } from '@/components/LevelFilter';
import { StateFilter } from '@/components/StateFilter';
import { SkeletonLoader } from '@/components/SkeletonLoader';
import { Waves } from '@/components/reactbits/Waves';
import { SplitText } from '@/components/reactbits/SplitText';
import { TiltedCard } from '@/components/reactbits/TiltedCard';
import { loadExams, loadStates } from '@/data/dataLoader';
import { searchEngine } from '@/search/SearchEngine';
import type { Exam } from '@/models/Exam';
import type { StateInfo } from '@/models/State';

/**
 * LandingPage component - the home page of "Last Attempt" portal.
 * Features a hero section with large Logo and SearchBar,
 * followed by featured exams with level and state filters.
 */
export function LandingPage() {
  const navigate = useNavigate();
  const [exams, setExams] = useState<Exam[]>([]);
  const [states, setStates] = useState<StateInfo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedLevel, setSelectedLevel] = useState<'all' | 'national' | 'state'>('all');
  const [selectedState, setSelectedState] = useState<string | null>(null);
  const [searchEngineReady, setSearchEngineReady] = useState(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [searchResults, setSearchResults] = useState<Exam[] | null>(null);

  useEffect(() => {
    async function fetchData() {
      try {
        setLoading(true);
        const [examData, stateData] = await Promise.all([loadExams(), loadStates()]);
        setExams(examData);
        setStates(stateData);
        setError(null);
        searchEngine.initialize(examData);
        setSearchEngineReady(true);
      } catch (err) {
        setError('Failed to load exam data. Please try again.');
        console.error('[LandingPage] Data loading error:', err);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  const handleSearch = useCallback(
    (query: string) => {
      const trimmed = query.trim();
      if (!trimmed) {
        setSearchQuery('');
        setSearchResults(null);
        return;
      }
      setSearchQuery(trimmed);
      const results = searchEngine.search(trimmed);
      setSearchResults(results.map((r) => r.exam));
    },
    []
  );

  const handleSelect = useCallback(
    (exam: Exam) => {
      navigate(`/exam/${exam.slug}`);
    },
    [navigate]
  );

  const handleLevelChange = useCallback((level: 'all' | 'national' | 'state') => {
    setSelectedLevel(level);
    // Reset state filter when switching away from state level
    if (level !== 'state') {
      setSelectedState(null);
    }
  }, []);

  const handleStateSelect = useCallback((stateCode: string | null) => {
    setSelectedState(stateCode);
    // Auto-switch to state level when a state is selected
    if (stateCode) {
      setSelectedLevel('state');
    }
  }, []);

  // Get featured exams filtered by level and state
  const filteredExams = exams.filter((exam) => {
    // Level filter
    if (selectedLevel === 'national' && exam.level !== 'national') return false;
    if (selectedLevel === 'state' && exam.level !== 'state') return false;

    // State filter
    if (selectedState && !exam.states?.includes(selectedState)) return false;

    return true;
  });

  // Show featured exams first, limit to 6-12
  const featuredExams = filteredExams
    .sort((a, b) => {
      // Featured exams first
      if (a.featured && !b.featured) return -1;
      if (!a.featured && b.featured) return 1;
      return 0;
    })
    .slice(0, 12);

  // Ensure we show at least 6 if available
  const defaultExams = featuredExams.length >= 6 ? featuredExams : filteredExams.slice(0, 12);

  // When search is active, apply the same level/state filters to search results
  const filteredSearchResults = searchResults !== null
    ? searchResults.filter((exam) => {
        if (selectedLevel === 'national' && exam.level !== 'national') return false;
        if (selectedLevel === 'state' && exam.level !== 'state') return false;
        if (selectedState && !exam.states?.includes(selectedState)) return false;
        return true;
      })
    : null;

  // When search is active, display filtered search results; otherwise show default featured exams
  const displayExams = filteredSearchResults !== null ? filteredSearchResults : defaultExams;

  return (
    <div className="pb-12">
      {/* Hero Section */}
      <section className="relative py-16 md:py-24 flex flex-col items-center text-center overflow-hidden">
        {/* Background decorative elements */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
          <Waves opacity={0.08} color="var(--color-primary)" />
        </div>

        <div className="relative z-10 flex flex-col items-center w-full max-w-full">
          {/* Large Logo with scale-in effect */}
          <div className="mb-6 animate-[logoReveal_0.8s_ease-out_forwards]">
            <style>{`
              @keyframes logoReveal {
                from { opacity: 0; transform: scale(0.8) translateY(10px); }
                to { opacity: 1; transform: scale(1) translateY(0); }
              }
            `}</style>
            <Logo size="large" />
          </div>

          {/* Tagline */}
          <SplitText
            text="Your one-stop destination for discovering competitive and professional exams across India"
            className="text-lg md:text-xl text-text/70 mb-8 max-w-2xl px-4"
            as="p"
            duration={1200}
          />

          {/* SearchBar - occupies at least 50% of hero section width */}
          <div className="w-full flex justify-center px-2 sm:px-0" style={{ minWidth: '50%' }}>
            <div className="w-full max-w-2xl min-w-[50%]">
              <SearchBar onSearch={handleSearch} onSelect={handleSelect} disabled={!searchEngineReady} />
            </div>
          </div>
        </div>
      </section>

      {/* Featured Exams Section */}
      <section className="mt-12" aria-labelledby="featured-exams-heading">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <h2 id="featured-exams-heading" className="text-2xl font-bold text-text">
              {searchQuery ? `Results for '${searchQuery}'` : 'Featured Exams'}
            </h2>
            {searchQuery && (
              <button
                onClick={() => {
                  setSearchQuery('');
                  setSearchResults(null);
                }}
                className="inline-flex items-center justify-center w-7 h-7 rounded-full text-text/60 hover:text-text hover:bg-surface-alt transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-primary/50"
                aria-label="Clear search"
                title="Clear search"
              >
                <span aria-hidden="true" className="text-lg leading-none">&times;</span>
              </button>
            )}
          </div>

          {/* Level Filter */}
          <LevelFilter selectedLevel={selectedLevel} onLevelChange={handleLevelChange} />
        </div>

        {/* State Filter - shown below heading row when applicable */}
        {(selectedLevel === 'all' || selectedLevel === 'state') && (
          <div className="mb-6 max-w-xs">
            <StateFilter
              states={states}
              selectedState={selectedState}
              onStateSelect={handleStateSelect}
            />
          </div>
        )}

        {/* Loading State */}
        {loading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {Array.from({ length: 6 }).map((_, i) => (
              <SkeletonLoader key={i} variant="card" />
            ))}
          </div>
        )}

        {/* Error State */}
        {error && !loading && (
          <div className="text-center py-12">
            <p className="text-text/60 mb-4">{error}</p>
            <button
              onClick={() => window.location.reload()}
              className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:ring-offset-2"
            >
              Retry
            </button>
          </div>
        )}

        {/* Exam Cards Grid */}
        {!loading && !error && displayExams.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {displayExams.map((exam) => (
              <TiltedCard key={exam.id} maxTilt={8} perspective={1000}>
                <ExamCard exam={exam} />
              </TiltedCard>
            ))}
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && displayExams.length === 0 && (
          <div className="text-center py-12">
            <p className="text-text/60 text-lg">No exams found for the selected filters.</p>
            <p className="text-text/40 text-sm mt-2">
              Try adjusting your level or state filter to see more exams.
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
