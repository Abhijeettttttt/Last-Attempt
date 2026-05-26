import Fuse from 'fuse.js';
import type { Exam } from '@/models/Exam';
import type { SearchResult } from '@/models/SearchResult';

const MAX_RESULTS = 10;
const MAX_QUERY_LENGTH = 200;
const FUSE_THRESHOLD = 0.4;

export interface SearchEngine {
  initialize(exams: Exam[]): void;
  search(query: string): SearchResult[];
  getSuggestions(query: string, limit?: number): Exam[];
}

export class FuseSearchEngine implements SearchEngine {
  private fuse: Fuse<Exam> | null = null;
  private exams: Exam[] = [];
  private useFallback = false;

  initialize(exams: Exam[]): void {
    this.exams = exams;
    this.useFallback = false;

    try {
      this.fuse = new Fuse(exams, {
        keys: ['name', 'category', 'conductingBody'],
        threshold: FUSE_THRESHOLD,
        includeScore: true,
        ignoreLocation: true,
        useExtendedSearch: false,
      });
    } catch {
      // Fallback to simple string matching if Fuse.js initialization fails
      this.fuse = null;
      this.useFallback = true;
    }
  }

  search(query: string): SearchResult[] {
    // Truncate queries longer than 200 characters
    const truncatedQuery = query.length > MAX_QUERY_LENGTH
      ? query.slice(0, MAX_QUERY_LENGTH)
      : query;

    // Reject queries with only whitespace or fewer than 2 non-whitespace characters
    const nonWhitespace = truncatedQuery.replace(/\s/g, '');
    if (nonWhitespace.length < 2) {
      return [];
    }

    if (this.useFallback || !this.fuse) {
      return this.fallbackSearch(truncatedQuery);
    }

    try {
      const results = this.fuse.search(truncatedQuery, { limit: MAX_RESULTS });
      return results.map((result) => ({
        exam: result.item,
        score: result.score ?? 0,
      }));
    } catch {
      // If Fuse.js search throws, fall back to simple matching
      return this.fallbackSearch(truncatedQuery);
    }
  }

  getSuggestions(query: string, limit = 5): Exam[] {
    // Truncate queries longer than 200 characters
    const truncatedQuery = query.length > MAX_QUERY_LENGTH
      ? query.slice(0, MAX_QUERY_LENGTH)
      : query;

    const nonWhitespace = truncatedQuery.replace(/\s/g, '');
    if (nonWhitespace.length < 2) {
      return [];
    }

    if (this.useFallback || !this.fuse) {
      return this.fallbackSuggestions(truncatedQuery, limit);
    }

    try {
      const results = this.fuse.search(truncatedQuery, { limit });
      return results.map((result) => result.item);
    } catch {
      return this.fallbackSuggestions(truncatedQuery, limit);
    }
  }

  private fallbackSearch(query: string): SearchResult[] {
    const lowerQuery = query.toLowerCase();
    const results: SearchResult[] = [];

    for (const exam of this.exams) {
      if (results.length >= MAX_RESULTS) break;

      const nameMatch = exam.name.toLowerCase().includes(lowerQuery);
      const categoryMatch = exam.category.toLowerCase().includes(lowerQuery);
      const bodyMatch = exam.conductingBody.toLowerCase().includes(lowerQuery);

      if (nameMatch || categoryMatch || bodyMatch) {
        // Calculate a simple score: 0 is best match
        let score = 0.5;
        if (nameMatch) score = 0.1;
        else if (categoryMatch) score = 0.3;

        results.push({ exam, score });
      }
    }

    return results;
  }

  private fallbackSuggestions(query: string, limit: number): Exam[] {
    const lowerQuery = query.toLowerCase();
    const suggestions: Exam[] = [];

    for (const exam of this.exams) {
      if (suggestions.length >= limit) break;

      const nameMatch = exam.name.toLowerCase().includes(lowerQuery);
      const categoryMatch = exam.category.toLowerCase().includes(lowerQuery);
      const bodyMatch = exam.conductingBody.toLowerCase().includes(lowerQuery);

      if (nameMatch || categoryMatch || bodyMatch) {
        suggestions.push(exam);
      }
    }

    return suggestions;
  }
}

// Singleton instance for app-wide use
export const searchEngine = new FuseSearchEngine();
