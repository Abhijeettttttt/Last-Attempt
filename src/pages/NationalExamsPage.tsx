import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { loadExams } from '../data/dataLoader';
import { ExamCard } from '../components/ExamCard';
import { SkeletonLoader } from '../components/SkeletonLoader';
import type { Exam } from '../models';

export function NationalExamsPage() {
  const [exams, setExams] = useState<Exam[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchText, setSearchText] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    async function fetchExams() {
      try {
        setLoading(true);
        const allExams = await loadExams();
        const nationalExams = allExams.filter((exam) => exam.level === 'national');
        setExams(nationalExams);
        setError(null);
      } catch (err) {
        setError('Failed to load exams. Please try again.');
        console.error('[NationalExamsPage] Error loading exams:', err);
      } finally {
        setLoading(false);
      }
    }
    fetchExams();
  }, []);

  const filteredExams = exams.filter((exam) => {
    if (!searchText.trim()) return true;
    const query = searchText.toLowerCase();
    return (
      exam.name.toLowerCase().includes(query) ||
      exam.category.toLowerCase().includes(query) ||
      exam.conductingBody.toLowerCase().includes(query)
    );
  });

  const handleExamClick = (examId: string) => {
    const exam = exams.find((e) => e.id === examId);
    if (exam) {
      navigate(`/exam/${exam.slug}`);
    }
  };

  return (
    <div className="py-8">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-text">National Exams</h1>
        <p className="mt-2 text-text/60">
          Browse all national-level competitive exams conducted across India.
        </p>
      </div>

      {/* Search within national exams */}
      <div className="mb-6">
        <input
          type="text"
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
          placeholder="Search national exams..."
          className="w-full max-w-md px-4 py-2.5 rounded-xl bg-surface border border-text/10 text-text placeholder:text-text/40 shadow-soft
            focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all duration-200"
          aria-label="Search national exams"
        />
      </div>

      {/* Loading state */}
      {loading && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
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
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredExams.map((exam) => (
                <ExamCard key={exam.id} exam={exam} onClick={handleExamClick} />
              ))}
            </div>
          ) : (
            <div className="rounded-xl bg-surface p-8 text-center shadow-soft">
              <p className="text-text/60 font-medium">No exams found</p>
              <p className="text-text/40 text-sm mt-1">
                Try adjusting your search terms.
              </p>
            </div>
          )}
        </>
      )}
    </div>
  );
}
