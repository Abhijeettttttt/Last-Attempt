import type { Exam } from './Exam';

export interface SearchResult {
  exam: Exam;
  score: number; // 0-1, lower is better match
}
