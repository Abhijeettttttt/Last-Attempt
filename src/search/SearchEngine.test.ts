import { describe, it, expect, beforeEach } from 'vitest';
import { FuseSearchEngine } from './SearchEngine';
import type { Exam } from '@/models/Exam';

function createMockExam(overrides: Partial<Exam> = {}): Exam {
  return {
    id: '1',
    name: 'UPSC Civil Services',
    slug: 'upsc-civil-services',
    category: 'Civil Services',
    conductingBody: 'UPSC',
    level: 'national',
    description: 'Premier civil services exam',
    syllabus: [],
    eligibility: {
      minAge: 21,
      maxAge: 32,
      requiredDegree: 'Graduate',
      maxAttempts: 6,
    },
    passChance: {
      available: true,
      yearlyStats: [],
      competitionRatio: 100,
    },
    featured: true,
    lastUpdated: '2024-01-01',
    ...overrides,
  };
}

function createSampleExams(): Exam[] {
  return [
    createMockExam({ id: '1', name: 'UPSC Civil Services', category: 'Civil Services', conductingBody: 'UPSC' }),
    createMockExam({ id: '2', name: 'JEE Main', slug: 'jee-main', category: 'Engineering', conductingBody: 'NTA' }),
    createMockExam({ id: '3', name: 'NEET UG', slug: 'neet-ug', category: 'Medical', conductingBody: 'NTA' }),
    createMockExam({ id: '4', name: 'CAT', slug: 'cat', category: 'Management', conductingBody: 'IIM' }),
    createMockExam({ id: '5', name: 'GATE', slug: 'gate', category: 'Engineering', conductingBody: 'IIT' }),
    createMockExam({ id: '6', name: 'SSC CGL', slug: 'ssc-cgl', category: 'Government Jobs', conductingBody: 'SSC' }),
    createMockExam({ id: '7', name: 'IBPS PO', slug: 'ibps-po', category: 'Banking', conductingBody: 'IBPS' }),
    createMockExam({ id: '8', name: 'RBI Grade B', slug: 'rbi-grade-b', category: 'Banking', conductingBody: 'RBI' }),
    createMockExam({ id: '9', name: 'MPSC State Services', slug: 'mpsc', category: 'Civil Services', conductingBody: 'MPSC', level: 'state', states: ['MH'] }),
    createMockExam({ id: '10', name: 'TNPSC Group 1', slug: 'tnpsc', category: 'Civil Services', conductingBody: 'TNPSC', level: 'state', states: ['TN'] }),
    createMockExam({ id: '11', name: 'WBCS', slug: 'wbcs', category: 'Civil Services', conductingBody: 'WBPSC', level: 'state', states: ['WB'] }),
    createMockExam({ id: '12', name: 'UGC NET', slug: 'ugc-net', category: 'Teaching', conductingBody: 'NTA' }),
  ];
}

describe('FuseSearchEngine', () => {
  let engine: FuseSearchEngine;
  let exams: Exam[];

  beforeEach(() => {
    engine = new FuseSearchEngine();
    exams = createSampleExams();
    engine.initialize(exams);
  });

  describe('initialize', () => {
    it('should initialize without errors', () => {
      const newEngine = new FuseSearchEngine();
      expect(() => newEngine.initialize(exams)).not.toThrow();
    });

    it('should handle empty exam array', () => {
      const newEngine = new FuseSearchEngine();
      expect(() => newEngine.initialize([])).not.toThrow();
    });
  });

  describe('search', () => {
    it('should return results for valid queries', () => {
      const results = engine.search('UPSC');
      expect(results.length).toBeGreaterThan(0);
      expect(results[0].exam.name).toContain('UPSC');
    });

    it('should limit results to maximum 10', () => {
      // Create many exams with similar names
      const manyExams = Array.from({ length: 20 }, (_, i) =>
        createMockExam({ id: `exam-${i}`, name: `Engineering Exam ${i}`, category: 'Engineering' })
      );
      engine.initialize(manyExams);
      const results = engine.search('Engineering');
      expect(results.length).toBeLessThanOrEqual(10);
    });

    it('should perform case-insensitive matching', () => {
      const results = engine.search('upsc');
      expect(results.length).toBeGreaterThan(0);
      expect(results[0].exam.name).toContain('UPSC');
    });

    it('should match against category', () => {
      const results = engine.search('Engineering');
      expect(results.length).toBeGreaterThan(0);
      expect(results.some(r => r.exam.category === 'Engineering')).toBe(true);
    });

    it('should match against conducting body', () => {
      const results = engine.search('NTA');
      expect(results.length).toBeGreaterThan(0);
      expect(results.some(r => r.exam.conductingBody === 'NTA')).toBe(true);
    });

    it('should return empty array for queries with fewer than 2 non-whitespace characters', () => {
      expect(engine.search('')).toEqual([]);
      expect(engine.search(' ')).toEqual([]);
      expect(engine.search('a')).toEqual([]);
      expect(engine.search(' a ')).toEqual([]);
    });

    it('should return empty array for whitespace-only queries', () => {
      expect(engine.search('   ')).toEqual([]);
      expect(engine.search('\t\n')).toEqual([]);
    });

    it('should truncate queries longer than 200 characters', () => {
      const longQuery = 'a'.repeat(250);
      // Should not throw and should handle gracefully
      expect(() => engine.search(longQuery)).not.toThrow();
    });

    it('should return results with score between 0 and 1', () => {
      const results = engine.search('UPSC');
      for (const result of results) {
        expect(result.score).toBeGreaterThanOrEqual(0);
        expect(result.score).toBeLessThanOrEqual(1);
      }
    });

    it('should return empty array when no exams match', () => {
      const results = engine.search('xyznonexistent');
      expect(results).toEqual([]);
    });
  });

  describe('getSuggestions', () => {
    it('should return exam objects for valid queries', () => {
      const suggestions = engine.getSuggestions('Civil');
      expect(suggestions.length).toBeGreaterThan(0);
      expect(suggestions[0]).toHaveProperty('name');
    });

    it('should limit suggestions to specified limit', () => {
      const suggestions = engine.getSuggestions('Civil', 3);
      expect(suggestions.length).toBeLessThanOrEqual(3);
    });

    it('should default to 5 suggestions', () => {
      const suggestions = engine.getSuggestions('Civil');
      expect(suggestions.length).toBeLessThanOrEqual(5);
    });

    it('should return empty array for invalid queries', () => {
      expect(engine.getSuggestions('')).toEqual([]);
      expect(engine.getSuggestions('a')).toEqual([]);
      expect(engine.getSuggestions('   ')).toEqual([]);
    });

    it('should truncate long queries', () => {
      const longQuery = 'b'.repeat(250);
      expect(() => engine.getSuggestions(longQuery)).not.toThrow();
    });
  });

  describe('fallback behavior', () => {
    it('should use fallback search when Fuse.js is not available', () => {
      // Access private field to simulate Fuse.js failure
      const fallbackEngine = new FuseSearchEngine();
      fallbackEngine.initialize(exams);
      // Force fallback mode
      (fallbackEngine as unknown as { fuse: null }).fuse = null;
      (fallbackEngine as unknown as { useFallback: boolean }).useFallback = true;

      const results = fallbackEngine.search('UPSC');
      expect(results.length).toBeGreaterThan(0);
      expect(results[0].exam.name).toContain('UPSC');
    });

    it('should limit fallback results to 10', () => {
      const manyExams = Array.from({ length: 20 }, (_, i) =>
        createMockExam({ id: `exam-${i}`, name: `Test Exam ${i}`, category: 'Test' })
      );
      const fallbackEngine = new FuseSearchEngine();
      fallbackEngine.initialize(manyExams);
      (fallbackEngine as unknown as { fuse: null }).fuse = null;
      (fallbackEngine as unknown as { useFallback: boolean }).useFallback = true;

      const results = fallbackEngine.search('Test');
      expect(results.length).toBeLessThanOrEqual(10);
    });

    it('should perform case-insensitive matching in fallback mode', () => {
      const fallbackEngine = new FuseSearchEngine();
      fallbackEngine.initialize(exams);
      (fallbackEngine as unknown as { fuse: null }).fuse = null;
      (fallbackEngine as unknown as { useFallback: boolean }).useFallback = true;

      const results = fallbackEngine.search('upsc');
      expect(results.length).toBeGreaterThan(0);
    });
  });
});
