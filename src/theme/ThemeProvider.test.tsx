import { render, screen, act } from '@testing-library/react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { ThemeProvider, useTheme, defaultTheme } from './ThemeProvider';
import type { ThemeTokens } from './ThemeProvider';

function ThemeConsumer() {
  const { theme, prefersReducedMotion } = useTheme();
  return (
    <div>
      <span data-testid="primary-color">{theme.colors.primary}</span>
      <span data-testid="secondary-color">{theme.colors.secondary}</span>
      <span data-testid="accent-color">{theme.colors.accent}</span>
      <span data-testid="background-color">{theme.colors.background}</span>
      <span data-testid="surface-color">{theme.colors.surface}</span>
      <span data-testid="text-color">{theme.colors.text}</span>
      <span data-testid="body-size">{theme.typography.bodySize}</span>
      <span data-testid="heading-sizes">{theme.typography.headingSizes.join(',')}</span>
      <span data-testid="animation-duration">{theme.animation.duration}</span>
      <span data-testid="reduced-motion">{String(prefersReducedMotion)}</span>
      <span data-testid="color-count">{Object.keys(theme.colors).length}</span>
    </div>
  );
}

describe('ThemeProvider', () => {
  let matchMediaListeners: Map<string, ((event: MediaQueryListEvent) => void)[]>;
  let matchMediaMatches: Map<string, boolean>;

  beforeEach(() => {
    matchMediaListeners = new Map();
    matchMediaMatches = new Map();
    matchMediaMatches.set('(prefers-reduced-motion: reduce)', false);

    vi.stubGlobal('matchMedia', (query: string) => ({
      matches: matchMediaMatches.get(query) ?? false,
      media: query,
      addEventListener: (_event: string, handler: (event: MediaQueryListEvent) => void) => {
        const listeners = matchMediaListeners.get(query) ?? [];
        listeners.push(handler);
        matchMediaListeners.set(query, listeners);
      },
      removeEventListener: (_event: string, handler: (event: MediaQueryListEvent) => void) => {
        const listeners = matchMediaListeners.get(query) ?? [];
        matchMediaListeners.set(query, listeners.filter(l => l !== handler));
      },
    }));

    // Clear inline styles between tests
    document.documentElement.removeAttribute('style');
  });

  it('provides default theme tokens via context', () => {
    render(
      <ThemeProvider>
        <ThemeConsumer />
      </ThemeProvider>
    );

    expect(screen.getByTestId('primary-color')).toHaveTextContent(defaultTheme.colors.primary);
    expect(screen.getByTestId('secondary-color')).toHaveTextContent(defaultTheme.colors.secondary);
    expect(screen.getByTestId('accent-color')).toHaveTextContent(defaultTheme.colors.accent);
    expect(screen.getByTestId('background-color')).toHaveTextContent(defaultTheme.colors.background);
    expect(screen.getByTestId('surface-color')).toHaveTextContent(defaultTheme.colors.surface);
    expect(screen.getByTestId('text-color')).toHaveTextContent(defaultTheme.colors.text);
  });

  it('color palette uses exactly 6 colors', () => {
    render(
      <ThemeProvider>
        <ThemeConsumer />
      </ThemeProvider>
    );

    expect(screen.getByTestId('color-count')).toHaveTextContent('6');
  });

  it('sets CSS custom properties on document root', () => {
    render(
      <ThemeProvider>
        <ThemeConsumer />
      </ThemeProvider>
    );

    const root = document.documentElement;
    expect(root.style.getPropertyValue('--color-primary')).toBe(defaultTheme.colors.primary);
    expect(root.style.getPropertyValue('--color-secondary')).toBe(defaultTheme.colors.secondary);
    expect(root.style.getPropertyValue('--color-accent')).toBe(defaultTheme.colors.accent);
    expect(root.style.getPropertyValue('--color-background')).toBe(defaultTheme.colors.background);
    expect(root.style.getPropertyValue('--color-surface')).toBe(defaultTheme.colors.surface);
    expect(root.style.getPropertyValue('--color-text')).toBe(defaultTheme.colors.text);
  });

  it('sets spacing CSS custom properties', () => {
    render(
      <ThemeProvider>
        <ThemeConsumer />
      </ThemeProvider>
    );

    const root = document.documentElement;
    expect(root.style.getPropertyValue('--spacing-xs')).toBe('0.25rem');
    expect(root.style.getPropertyValue('--spacing-md')).toBe('1rem');
    expect(root.style.getPropertyValue('--spacing-xl')).toBe('2rem');
  });

  it('sets typography CSS custom properties', () => {
    render(
      <ThemeProvider>
        <ThemeConsumer />
      </ThemeProvider>
    );

    const root = document.documentElement;
    expect(root.style.getPropertyValue('--font-body-size')).toBe('16px');
    expect(root.style.getPropertyValue('--font-heading-lg')).toBe('48px');
    expect(root.style.getPropertyValue('--font-heading-md')).toBe('32px');
    expect(root.style.getPropertyValue('--font-heading-sm')).toBe('24px');
    expect(root.style.getPropertyValue('--font-family')).toBe(defaultTheme.typography.fontFamily);
  });

  it('sets animation CSS custom properties', () => {
    render(
      <ThemeProvider>
        <ThemeConsumer />
      </ThemeProvider>
    );

    const root = document.documentElement;
    expect(root.style.getPropertyValue('--animation-duration')).toBe('200ms');
    expect(root.style.getPropertyValue('--animation-easing')).toBe('cubic-bezier(0.4, 0, 0.2, 1)');
  });

  it('sets shadow CSS custom properties', () => {
    render(
      <ThemeProvider>
        <ThemeConsumer />
      </ThemeProvider>
    );

    const root = document.documentElement;
    expect(root.style.getPropertyValue('--shadow-soft')).toBe(defaultTheme.shadows.soft);
    expect(root.style.getPropertyValue('--shadow-medium')).toBe(defaultTheme.shadows.medium);
    expect(root.style.getPropertyValue('--shadow-strong')).toBe(defaultTheme.shadows.strong);
    expect(root.style.getPropertyValue('--shadow-glow')).toBe(defaultTheme.shadows.glow);
  });

  it('detects prefers-reduced-motion initially', () => {
    matchMediaMatches.set('(prefers-reduced-motion: reduce)', true);

    render(
      <ThemeProvider>
        <ThemeConsumer />
      </ThemeProvider>
    );

    expect(screen.getByTestId('reduced-motion')).toHaveTextContent('true');
  });

  it('sets animation duration to 0ms when reduced motion is preferred', () => {
    matchMediaMatches.set('(prefers-reduced-motion: reduce)', true);

    render(
      <ThemeProvider>
        <ThemeConsumer />
      </ThemeProvider>
    );

    const root = document.documentElement;
    expect(root.style.getPropertyValue('--animation-duration')).toBe('0ms');
  });

  it('responds to reduced-motion preference changes', () => {
    render(
      <ThemeProvider>
        <ThemeConsumer />
      </ThemeProvider>
    );

    expect(screen.getByTestId('reduced-motion')).toHaveTextContent('false');

    const listeners = matchMediaListeners.get('(prefers-reduced-motion: reduce)') ?? [];
    act(() => {
      for (const listener of listeners) {
        listener({ matches: true } as MediaQueryListEvent);
      }
    });

    expect(screen.getByTestId('reduced-motion')).toHaveTextContent('true');
    expect(document.documentElement.style.getPropertyValue('--animation-duration')).toBe('0ms');
  });

  it('accepts a custom theme', () => {
    const customTheme: ThemeTokens = {
      colors: {
        primary: '#ff0000',
        secondary: '#00ff00',
        accent: '#0000ff',
        background: '#111111',
        surface: '#222222',
        text: '#ffffff',
      },
      spacing: {
        sm: '0.5rem',
        md: '1rem',
        lg: '2rem',
      },
      typography: {
        bodySize: '18px',
        headingSizes: ['56px', '40px', '28px'],
        fontFamily: 'Georgia, serif',
      },
      animation: {
        duration: '250ms',
        easing: 'ease-in-out',
      },
      shadows: {
        soft: '0 1px 4px rgba(0,0,0,0.1)',
      },
    };

    render(
      <ThemeProvider theme={customTheme}>
        <ThemeConsumer />
      </ThemeProvider>
    );

    expect(screen.getByTestId('primary-color')).toHaveTextContent('#ff0000');
    expect(screen.getByTestId('body-size')).toHaveTextContent('18px');

    const root = document.documentElement;
    expect(root.style.getPropertyValue('--color-primary')).toBe('#ff0000');
    expect(root.style.getPropertyValue('--font-body-size')).toBe('18px');
    expect(root.style.getPropertyValue('--animation-duration')).toBe('250ms');
  });

  it('body text size is at least 16px', () => {
    render(
      <ThemeProvider>
        <ThemeConsumer />
      </ThemeProvider>
    );

    const bodySize = parseInt(defaultTheme.typography.bodySize, 10);
    expect(bodySize).toBeGreaterThanOrEqual(16);
  });

  it('animation duration is between 150ms and 300ms', () => {
    render(
      <ThemeProvider>
        <ThemeConsumer />
      </ThemeProvider>
    );

    const duration = parseInt(defaultTheme.animation.duration, 10);
    expect(duration).toBeGreaterThanOrEqual(150);
    expect(duration).toBeLessThanOrEqual(300);
  });

  it('provides exactly 3 heading size levels', () => {
    render(
      <ThemeProvider>
        <ThemeConsumer />
      </ThemeProvider>
    );

    expect(screen.getByTestId('heading-sizes')).toHaveTextContent('48px,32px,24px');
    expect(defaultTheme.typography.headingSizes).toHaveLength(3);
  });
});
