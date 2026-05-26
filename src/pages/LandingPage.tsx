import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Logo } from '@/components/Logo';
import { SearchBar } from '@/components/SearchBar';
import { ExamCard } from '@/components/ExamCard';
import { LevelFilter } from '@/components/LevelFilter';
import { StateFilter } from '@/components/StateFilter';
import { SkeletonLoader } from '@/components/SkeletonLoader';
import { loadExams, loadStates } from '@/data/dataLoader';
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

  useEffect(() => {
    async function fetchData() {
      try {
        setLoading(true);
        const [examData, stateData] = await Promise.all([loadExams(), loadStates()]);
        setExams(examData);
        setStates(stateData);
        setError(null);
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
      navigate(`/national?q=${encodeURIComponent(query)}`);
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
  const displayExams = featuredExams.length >= 6 ? featuredExams : filteredExams.slice(0, 12);

  return (
    <div className="pb-12">
      {/* Hero Section */}
      <section className="relative py-16 md:py-24 flex flex-col items-center text-center overflow-hidden">
        {/* Background decorative elements */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
          <div className="absolute -top-20 -right-20 w-72 h-72 bg-primary/5 rounded-full blur-3xl" />
          <div className="absolute -bottom-10 -left-20 w-60 h-60 bg-secondary/5 rounded-full blur-3xl" />
        </div>

        <div className="relative z-10 flex flex-col items-center w-full max-w-full">
          {/* Large Logo */}
          <div className="mb-8">
            <Logo size="large" />
          </div>

          {/* Tagline */}
          <p className="text-lg md:text-xl text-text/70 mb-8 max-w-2xl px-4">
            Your one-stop destination for discovering competitive and professional exams across India
          </p>

          {/* SearchBar - occupies at least 50% of hero section width */}
          <div className="w-full flex justify-center px-2 sm:px-0" style={{ minWidth: '50%' }}>
            <div className="w-full max-w-2xl min-w-[50%]">
              <SearchBar onSearch={handleSearch} />
            </div>
          </div>
        </div>
      </section>

      {/* Featured Exams Section */}
      <section className="mt-12" aria-labelledby="featured-exams-heading">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <h2 id="featured-exams-heading" className="text-2xl font-bold text-text">
            Featured Exams
          </h2>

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
              <ExamCard key={exam.id} exam={exam} />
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
