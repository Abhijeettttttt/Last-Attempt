import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { SkeletonLoader } from './SkeletonLoader';
import { ThemeProvider } from '../theme/ThemeProvider';

function renderWithTheme(ui: React.ReactElement) {
  return render(<ThemeProvider>{ui}</ThemeProvider>);
}

describe('SkeletonLoader', () => {
  beforeEach(() => {
    Object.defineProperty(window, 'matchMedia', {
      writable: true,
      value: vi.fn().mockImplementation((query: string) => ({
        matches: false,
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      })),
    });
  });

  it('renders card variant with shimmer blocks', () => {
    renderWithTheme(<SkeletonLoader variant="card" />);
    const status = screen.getByRole('status');
    expect(status).toBeInTheDocument();
    expect(status).toHaveAttribute('aria-label', 'Loading content');
  });

  it('renders detail variant with breadcrumb, title, and content placeholders', () => {
    renderWithTheme(<SkeletonLoader variant="detail" />);
    const status = screen.getByRole('status');
    expect(status).toBeInTheDocument();
    // Detail variant has more shimmer blocks for breadcrumb, title, content, and chart
    const shimmerBlocks = status.querySelectorAll('[aria-hidden="true"]');
    expect(shimmerBlocks.length).toBeGreaterThan(5);
  });

  it('renders list variant with multiple list items', () => {
    renderWithTheme(<SkeletonLoader variant="list" />);
    const status = screen.getByRole('status');
    expect(status).toBeInTheDocument();
    // List variant renders 5 list items, each with 2 shimmer blocks + 1 avatar = 15 total
    const shimmerBlocks = status.querySelectorAll('[aria-hidden="true"]');
    expect(shimmerBlocks.length).toBe(15);
  });

  it('includes a screen-reader-only loading text', () => {
    renderWithTheme(<SkeletonLoader variant="card" />);
    expect(screen.getByText('Loading...')).toBeInTheDocument();
  });

  it('applies shimmer animation classes when motion is not reduced', () => {
    renderWithTheme(<SkeletonLoader variant="card" />);
    const status = screen.getByRole('status');
    const shimmerBlock = status.querySelector('[aria-hidden="true"]');
    expect(shimmerBlock?.className).toContain('animate-shimmer');
  });

  it('disables shimmer animation when reduced motion is preferred', () => {
    Object.defineProperty(window, 'matchMedia', {
      writable: true,
      value: vi.fn().mockImplementation((query: string) => ({
        matches: query === '(prefers-reduced-motion: reduce)',
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      })),
    });

    renderWithTheme(<SkeletonLoader variant="card" />);
    const status = screen.getByRole('status');
    const shimmerBlock = status.querySelector('[aria-hidden="true"]');
    expect(shimmerBlock?.className).not.toContain('animate-shimmer');
    expect(shimmerBlock?.className).toContain('bg-gray-200');
  });
});
