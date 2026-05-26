import { useState, type CSSProperties } from 'react';

interface LogoProps {
  size: 'small' | 'large';
}

const sizeStyles: Record<'small' | 'large', CSSProperties> = {
  small: { width: '140px', height: '40px' },
  large: { width: '280px', height: '80px' },
};

/**
 * Logo component for "Last Attempt" brand identity.
 * Renders an inline SVG with the brand name and a graphic mark (target/bullseye with arrow).
 * Supports 'small' (32-48px height for header) and 'large' (120px+ width for hero) sizes.
 * Falls back to text-only rendering if SVG fails.
 */
export function Logo({ size }: LogoProps) {
  const [svgError, setSvgError] = useState(false);
  const style = sizeStyles[size];
  const isSmall = size === 'small';

  if (svgError) {
    return (
      <span
        className={`font-bold ${isSmall ? 'text-lg' : 'text-4xl'}`}
        style={{
          color: 'var(--color-primary, #4f46e5)',
          fontFamily: 'var(--font-family, Inter, system-ui, sans-serif)',
        }}
        aria-label="Last Attempt"
        data-testid="logo-fallback"
      >
        Last Attempt
      </span>
    );
  }

  return (
    <span
      className="inline-flex items-center"
      aria-label="Last Attempt logo"
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 280 80"
        style={style}
        role="img"
        aria-labelledby="logo-title"
        className="shrink-0"
        onError={() => setSvgError(true)}
      >
        <title id="logo-title">Last Attempt</title>

        {/* Gradient definitions */}
        <defs>
          <linearGradient id="logoGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="var(--color-primary, #4f46e5)" />
            <stop offset="100%" stopColor="var(--color-secondary, #7c3aed)" />
          </linearGradient>
          <linearGradient id="logoAccentGradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="var(--color-accent, #f59e0b)" />
            <stop offset="100%" stopColor="#fbbf24" />
          </linearGradient>
        </defs>

        {/* Graphic mark - target/bullseye with arrow */}
        <circle cx="40" cy="40" r="34" fill="none" stroke="url(#logoGradient)" strokeWidth="3" opacity="0.5" />
        <circle cx="40" cy="40" r="22" fill="none" stroke="url(#logoGradient)" strokeWidth="3" opacity="0.7" />
        <circle cx="40" cy="40" r="10" fill="url(#logoGradient)" />

        {/* Arrow hitting the center */}
        <line
          x1="58"
          y1="14"
          x2="46"
          y2="34"
          stroke="url(#logoAccentGradient)"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <polygon points="42,38 50,30 46,40" fill="var(--color-accent, #f59e0b)" />

        {/* Brand text "Last Attempt" */}
        <text
          x="84"
          y="46"
          dominantBaseline="middle"
          textAnchor="start"
          fill="var(--color-text, #1e293b)"
          fontFamily="Inter, system-ui, sans-serif"
          fontWeight="700"
          fontSize="26"
          letterSpacing="0.5"
        >
          Last Attempt
        </text>

        {/* Subtle accent underline */}
        <line
          x1="84"
          y1="58"
          x2="240"
          y2="58"
          stroke="url(#logoAccentGradient)"
          strokeWidth="2.5"
          strokeLinecap="round"
          opacity="0.7"
        />
      </svg>
    </span>
  );
}
