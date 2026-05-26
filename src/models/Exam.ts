export interface YearlyStat {
  year: number;
  passPercentage: number;
  totalApplicants: number;
  totalPassed: number;
}

export interface PassChanceData {
  available: boolean;
  yearlyStats: YearlyStat[];     // most recent 5 years
  competitionRatio: number | null; // applicants per seat
}

export interface EligibilityCriteria {
  minAge: number | null;          // null = "Not applicable"
  maxAge: number | null;
  requiredDegree: string | null;
  maxAttempts: number | null;
  additionalNotes?: string;
}

export interface SyllabusNode {
  id: string;
  title: string;              // subject, topic, or sub-topic name
  children?: SyllabusNode[];  // max 3 levels deep
}

export interface Exam {
  id: string;
  name: string;
  slug: string;
  category: string;           // e.g., "Engineering", "Civil Services", "Medical"
  conductingBody: string;     // e.g., "UPSC", "NTA", "SSC"
  level: 'national' | 'state';
  states?: string[];          // state codes for state-level exams
  description: string;
  syllabus: SyllabusNode[];
  eligibility: EligibilityCriteria;
  passChance: PassChanceData;
  featured: boolean;
  lastUpdated: string;        // ISO date
}
