import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ErrorBoundary, ErrorBanner } from './ErrorBoundary';

// Suppress console.error during error boundary tests
beforeEach(() => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
});

function ThrowingComponent({ shouldThrow }: { shouldThrow: boolean }) {
  if (shouldThrow) {
    throw new Error('Test render error');
  }
  return <div>Content rendered successfully</div>;
}

describe('ErrorBoundary', () => {
  it('renders children when no error occurs', () => {
    render(
      <ErrorBoundary>
        <div>Child content</div>
      </ErrorBoundary>
    );

    expect(screen.getByText('Child content')).toBeInTheDocument();
  });

  it('displays fallback UI when a child component throws', () => {
    render(
      <ErrorBoundary sectionName="Syllabus">
        <ThrowingComponent shouldThrow={true} />
      </ErrorBoundary>
    );

    expect(screen.getByRole('alert')).toBeInTheDocument();
    expect(screen.getByText('Unable to load Syllabus')).toBeInTheDocument();
  });

  it('displays generic message when no sectionName is provided', () => {
    render(
      <ErrorBoundary>
        <ThrowingComponent shouldThrow={true} />
      </ErrorBoundary>
    );

    expect(screen.getByText('Something went wrong')).toBeInTheDocument();
  });

  it('renders custom fallback when provided', () => {
    render(
      <ErrorBoundary fallback={<div>Custom fallback</div>}>
        <ThrowingComponent shouldThrow={true} />
      </ErrorBoundary>
    );

    expect(screen.getByText('Custom fallback')).toBeInTheDocument();
  });

  it('resets error state when Try again button is clicked', () => {
    const { rerender } = render(
      <ErrorBoundary sectionName="Test">
        <ThrowingComponent shouldThrow={true} />
      </ErrorBoundary>
    );

    expect(screen.getByRole('alert')).toBeInTheDocument();

    // Re-render with non-throwing component before clicking retry
    rerender(
      <ErrorBoundary sectionName="Test">
        <ThrowingComponent shouldThrow={false} />
      </ErrorBoundary>
    );

    fireEvent.click(screen.getByText('Try again'));

    expect(screen.getByText('Content rendered successfully')).toBeInTheDocument();
  });

  it('logs error to console with section name', () => {
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    render(
      <ErrorBoundary sectionName="PassChance">
        <ThrowingComponent shouldThrow={true} />
      </ErrorBoundary>
    );

    expect(consoleSpy).toHaveBeenCalledWith(
      expect.stringContaining('[ErrorBoundary] Error in PassChance:'),
      expect.any(Error),
      expect.any(Object)
    );
  });
});

describe('ErrorBanner', () => {
  it('renders with default message', () => {
    render(<ErrorBanner onRetry={() => {}} />);

    expect(screen.getByRole('alert')).toBeInTheDocument();
    expect(
      screen.getByText('Failed to load data. Please try again.')
    ).toBeInTheDocument();
  });

  it('renders with custom message', () => {
    render(<ErrorBanner message="Network error occurred" onRetry={() => {}} />);

    expect(screen.getByText('Network error occurred')).toBeInTheDocument();
  });

  it('calls onRetry when Retry button is clicked', () => {
    const onRetry = vi.fn();
    render(<ErrorBanner onRetry={onRetry} />);

    fireEvent.click(screen.getByText('Retry'));

    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it('has accessible role alert', () => {
    render(<ErrorBanner onRetry={() => {}} />);

    expect(screen.getByRole('alert')).toBeInTheDocument();
  });
});
