import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { loadExams, loadStates, getExamBySlug, _internal } from './dataLoader';

const {
  isValidExamEntry,
  isValidStateEntry,
  normalizeExam,
  normalizeState,
  normalizeEligibility,
  normalizePassChance,
  normalizeSyllabus,
} = _internal;

// --- Validation Tests ---

describe('isValidExamEntry', () => {
  it('returns true for a valid exam entry with all required fields', () => {
    const valid = {
      id: 'test-1',
      name: 'Test Exam',
      slug: 'test-exam',
      category: 'Engineering',
      conductingBody: 'NTA',
      level: 'national',
      description: 'A test exam',
    };
    expect(isValidExamEntry(valid)).toBe(true);
  });

  it('returns false for null', () => {
    expect(isValidExamEntry(null)).toBe(false);
  });

  it('returns false for a non-object', () => {
    expect(isValidExamEntry('string')).toBe(false);
    expect(isValidExamEntry(42)).toBe(false);
  });

  it('returns false when id is missing', () => {
    const entry = {
      name: 'Test',
      slug: 'test',
      category: 'Cat',
      conductingBody: 'Body',
      level: 'national',
      description: 'Desc',
    };
    expect(isValidExamEntry(entry)).toBe(false);
  });

  it('returns false when level is invalid', () => {
    const entry = {
      id: '1',
      name: 'Test',
      slug: 'test',
      category: 'Cat',
      conductingBody: 'Body',
      level: 'invalid',
      description: 'Desc',
    };
    expect(isValidExamEntry(entry)).toBe(false);
  });
});

describe('isValidStateEntry', () => {
  it('returns true for a valid state entry', () => {
    const valid = { code: 'MH', name: 'Maharashtra', type: 'state', examCount: 5 };
    expect(isValidStateEntry(valid)).toBe(true);
  });

  it('returns true for union_territory type', () => {
    const valid = { code: 'DL', name: 'Delhi', type: 'union_territory', examCount: 2 };
    expect(isValidStateEntry(valid)).toBe(true);
  });

  it('returns false for invalid type', () => {
    const invalid = { code: 'XX', name: 'Unknown', type: 'province', examCount: 0 };
    expect(isValidStateEntry(invalid)).toBe(false);
  });

  it('returns false when examCount is not a number', () => {
    const invalid = { code: 'MH', name: 'Maharashtra', type: 'state', examCount: 'five' };
    expect(isValidStateEntry(invalid)).toBe(false);
  });
});

// --- Normalization / Fallback Tests ---

describe('normalizeEligibility', () => {
  it('returns all nulls for null input', () => {
    const result = normalizeEligibility(null);
    expect(result).toEqual({
      minAge: null,
      maxAge: null,
      requiredDegree: null,
      maxAttempts: null,
    });
  });

  it('returns all nulls for non-object input', () => {
    const result = normalizeEligibility('invalid');
    expect(result).toEqual({
      minAge: null,
      maxAge: null,
      requiredDegree: null,
      maxAttempts: null,
    });
  });

  it('preserves valid numeric and string fields', () => {
    const result = normalizeEligibility({
      minAge: 21,
      maxAge: 32,
      requiredDegree: "Bachelor's degree",
      maxAttempts: 6,
      additionalNotes: 'Some notes',
    });
    expect(result).toEqual({
      minAge: 21,
      maxAge: 32,
      requiredDegree: "Bachelor's degree",
      maxAttempts: 6,
      additionalNotes: 'Some notes',
    });
  });

  it('uses null fallback for invalid field types', () => {
    const result = normalizeEligibility({
      minAge: 'twenty',
      maxAge: null,
      requiredDegree: 123,
      maxAttempts: undefined,
    });
    expect(result.minAge).toBeNull();
    expect(result.maxAge).toBeNull();
    expect(result.requiredDegree).toBeNull();
    expect(result.maxAttempts).toBeNull();
  });
});

describe('normalizePassChance', () => {
  it('returns unavailable fallback for null input', () => {
    const result = normalizePassChance(null);
    expect(result).toEqual({
      available: false,
      yearlyStats: [],
      competitionRatio: null,
    });
  });

  it('filters out invalid yearly stats', () => {
    const result = normalizePassChance({
      available: true,
      yearlyStats: [
        { year: 2023, passPercentage: 5.0, totalApplicants: 100000, totalPassed: 5000 },
        { year: 'invalid', passPercentage: 3.0, totalApplicants: 50000, totalPassed: 1500 },
        null,
      ],
      competitionRatio: 20,
    });
    expect(result.yearlyStats).toHaveLength(1);
    expect(result.yearlyStats[0].year).toBe(2023);
  });

  it('uses false fallback for non-boolean available', () => {
    const result = normalizePassChance({ available: 'yes', yearlyStats: [], competitionRatio: null });
    expect(result.available).toBe(false);
  });
});

describe('normalizeSyllabus', () => {
  it('returns empty array for non-array input', () => {
    expect(normalizeSyllabus(null)).toEqual([]);
    expect(normalizeSyllabus('invalid')).toEqual([]);
    expect(normalizeSyllabus(undefined)).toEqual([]);
  });

  it('filters out invalid nodes', () => {
    const result = normalizeSyllabus([
      { id: 'valid', title: 'Valid Node' },
      { id: 123, title: 'Invalid ID' },
      null,
      { title: 'Missing ID' },
    ]);
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe('valid');
  });

  it('recursively normalizes children', () => {
    const result = normalizeSyllabus([
      {
        id: 'parent',
        title: 'Parent',
        children: [
          { id: 'child', title: 'Child' },
          { invalid: true },
        ],
      },
    ]);
    expect(result[0].children).toHaveLength(1);
    expect(result[0].children![0].id).toBe('child');
  });
});

describe('normalizeExam', () => {
  it('applies fallback values for missing optional fields', () => {
    const raw = {
      id: 'test-1',
      name: 'Test Exam',
      slug: 'test-exam',
      category: 'Engineering',
      conductingBody: 'NTA',
      level: 'national',
      description: 'A test exam',
    };
    const result = normalizeExam(raw);
    expect(result.syllabus).toEqual([]);
    expect(result.eligibility.minAge).toBeNull();
    expect(result.passChance.available).toBe(false);
    expect(result.featured).toBe(false);
    expect(result.states).toBeUndefined();
  });

  it('preserves valid optional fields', () => {
    const raw = {
      id: 'test-1',
      name: 'Test Exam',
      slug: 'test-exam',
      category: 'Engineering',
      conductingBody: 'NTA',
      level: 'state',
      states: ['MH', 'KA'],
      description: 'A test exam',
      featured: true,
      lastUpdated: '2024-01-01',
      syllabus: [{ id: 's1', title: 'Subject 1' }],
      eligibility: { minAge: 18, maxAge: 30, requiredDegree: 'BSc', maxAttempts: 3 },
      passChance: { available: true, yearlyStats: [], competitionRatio: 10 },
    };
    const result = normalizeExam(raw);
    expect(result.states).toEqual(['MH', 'KA']);
    expect(result.featured).toBe(true);
    expect(result.lastUpdated).toBe('2024-01-01');
    expect(result.syllabus).toHaveLength(1);
    expect(result.eligibility.minAge).toBe(18);
    expect(result.passChance.competitionRatio).toBe(10);
  });
});

describe('normalizeState', () => {
  it('normalizes a valid state entry', () => {
    const raw = { code: 'MH', name: 'Maharashtra', type: 'state', examCount: 5 };
    const result = normalizeState(raw);
    expect(result).toEqual({ code: 'MH', name: 'Maharashtra', type: 'state', examCount: 5 });
  });

  it('uses 0 fallback for non-numeric examCount', () => {
    const raw = { code: 'XX', name: 'Test', type: 'state', examCount: 'many' };
    const result = normalizeState(raw as unknown as Record<string, unknown>);
    expect(result.examCount).toBe(0);
  });
});


// --- Loading and Caching Tests ---

describe('loadExams', () => {
  const mockLocalStorage = (() => {
    let store: Record<string, string> = {};
    return {
      getItem: vi.fn((key: string) => store[key] ?? null),
      setItem: vi.fn((key: string, value: string) => { store[key] = value; }),
      removeItem: vi.fn((key: string) => { delete store[key]; }),
      clear: vi.fn(() => { store = {}; }),
      get length() { return Object.keys(store).length; },
      key: vi.fn((_i: number) => null),
    };
  })();

  beforeEach(() => {
    vi.stubGlobal('localStorage', mockLocalStorage);
    vi.stubGlobal('fetch', vi.fn());
    mockLocalStorage.clear();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('fetches and returns valid exams', async () => {
    const mockExams = [
      {
        id: 'test-1',
        name: 'Test Exam',
        slug: 'test-exam',
        category: 'Engineering',
        conductingBody: 'NTA',
        level: 'national',
        description: 'A test exam',
      },
    ];

    vi.mocked(fetch).mockResolvedValue({
      ok: true,
      json: () => Promise.resolve(mockExams),
    } as Response);

    const result = await loadExams();
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe('test-1');
  });

  it('skips malformed entries and logs warnings', async () => {
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const mockData = [
      {
        id: 'valid',
        name: 'Valid Exam',
        slug: 'valid-exam',
        category: 'Cat',
        conductingBody: 'Body',
        level: 'national',
        description: 'Desc',
      },
      { id: 'invalid' }, // missing required fields
      null,
    ];

    vi.mocked(fetch).mockResolvedValue({
      ok: true,
      json: () => Promise.resolve(mockData),
    } as Response);

    const result = await loadExams();
    expect(result).toHaveLength(1);
    expect(warnSpy).toHaveBeenCalledTimes(2);
    warnSpy.mockRestore();
  });

  it('caches successful load in localStorage', async () => {
    const mockExams = [
      {
        id: 'cached',
        name: 'Cached Exam',
        slug: 'cached-exam',
        category: 'Cat',
        conductingBody: 'Body',
        level: 'national',
        description: 'Desc',
      },
    ];

    vi.mocked(fetch).mockResolvedValue({
      ok: true,
      json: () => Promise.resolve(mockExams),
    } as Response);

    await loadExams();
    expect(mockLocalStorage.setItem).toHaveBeenCalledWith(
      'lastAttempt_exams_cache',
      expect.any(String)
    );
  });

  it('returns cached data when fetch fails', async () => {
    const cachedExams = [
      {
        id: 'cached',
        name: 'Cached Exam',
        slug: 'cached-exam',
        category: 'Cat',
        conductingBody: 'Body',
        level: 'national',
        description: 'Desc',
        syllabus: [],
        eligibility: { minAge: null, maxAge: null, requiredDegree: null, maxAttempts: null },
        passChance: { available: false, yearlyStats: [], competitionRatio: null },
        featured: false,
        lastUpdated: '2024-01-01',
      },
    ];
    mockLocalStorage.getItem.mockReturnValue(JSON.stringify(cachedExams));

    vi.mocked(fetch).mockRejectedValue(new Error('Network error'));

    const result = await loadExams();
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe('cached');
  });

  it('throws when fetch fails and no cache is available', async () => {
    mockLocalStorage.getItem.mockReturnValue(null as unknown as string);
    vi.mocked(fetch).mockRejectedValue(new Error('Network error'));

    // Suppress the console.warn from the catch block
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    await expect(loadExams()).rejects.toThrow('Network error');
  });
});

describe('loadStates', () => {
  const mockLocalStorage = (() => {
    let store: Record<string, string> = {};
    return {
      getItem: vi.fn((key: string) => store[key] ?? null),
      setItem: vi.fn((key: string, value: string) => { store[key] = value; }),
      removeItem: vi.fn((key: string) => { delete store[key]; }),
      clear: vi.fn(() => { store = {}; }),
      get length() { return Object.keys(store).length; },
      key: vi.fn((_i: number) => null),
    };
  })();

  beforeEach(() => {
    vi.stubGlobal('localStorage', mockLocalStorage);
    vi.stubGlobal('fetch', vi.fn());
    mockLocalStorage.clear();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('fetches and returns valid states', async () => {
    const mockStates = [
      { code: 'MH', name: 'Maharashtra', type: 'state', examCount: 5 },
      { code: 'DL', name: 'Delhi', type: 'union_territory', examCount: 2 },
    ];

    vi.mocked(fetch).mockResolvedValue({
      ok: true,
      json: () => Promise.resolve(mockStates),
    } as Response);

    const result = await loadStates();
    expect(result).toHaveLength(2);
    expect(result[0].code).toBe('MH');
  });

  it('skips malformed state entries', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    const mockData = [
      { code: 'MH', name: 'Maharashtra', type: 'state', examCount: 5 },
      { code: 'XX' }, // missing fields
    ];

    vi.mocked(fetch).mockResolvedValue({
      ok: true,
      json: () => Promise.resolve(mockData),
    } as Response);

    const result = await loadStates();
    expect(result).toHaveLength(1);
  });

  it('returns cached data when fetch fails', async () => {
    const cachedStates = [
      { code: 'KA', name: 'Karnataka', type: 'state', examCount: 3 },
    ];
    mockLocalStorage.getItem.mockReturnValue(JSON.stringify(cachedStates));

    vi.mocked(fetch).mockRejectedValue(new Error('Network error'));

    const result = await loadStates();
    expect(result).toHaveLength(1);
    expect(result[0].code).toBe('KA');
  });
});

describe('getExamBySlug', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn());
    vi.stubGlobal('localStorage', {
      getItem: vi.fn(() => null),
      setItem: vi.fn(),
      removeItem: vi.fn(),
      clear: vi.fn(),
      length: 0,
      key: vi.fn(() => null),
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('returns the exam matching the slug', async () => {
    const mockExams = [
      {
        id: 'exam-1',
        name: 'First Exam',
        slug: 'first-exam',
        category: 'Cat',
        conductingBody: 'Body',
        level: 'national',
        description: 'Desc',
      },
      {
        id: 'exam-2',
        name: 'Second Exam',
        slug: 'second-exam',
        category: 'Cat',
        conductingBody: 'Body',
        level: 'state',
        description: 'Desc',
      },
    ];

    vi.mocked(fetch).mockResolvedValue({
      ok: true,
      json: () => Promise.resolve(mockExams),
    } as Response);

    const result = await getExamBySlug('second-exam');
    expect(result).not.toBeNull();
    expect(result!.id).toBe('exam-2');
  });

  it('returns null when no exam matches the slug', async () => {
    const mockExams = [
      {
        id: 'exam-1',
        name: 'First Exam',
        slug: 'first-exam',
        category: 'Cat',
        conductingBody: 'Body',
        level: 'national',
        description: 'Desc',
      },
    ];

    vi.mocked(fetch).mockResolvedValue({
      ok: true,
      json: () => Promise.resolve(mockExams),
    } as Response);

    const result = await getExamBySlug('nonexistent');
    expect(result).toBeNull();
  });
});
