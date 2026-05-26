import { Link } from 'react-router-dom';
import type { Exam } from '../models/Exam';

export interface ExamCardProps {
  exam: Exam;
  onClick?: (examId: string) => void;
}

/**
 * ExamCard component displaying exam summary information.
 * Shows name, category, conducting body, and level badge.
 * Navigates to exam detail page on click.
 */
export function ExamCard({ exam, onClick }: ExamCardProps) {
  const levelBadgeClass =
    exam.level === 'national'
      ? 'bg-primary/10 text-primary'
      : 'bg-secondary/10 text-secondary';

  const handleClick = () => {
    onClick?.(exam.id);
  };

  return (
    <Link
      to={`/exam/${exam.slug}`}
      onClick={handleClick}
      className="group block rounded-xl bg-surface border border-text/10 p-5 shadow-soft transition-all duration-200 ease-out hover:shadow-medium hover:-translate-y-1 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary motion-reduce:transition-none motion-reduce:hover:translate-y-0"
      aria-label={`View details for ${exam.name}`}
    >
      <div className="flex items-start justify-between gap-2 mb-3">
        <h3 className="font-semibold text-text text-base leading-tight group-hover:text-primary transition-colors duration-200 motion-reduce:transition-none">
          {exam.name}
        </h3>
        <span
          className={`shrink-0 text-xs font-medium px-2.5 py-0.5 rounded-full ${levelBadgeClass}`}
        >
          {exam.level === 'national' ? 'National' : 'State'}
        </span>
      </div>
      <p className="text-sm text-text/70 mb-2">{exam.category}</p>
      <p className="text-sm text-text/50">{exam.conductingBody}</p>
    </Link>
  );
}
