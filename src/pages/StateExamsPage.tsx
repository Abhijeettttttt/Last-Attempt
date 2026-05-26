import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { loadExams, loadStates } from '../data/dataLoader';
import { ExamCard } from '../components/ExamCard';
import { StateFilter } from '../components/StateFilter';
import { SkeletonLoader } from '../components/SkeletonLoader';
import type { Exam, StateInfo } from '../models';

export function StateExamsPage() {
  const [exams, setExams] = useState<Exam[]>([]);
  const [states, setStates] = useState<StateInfo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedState, setSelectedState] = useState<string | null>(null);
  const [searchText, setSearchText] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    async function fetchData() {
      try {
        setLoading(true);
        const [allExams, allStates] = await Promise.all([loadExams(), loadStates()]);
        const stateExams = allExams.filter((exam) => exam.level === 'state');
        setExams(stateExams);
        setStates(allStates);
        setError(null);
      } catch (err) {
        setError('Failed to load exams. Please try again.');
        console.error('[StateExamsPage] Error loading data:', err);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  const filteredExams = exams.filter((exam) => {
    // Filter by selected state
    if (selectedState && !exam.states?.includes(selectedState)) {
      return false;
    }
    // Filter by search text
    if (searchText.trim()) {
      const query = searchText.toLowerCase();
      return (
        exam.name.toLowerCase().includes(query) ||
        exam.category.toLowerCase().includes(query) ||
        exam.conductingBody.toLowerCase().includes(query)
      );
    }
    return true;
  });

  const selectedStateName = selectedState
    ? states.find((s) => s.code === selectedState)?.name ?? selectedState
    : null;

  const handleExamClick = (examId: string) => {
    const exam = exams.find((e) => e.id === examId);
    if (exam) {
      navigate(`/exam/${exam.slug}`);
    }
  };

  const handleStateSelect = (stateCode: string | null) => {
    setSelectedState(stateCode);
    // Preserve search text when switching states (Requirement 5.6)
  };

  return (
    <div className="py-8">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-text">State Exams</h1>
        <p className="mt-2 text-text/60">
          Browse competitive exams conducted by Indian states and union territories.
        </p>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Sidebar with state filter */}
        <aside className="w-full lg:w-72 shrink-0">
          {!loading && (
            <StateFilter
              states={states}
              selectedState={selectedState}
              onStateSelect={handleStateSelect}
            />
          )}
        </aside>

        {/* Main content */}
        <div className="flex-1 min-w-0">
          {/* Search within state exams */}
          <div className="mb-4">
            <input
              type="text"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder="Search state exams..."
              className="w-full max-w-md px-4 py-2.5 rounded-xl bg-surface border border-text/10 text-text placeholder:text-text/40 shadow-soft
                focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all duration-200"
              aria-label="Search state exams"
            />
          </div>

          {/* Selected state info */}
          {selectedStateName && (
            <div className="mb-4 flex items-center gap-2">
              <span className="text-sm text-text/60">Showing exams for:</span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-medium">
                {selectedStateName}
                <button
                  onClick={() => setSelectedState(null)}
                  className="ml-1 w-4 h-4 rounded-full bg-primary/20 flex items-center justify-center hover:bg-primary/30 transition-colors duration-150
                    focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                  aria-label={`Clear ${selectedStateName} filter`}
                >
                  <span className="text-xs leading-none">&times;</span>
                </button>
              </span>
            </div>
          )}

          {/* Loading state */}
          {loading && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {Array.from({ length: 6 }).map((_, i) => (
                <SkeletonLoader key={i} variant="card" />
              ))}
            </div>
          )}

          {/* Error state */}
          {error && !loading && (
            <div className="rounded-xl bg-red-50 border border-red-200 p-6 text-center">
              <p className="text-red-700 font-medium">{error}</p>
              <button
                onClick={() => window.location.reload()}
                className="mt-3 px-4 py-2 rounded-lg bg-red-100 text-red-700 text-sm font-medium hover:bg-red-200 transition-colors duration-200"
              >
                Retry
              </button>
            </div>
          )}

          {/* Exams grid */}
          {!loading && !error && (
            <>
              <p className="mb-4 text-sm text-text/50">
                {filteredExams.length} {filteredExams.length === 1 ? 'exam' : 'exams'} found
              </p>

              {filteredExams.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {filteredExams.map((exam) => (
                    <ExamCard key={exam.id} exam={exam} onClick={handleExamClick} />
                  ))}
                </div>
              ) : (
                <div className="rounded-xl bg-surface p-8 text-center shadow-soft">
                  {selectedState ? (
                    <>
                      <p className="text-text/60 font-medium">No exams available</p>
                      <p className="text-text/40 text-sm mt-1">
                        No exams are currently available for {selectedStateName}.
                        {searchText.trim() && ' Try adjusting your search terms or clear the state filter.'}
                      </p>
                    </>
                  ) : (
                    <>
                      <p className="text-text/60 font-medium">No exams found</p>
                      <p className="text-text/40 text-sm mt-1">
                        Try adjusting your search terms.
                      </p>
                    </>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
