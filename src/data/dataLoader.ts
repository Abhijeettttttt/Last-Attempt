import type { Exam, SyllabusNode, EligibilityCriteria, PassChanceData, StateInfo } from '../models';

const EXAMS_CACHE_KEY = 'lastAttempt_exams_cache';
const STATES_CACHE_KEY = 'lastAttempt_states_cache';

/**
 * Validates a SyllabusNode entry.
 */
function isValidSyllabusNode(node: unknown): node is SyllabusNode {
  if (typeof node !== 'object' || node === null) return false;
  const n = node as Record<string, unknown>;
  return typeof n.id === 'string' && typeof n.title === 'string';
}

/**
 * Recursively normalizes syllabus nodes, ensuring valid structure.
 */
function normalizeSyllabus(nodes: unknown): SyllabusNode[] {
  if (!Array.isArray(nodes)) return [];
  return nodes
    .filter(isValidSyllabusNode)
    .map((node) => ({
      id: node.id,
      title: node.title,
      children: node.children ? normalizeSyllabus(node.children) : undefined,
    }));
}

/**
 * Provides fallback values for eligibility criteria.
 */
function normalizeEligibility(raw: unknown): EligibilityCriteria {
  if (typeof raw !== 'object' || raw === null) {
    return {
      minAge: null,
      maxAge: null,
      requiredDegree: null,
      maxAttempts: null,
    };
  }
  const e = raw as Record<string, unknown>;
  return {
    minAge: typeof e.minAge === 'number' ? e.minAge : null,
    maxAge: typeof e.maxAge === 'number' ? e.maxAge : null,
    requiredDegree: typeof e.requiredDegree === 'string' ? e.requiredDegree : null,
    maxAttempts: typeof e.maxAttempts === 'number' ? e.maxAttempts : null,
    additionalNotes: typeof e.additionalNotes === 'string' ? e.additionalNotes : undefined,
  };
}

/**
 * Provides fallback values for pass chance data.
 */
function normalizePassChance(raw: unknown): PassChanceData {
  if (typeof raw !== 'object' || raw === null) {
    return {
      available: false,
      yearlyStats: [],
      competitionRatio: null,
    };
  }
  const p = raw as Record<string, unknown>;
  return {
    available: typeof p.available === 'boolean' ? p.available : false,
    yearlyStats: Array.isArray(p.yearlyStats)
      ? p.yearlyStats.filter(
          (s): s is { year: number; passPercentage: number; totalApplicants: number; totalPassed: number } =>
            typeof s === 'object' &&
            s !== null &&
            typeof (s as Record<string, unknown>).year === 'number' &&
            typeof (s as Record<string, unknown>).passPercentage === 'number' &&
            typeof (s as Record<string, unknown>).totalApplicants === 'number' &&
            typeof (s as Record<string, unknown>).totalPassed === 'number'
        )
      : [],
    competitionRatio: typeof p.competitionRatio === 'number' ? p.competitionRatio : null,
  };
}


/**
 * Validates whether a raw object has the required fields to be an Exam.
 * Returns true only if the mandatory fields are present and correctly typed.
 */
function isValidExamEntry(entry: unknown): boolean {
  if (typeof entry !== 'object' || entry === null) return false;
  const e = entry as Record<string, unknown>;
  return (
    typeof e.id === 'string' &&
    typeof e.name === 'string' &&
    typeof e.slug === 'string' &&
    typeof e.category === 'string' &&
    typeof e.conductingBody === 'string' &&
    (e.level === 'national' || e.level === 'state') &&
    typeof e.description === 'string'
  );
}

/**
 * Normalizes a raw exam entry, applying fallback values for optional fields.
 */
function normalizeExam(raw: Record<string, unknown>): Exam {
  return {
    id: raw.id as string,
    name: raw.name as string,
    slug: raw.slug as string,
    category: raw.category as string,
    conductingBody: raw.conductingBody as string,
    level: raw.level as 'national' | 'state',
    states: Array.isArray(raw.states)
      ? raw.states.filter((s): s is string => typeof s === 'string')
      : undefined,
    description: raw.description as string,
    syllabus: normalizeSyllabus(raw.syllabus),
    eligibility: normalizeEligibility(raw.eligibility),
    passChance: normalizePassChance(raw.passChance),
    featured: typeof raw.featured === 'boolean' ? raw.featured : false,
    lastUpdated: typeof raw.lastUpdated === 'string' ? raw.lastUpdated : new Date().toISOString().split('T')[0],
  };
}

/**
 * Validates whether a raw object is a valid StateInfo entry.
 */
function isValidStateEntry(entry: unknown): boolean {
  if (typeof entry !== 'object' || entry === null) return false;
  const s = entry as Record<string, unknown>;
  return (
    typeof s.code === 'string' &&
    typeof s.name === 'string' &&
    (s.type === 'state' || s.type === 'union_territory') &&
    typeof s.examCount === 'number'
  );
}

/**
 * Normalizes a raw state entry.
 */
function normalizeState(raw: Record<string, unknown>): StateInfo {
  return {
    code: raw.code as string,
    name: raw.name as string,
    type: raw.type as 'state' | 'union_territory',
    examCount: typeof raw.examCount === 'number' ? raw.examCount : 0,
  };
}

/**
 * Fetches and parses exam data from the JSON file.
 * Caches the last successful load in localStorage.
 * Skips malformed entries and logs warnings.
 */
export async function loadExams(): Promise<Exam[]> {
  try {
    const response = await fetch('/data/exam-data.json');
    if (!response.ok) {
      throw new Error(`Failed to fetch exam data: ${response.status} ${response.statusText}`);
    }
    const rawData: unknown = await response.json();

    if (!Array.isArray(rawData)) {
      throw new Error('Exam data is not an array');
    }

    const exams: Exam[] = [];
    for (let i = 0; i < rawData.length; i++) {
      const entry = rawData[i];
      if (isValidExamEntry(entry)) {
        exams.push(normalizeExam(entry as Record<string, unknown>));
      } else {
        console.warn(`[dataLoader] Skipping malformed exam entry at index ${i}:`, entry);
      }
    }

    // Cache successful load
    try {
      localStorage.setItem(EXAMS_CACHE_KEY, JSON.stringify(exams));
    } catch {
      // localStorage might be full or unavailable — ignore
    }

    return exams;
  } catch (error) {
    console.warn('[dataLoader] Failed to load exams, attempting to use cached data:', error);

    // Attempt to return cached data
    try {
      const cached = localStorage.getItem(EXAMS_CACHE_KEY);
      if (cached) {
        return JSON.parse(cached) as Exam[];
      }
    } catch {
      // Cache read failed
    }

    throw error;
  }
}

/**
 * Fetches and parses state data from the JSON file.
 * Caches the last successful load in localStorage.
 * Skips malformed entries and logs warnings.
 */
export async function loadStates(): Promise<StateInfo[]> {
  try {
    const response = await fetch('/data/states.json');
    if (!response.ok) {
      throw new Error(`Failed to fetch state data: ${response.status} ${response.statusText}`);
    }
    const rawData: unknown = await response.json();

    if (!Array.isArray(rawData)) {
      throw new Error('State data is not an array');
    }

    const states: StateInfo[] = [];
    for (let i = 0; i < rawData.length; i++) {
      const entry = rawData[i];
      if (isValidStateEntry(entry)) {
        states.push(normalizeState(entry as Record<string, unknown>));
      } else {
        console.warn(`[dataLoader] Skipping malformed state entry at index ${i}:`, entry);
      }
    }

    // Cache successful load
    try {
      localStorage.setItem(STATES_CACHE_KEY, JSON.stringify(states));
    } catch {
      // localStorage might be full or unavailable — ignore
    }

    return states;
  } catch (error) {
    console.warn('[dataLoader] Failed to load states, attempting to use cached data:', error);

    // Attempt to return cached data
    try {
      const cached = localStorage.getItem(STATES_CACHE_KEY);
      if (cached) {
        return JSON.parse(cached) as StateInfo[];
      }
    } catch {
      // Cache read failed
    }

    throw error;
  }
}

/**
 * Finds an exam by its slug.
 * Loads all exams and returns the matching one, or null if not found.
 */
export async function getExamBySlug(slug: string): Promise<Exam | null> {
  const exams = await loadExams();
  return exams.find((exam) => exam.slug === slug) ?? null;
}

/**
 * Returns exams filtered by level.
 */
export async function getExamsByLevel(level: 'national' | 'state'): Promise<Exam[]> {
  const exams = await loadExams();
  return exams.filter((exam) => exam.level === level);
}

/**
 * Returns exams filtered by state code.
 */
export async function getExamsByState(stateCode: string): Promise<Exam[]> {
  const exams = await loadExams();
  return exams.filter((exam) => exam.states?.includes(stateCode));
}

/**
 * Returns featured exams (for landing page display).
 */
export async function getFeaturedExams(): Promise<Exam[]> {
  const exams = await loadExams();
  return exams.filter((exam) => exam.featured);
}

// Export internal helpers for testing
export const _internal = {
  isValidExamEntry,
  isValidStateEntry,
  normalizeExam,
  normalizeState,
  normalizeEligibility,
  normalizePassChance,
  normalizeSyllabus,
};
