import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { ExamDetailPage } from './ExamDetailPage';
import type { Exam } from '../models/Exam';

vi.mock('../data/dataLoader', () => ({
  getExamBySlug: vi.fn(),
}));

// Must import after mock setup
import { getExamBySlug } from '../data/dataLoader';
const mockedGetExamBySlug = vi.mocked(getExamBySlug);

const mockExam: Exam = {
  id: 'upsc-cse',
  name: 'UPSC Civil Services',
  slug: 'upsc-cse',
  category: 'Civil Services',
  conductingBody: 'UPSC',
  level: 'national',
  description: 'The Civil Services Examination is conducted by UPSC.',
  syllabus: [
    { id: 'gs', title: 'General Studies', children: [{ id: 'gs-history', title: 'History' }] },
  ],
  eligibility: {
    minAge: 21,
    maxAge: 32,
    requiredDegree: 'Graduate',
    maxAttempts: 6,
  },
  passChance: {
    available: true,
    yearlyStats: [
      { year: 2023, passPercentage: 0.2, totalApplicants: 1000000, totalPassed: 2000 },
    ],
    competitionRatio: 500,
  },
  featured: true,
  lastUpdated: '2024-01-01',
};

function renderWithRoute(slug: string) {
  return render(
    <MemoryRouter initialEntries={[`/exam/${slug}`]}>
      <Routes>
        <Route path="/exam/:slug" element={<ExamDetailPage />} />
      </Routes>
    </MemoryRouter>
  );
}

describe('ExamDetailPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('shows skeleton loader while data is loading', () => {
    mockedGetExamBySlug.mockReturnValue(new Promise(() => {})); // never resolves
    renderWithRoute('upsc-cse');
    expect(screen.getByRole('status', { name: 'Loading content' })).toBeInTheDocument();
  });

  it('renders exam details after loading', async () => {
    mockedGetExamBySlug.mockResolvedValue(mockExam);
    renderWithRoute('upsc-cse');

    await waitFor(() => {
      expect(screen.getByRole('heading', { level: 1, name: 'UPSC Civil Services' })).toBeInTheDocument();
    });

    // Verify conducting body and category are displayed
    expect(screen.getByText('The Civil Services Examination is conducted by UPSC.')).toBeInTheDocument();
  });

  it('renders breadcrumb navigation with correct path', async () => {
    mockedGetExamBySlug.mockResolvedValue(mockExam);
    renderWithRoute('upsc-cse');

    await waitFor(() => {
      expect(screen.getByLabelText('Breadcrumb')).toBeInTheDocument();
    });

    expect(screen.getByRole('link', { name: 'Home' })).toHaveAttribute('href', '/');
    expect(screen.getByRole('link', { name: 'National Exams' })).toHaveAttribute('href', '/national');
    // The exam name appears in both breadcrumb (aria-current="page") and h1
    expect(screen.getByText('UPSC Civil Services', { selector: '[aria-current="page"]' })).toBeInTheDocument();
  });

  it('renders breadcrumb with State Exams for state-level exam', async () => {
    const stateExam: Exam = { ...mockExam, level: 'state', states: ['MH'] };
    mockedGetExamBySlug.mockResolvedValue(stateExam);
    renderWithRoute('upsc-cse');

    await waitFor(() => {
      expect(screen.getByRole('link', { name: 'State Exams' })).toHaveAttribute('href', '/state');
    });
  });

  it('renders SyllabusSection', async () => {
    mockedGetExamBySlug.mockResolvedValue(mockExam);
    renderWithRoute('upsc-cse');

    await waitFor(() => {
      expect(screen.getByText('Syllabus')).toBeInTheDocument();
    });
  });

  it('renders EligibilitySection', async () => {
    mockedGetExamBySlug.mockResolvedValue(mockExam);
    renderWithRoute('upsc-cse');

    await waitFor(() => {
      expect(screen.getByText('Eligibility Criteria')).toBeInTheDocument();
    });
  });

  it('renders PassChanceIndicator', async () => {
    mockedGetExamBySlug.mockResolvedValue(mockExam);
    renderWithRoute('upsc-cse');

    await waitFor(() => {
      expect(screen.getByText('Pass Chance')).toBeInTheDocument();
    });
  });

  it('renders ResourcesSection', async () => {
    mockedGetExamBySlug.mockResolvedValue(mockExam);
    renderWithRoute('upsc-cse');

    await waitFor(() => {
      expect(screen.getByText('Resources')).toBeInTheDocument();
    });
  });

  it('displays 404 page with link to home when exam is not found', async () => {
    mockedGetExamBySlug.mockResolvedValue(null);
    renderWithRoute('invalid-slug');

    await waitFor(() => {
      expect(screen.getByText('404')).toBeInTheDocument();
    });

    expect(screen.getByText('Exam not found')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Go Home' })).toHaveAttribute('href', '/');
  });

  it('displays 404 page when data loading fails', async () => {
    mockedGetExamBySlug.mockRejectedValue(new Error('Network error'));
    renderWithRoute('upsc-cse');

    await waitFor(() => {
      expect(screen.getByText('404')).toBeInTheDocument();
    });

    expect(screen.getByRole('link', { name: 'Go Home' })).toHaveAttribute('href', '/');
  });
});
