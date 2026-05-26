import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { EligibilitySection } from './EligibilitySection';
import type { EligibilityCriteria } from '../models/Exam';

describe('EligibilitySection', () => {
  it('renders all 4 fields with values when provided', () => {
    const eligibility: EligibilityCriteria = {
      minAge: 21,
      maxAge: 32,
      requiredDegree: 'Bachelor\'s Degree',
      maxAttempts: 6,
    };

    render(<EligibilitySection eligibility={eligibility} />);

    expect(screen.getByText('Minimum Age')).toBeInTheDocument();
    expect(screen.getByText('21 years')).toBeInTheDocument();
    expect(screen.getByText('Maximum Age')).toBeInTheDocument();
    expect(screen.getByText('32 years')).toBeInTheDocument();
    expect(screen.getByText('Required Degree')).toBeInTheDocument();
    expect(screen.getByText("Bachelor's Degree")).toBeInTheDocument();
    expect(screen.getByText('Maximum Attempts')).toBeInTheDocument();
    expect(screen.getByText('6')).toBeInTheDocument();
  });

  it('renders "Not applicable" for null values', () => {
    const eligibility: EligibilityCriteria = {
      minAge: null,
      maxAge: null,
      requiredDegree: null,
      maxAttempts: null,
    };

    render(<EligibilitySection eligibility={eligibility} />);

    const notApplicableElements = screen.getAllByText('Not applicable');
    expect(notApplicableElements).toHaveLength(4);
  });

  it('renders "Not applicable" for some null values and actual values for others', () => {
    const eligibility: EligibilityCriteria = {
      minAge: 18,
      maxAge: null,
      requiredDegree: '10th Pass',
      maxAttempts: null,
    };

    render(<EligibilitySection eligibility={eligibility} />);

    expect(screen.getByText('18 years')).toBeInTheDocument();
    expect(screen.getByText('10th Pass')).toBeInTheDocument();
    const notApplicableElements = screen.getAllByText('Not applicable');
    expect(notApplicableElements).toHaveLength(2);
  });

  it('renders "Coming soon" placeholder when eligibility is undefined', () => {
    render(<EligibilitySection eligibility={undefined} />);

    expect(screen.getByText('Coming soon')).toBeInTheDocument();
    expect(screen.getByText('Eligibility Criteria')).toBeInTheDocument();
  });

  it('renders additional notes when provided', () => {
    const eligibility: EligibilityCriteria = {
      minAge: 21,
      maxAge: 30,
      requiredDegree: 'Graduate',
      maxAttempts: 4,
      additionalNotes: 'Age relaxation for reserved categories',
    };

    render(<EligibilitySection eligibility={eligibility} />);

    expect(screen.getByText('Age relaxation for reserved categories')).toBeInTheDocument();
  });

  it('does not render additional notes section when not provided', () => {
    const eligibility: EligibilityCriteria = {
      minAge: 21,
      maxAge: 30,
      requiredDegree: 'Graduate',
      maxAttempts: 4,
    };

    render(<EligibilitySection eligibility={eligibility} />);

    expect(screen.queryByText('Note:')).not.toBeInTheDocument();
  });

  it('has proper accessibility with section heading', () => {
    const eligibility: EligibilityCriteria = {
      minAge: 18,
      maxAge: 25,
      requiredDegree: 'Any Degree',
      maxAttempts: 3,
    };

    render(<EligibilitySection eligibility={eligibility} />);

    const heading = screen.getByRole('heading', { name: 'Eligibility Criteria' });
    expect(heading).toBeInTheDocument();
  });
});
