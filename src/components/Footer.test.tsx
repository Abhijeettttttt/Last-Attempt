import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, it, expect } from 'vitest';
import { Footer } from './Footer';

function renderFooter() {
  return render(
    <MemoryRouter>
      <Footer />
    </MemoryRouter>
  );
}

describe('Footer', () => {
  it('renders navigation links to Home, National Exams, State Exams, and About', () => {
    renderFooter();

    expect(screen.getByRole('link', { name: 'Home' })).toHaveAttribute('href', '/');
    expect(screen.getByRole('link', { name: 'National Exams' })).toHaveAttribute('href', '/national');
    expect(screen.getByRole('link', { name: 'State Exams' })).toHaveAttribute('href', '/state');
    expect(screen.getByRole('link', { name: 'About' })).toHaveAttribute('href', '/about');
  });

  it('renders contact email link', () => {
    renderFooter();

    const emailLink = screen.getByRole('link', { name: /contact@lastattempt\.in/i });
    expect(emailLink).toHaveAttribute('href', 'mailto:contact@lastattempt.in');
  });

  it('renders social media links with accessible labels', () => {
    renderFooter();

    expect(screen.getByRole('link', { name: 'Twitter' })).toHaveAttribute('target', '_blank');
    expect(screen.getByRole('link', { name: 'LinkedIn' })).toHaveAttribute('target', '_blank');
    expect(screen.getByRole('link', { name: 'YouTube' })).toHaveAttribute('target', '_blank');
  });

  it('renders with contentinfo role for accessibility', () => {
    renderFooter();

    expect(screen.getByRole('contentinfo')).toBeInTheDocument();
  });

  it('renders footer navigation with aria-label', () => {
    renderFooter();

    expect(screen.getByRole('navigation', { name: 'Footer navigation' })).toBeInTheDocument();
  });

  it('renders the brand name linking to home', () => {
    renderFooter();

    const brandLink = screen.getByRole('link', { name: 'Last Attempt' });
    expect(brandLink).toHaveAttribute('href', '/');
  });
});
