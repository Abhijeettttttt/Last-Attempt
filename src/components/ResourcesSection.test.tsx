import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { ResourcesSection } from './ResourcesSection';

describe('ResourcesSection', () => {
  it('renders a visible section heading', () => {
    render(<ResourcesSection />);

    const heading = screen.getByRole('heading', { name: 'Resources' });
    expect(heading).toBeInTheDocument();
    expect(heading.tagName).toBe('H2');
  });

  it('displays a placeholder message indicating resources are coming soon', () => {
    render(<ResourcesSection />);

    expect(
      screen.getByText(/study resources and preparation materials are coming soon/i)
    ).toBeInTheDocument();
  });

  it('renders as a section with accessible labelling', () => {
    render(<ResourcesSection />);

    const section = screen.getByRole('region', { name: 'Resources' });
    expect(section).toBeInTheDocument();
  });

  it('is visible by default without requiring user interaction', () => {
    render(<ResourcesSection />);

    const section = screen.getByRole('region', { name: 'Resources' });
    expect(section).toBeVisible();
  });
});
