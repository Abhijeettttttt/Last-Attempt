import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, it, expect, vi } from 'vitest';
import { ExamCard } from './ExamCard';
import type { Exam } from '../models/Exam';

const mockExam: Exam = {
  id: 'upsc-cse',
  name: 'UPSC Civil Services',
  slug: 'upsc-civil-services',
  category: 'Civil Services',
  conductingBody: 'UPSC',
  level: 'national',
  description: 'Premier civil services examination of India',
  syllabus: [],
  eligibility: {
    minAge: 21,
    maxAge: 32,
    requiredDegree: "Bachelor's Degree",
    maxAttempts: 6,
  },
  passChance: {
    available: true,
    yearlyStats: [],
    competitionRatio: 1000,
  },
  featured: true,
  lastUpdated: '2024-01-01',
};

const stateExam: Exam = {
  ...mockExam,
  id: 'mpsc',
  name: 'MPSC State Services',
  slug: 'mpsc-state-services',
  category: 'State Services',
  conductingBody: 'MPSC',
  level: 'state',
  states: ['MH'],
};

function renderWithRouter(ui: React.ReactElement) {
  return render(<MemoryRouter>{ui}</MemoryRouter>);
}

describe('ExamCard', () => {
  it('renders exam name, category, and conducting body', () => {
    renderWithRouter(<ExamCard exam={mockExam} onClick={() => {}} />);

    expect(screen.getByText('UPSC Civil Services')).toBeInTheDocument();
    expect(screen.getByText('Civil Services')).toBeInTheDocument();
    expect(screen.getByText('UPSC')).toBeInTheDocument();
  });

  it('displays "National" badge for national-level exams', () => {
    renderWithRouter(<ExamCard exam={mockExam} onClick={() => {}} />);

    expect(screen.getByText('National')).toBeInTheDocument();
  });

  it('displays "State" badge for state-level exams', () => {
    renderWithRouter(<ExamCard exam={stateExam} onClick={() => {}} />);

    expect(screen.getByText('State')).toBeInTheDocument();
  });

  it('links to the correct exam detail page using slug', () => {
    renderWithRouter(<ExamCard exam={mockExam} onClick={() => {}} />);

    const link = screen.getByRole('link', { name: /view details for upsc civil services/i });
    expect(link).toHaveAttribute('href', '/exam/upsc-civil-services');
  });

  it('calls onClick with exam id when clicked', () => {
    const handleClick = vi.fn();

    renderWithRouter(<ExamCard exam={mockExam} onClick={handleClick} />);

    const link = screen.getByRole('link', { name: /view details for upsc civil services/i });
    fireEvent.click(link);

    expect(handleClick).toHaveBeenCalledWith('upsc-cse');
  });

  it('has accessible label with exam name', () => {
    renderWithRouter(<ExamCard exam={mockExam} onClick={() => {}} />);

    expect(
      screen.getByLabelText('View details for UPSC Civil Services')
    ).toBeInTheDocument();
  });

  it('applies hover and focus transition classes', () => {
    renderWithRouter(<ExamCard exam={mockExam} onClick={() => {}} />);

    const link = screen.getByRole('link', { name: /view details for upsc civil services/i });
    expect(link.className).toContain('transition-all');
    expect(link.className).toContain('duration-200');
    expect(link.className).toContain('hover:shadow-medium');
    expect(link.className).toContain('hover:-translate-y-1');
  });

  it('has visible focus indicator with min 2px outline offset', () => {
    renderWithRouter(<ExamCard exam={mockExam} onClick={() => {}} />);

    const link = screen.getByRole('link', { name: /view details for upsc civil services/i });
    expect(link.className).toContain('focus-visible:outline');
    expect(link.className).toContain('focus-visible:outline-2');
    expect(link.className).toContain('focus-visible:outline-offset-2');
  });

  it('respects reduced motion preference', () => {
    renderWithRouter(<ExamCard exam={mockExam} onClick={() => {}} />);

    const link = screen.getByRole('link', { name: /view details for upsc civil services/i });
    expect(link.className).toContain('motion-reduce:transition-none');
  });
});
