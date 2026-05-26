import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

export interface ThemeTokens {
  colors: {
    primary: string;
    secondary: string;
    accent: string;
    background: string;
    surface: string;
    text: string;
  };
  spacing: Record<string, string>;
  typography: {
    bodySize: string;
    headingSizes: [string, string, string];
    fontFamily: string;
  };
  animation: {
    duration: string;
    easing: string;
  };
  shadows: Record<string, string>;
}

export const defaultTheme: ThemeTokens = {
  colors: {
    primary: '#4f46e5',
    secondary: '#7c3aed',
    accent: '#f59e0b',
    background: '#f8fafc',
    surface: '#ffffff',
    text: '#1e293b',
  },
  spacing: {
    xs: '0.25rem',
    sm: '0.5rem',
    md: '1rem',
    lg: '1.5rem',
    xl: '2rem',
    '2xl': '3rem',
    '3xl': '4rem',
  },
  typography: {
    bodySize: '16px',
    headingSizes: ['48px', '32px', '24px'],
    fontFamily: 'Inter, system-ui, -apple-system, sans-serif',
  },
  animation: {
    duration: '200ms',
    easing: 'cubic-bezier(0.4, 0, 0.2, 1)',
  },
  shadows: {
    soft: '0 2px 8px rgba(0, 0, 0, 0.08)',
    medium: '0 4px 16px rgba(0, 0, 0, 0.12)',
    strong: '0 8px 32px rgba(0, 0, 0, 0.16)',
    glow: '0 0 20px rgba(79, 70, 229, 0.3)',
  },
};

interface ThemeContextValue {
  theme: ThemeTokens;
  prefersReducedMotion: boolean;
}

const ThemeContext = createContext<ThemeContextValue>({
  theme: defaultTheme,
  prefersReducedMotion: false,
});

export function useTheme(): ThemeContextValue {
  return useContext(ThemeContext);
}

function applyThemeToDocument(theme: ThemeTokens, prefersReducedMotion: boolean): void {
  const root = document.documentElement;

  // Colors
  root.style.setProperty('--color-primary', theme.colors.primary);
  root.style.setProperty('--color-secondary', theme.colors.secondary);
  root.style.setProperty('--color-accent', theme.colors.accent);
  root.style.setProperty('--color-background', theme.colors.background);
  root.style.setProperty('--color-surface', theme.colors.surface);
  root.style.setProperty('--color-text', theme.colors.text);

  // Spacing
  for (const [key, value] of Object.entries(theme.spacing)) {
    root.style.setProperty(`--spacing-${key}`, value);
  }

  // Typography
  root.style.setProperty('--font-body-size', theme.typography.bodySize);
  root.style.setProperty('--font-heading-lg', theme.typography.headingSizes[0]);
  root.style.setProperty('--font-heading-md', theme.typography.headingSizes[1]);
  root.style.setProperty('--font-heading-sm', theme.typography.headingSizes[2]);
  root.style.setProperty('--font-family', theme.typography.fontFamily);

  // Animation
  root.style.setProperty(
    '--animation-duration',
    prefersReducedMotion ? '0ms' : theme.animation.duration
  );
  root.style.setProperty('--animation-easing', theme.animation.easing);

  // Shadows
  for (const [key, value] of Object.entries(theme.shadows)) {
    root.style.setProperty(`--shadow-${key}`, value);
  }
}

interface ThemeProviderProps {
  children: ReactNode;
  theme?: ThemeTokens;
}

export function ThemeProvider({ children, theme = defaultTheme }: ThemeProviderProps) {
  const [prefersReducedMotion, setPrefersReducedMotion] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

    const handleChange = (event: MediaQueryListEvent) => {
      setPrefersReducedMotion(event.matches);
    };

    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  useEffect(() => {
    applyThemeToDocument(theme, prefersReducedMotion);
  }, [theme, prefersReducedMotion]);

  return (
    <ThemeContext.Provider value={{ theme, prefersReducedMotion }}>
      {children}
    </ThemeContext.Provider>
  );
}
