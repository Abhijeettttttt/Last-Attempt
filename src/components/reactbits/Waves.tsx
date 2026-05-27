import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useMediaQuery } from '@/hooks/useMediaQuery';

interface WavesProps {
  /** Number of wave layers (default: 3) */
  layers?: number;
  /** Base color for waves, uses CSS custom property (default: 'var(--color-primary)') */
  color?: string;
  /** Opacity of the wave container (default: 0.08) */
  opacity?: number;
  /** Additional className for the container */
  className?: string;
}

/**
 * Animated wave background component inspired by React Bits.
 * Renders layered wave shapes with parallax animation using CSS keyframes.
 * Respects reduced motion preferences and disables on mobile viewports.
 */
export function Waves({
  layers = 3,
  color = 'var(--color-primary)',
  opacity = 0.08,
  className = '',
}: WavesProps) {
  const prefersReducedMotion = useReducedMotion();
  const isMobile = useMediaQuery('(max-width: 767px)');

  const containerStyle: React.CSSProperties = {
    position: 'absolute',
    inset: 0,
    pointerEvents: 'none',
    zIndex: 0,
    opacity,
    overflow: 'hidden',
  };

  // Static gradient fallback for reduced motion or mobile
  if (prefersReducedMotion || isMobile) {
    return (
      <div
        className={className}
        style={containerStyle}
        aria-hidden="true"
        data-testid="waves-container"
        data-static="true"
      >
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: `linear-gradient(180deg, ${color} 0%, transparent 100%)`,
            opacity: 0.5,
          }}
        />
      </div>
    );
  }

  // Generate wave layers with different animation speeds
  const waveLayers = Array.from({ length: layers }, (_, i) => {
    const layerIndex = i + 1;
    // Each layer animates at a different speed for parallax effect
    const duration = 8 + i * 4; // 8s, 12s, 16s...
    const yOffset = 60 + i * 12; // Vertical position offset per layer
    const waveHeight = 20 + i * 5; // Wave amplitude varies per layer

    // Generate a sinusoidal clip-path polygon
    const points = generateWavePoints(waveHeight, yOffset, layerIndex);

    return (
      <div
        key={i}
        data-testid={`wave-layer-${i}`}
        style={{
          position: 'absolute',
          inset: 0,
          backgroundColor: color,
          clipPath: `polygon(${points})`,
          animation: `wave-drift-${layerIndex} ${duration}s ease-in-out infinite alternate`,
          opacity: 1 - i * 0.2, // Layers further back are slightly more transparent
        }}
      />
    );
  });

  // Generate keyframe styles for each layer
  const keyframeStyles = Array.from({ length: layers }, (_, i) => {
    const layerIndex = i + 1;
    const yOffset = 60 + i * 12;
    const waveHeight = 20 + i * 5;
    const shiftedPoints = generateWavePoints(waveHeight, yOffset - 5, layerIndex, Math.PI / 3);

    return `
      @keyframes wave-drift-${layerIndex} {
        0% {
          clip-path: polygon(${generateWavePoints(waveHeight, yOffset, layerIndex)});
        }
        100% {
          clip-path: polygon(${shiftedPoints});
        }
      }
    `;
  }).join('\n');

  return (
    <div
      className={className}
      style={containerStyle}
      aria-hidden="true"
      data-testid="waves-container"
    >
      <style>{keyframeStyles}</style>
      {waveLayers}
    </div>
  );
}

/**
 * Generates polygon points for a sinusoidal wave shape.
 * Creates a smooth wave across the full width with the bottom filled.
 */
function generateWavePoints(
  amplitude: number,
  baseY: number,
  layerIndex: number,
  phaseShift: number = 0,
): string {
  const numPoints = 20;
  const points: string[] = [];

  // Top wave edge
  for (let i = 0; i <= numPoints; i++) {
    const x = (i / numPoints) * 100;
    const angle = (i / numPoints) * Math.PI * 2 * (1 + layerIndex * 0.3) + phaseShift;
    const y = baseY + Math.sin(angle) * amplitude;
    points.push(`${x.toFixed(1)}% ${y.toFixed(1)}%`);
  }

  // Bottom corners to close the polygon
  points.push('100% 100%');
  points.push('0% 100%');

  return points.join(', ');
}

export default Waves;
