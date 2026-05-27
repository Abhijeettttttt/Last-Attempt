import { useCallback, useRef, useState } from 'react';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useMediaQuery } from '@/hooks/useMediaQuery';

export interface TiltedCardProps {
  /** Content to wrap with tilt effect */
  children: React.ReactNode;
  /** Maximum tilt angle in degrees (default: 8) */
  maxTilt?: number;
  /** Perspective distance in px (default: 1000) */
  perspective?: number;
  /** Transition speed for reset in ms (default: 300) */
  resetSpeed?: number;
  /** Additional className for the wrapper */
  className?: string;
}

/**
 * A 3D tilt card effect component inspired by React Bits TiltedCard.
 * Tracks pointer position and applies CSS 3D transforms for an interactive tilt effect.
 * Respects reduced motion preferences and disables on mobile viewports.
 */
export function TiltedCard({
  children,
  maxTilt = 8,
  perspective = 1000,
  resetSpeed = 300,
  className = '',
}: TiltedCardProps) {
  const prefersReducedMotion = useReducedMotion();
  const isMobile = useMediaQuery('(max-width: 767px)');

  const wrapperRef = useRef<HTMLDivElement>(null);
  const [transform, setTransform] = useState('rotateX(0deg) rotateY(0deg)');
  const [transition, setTransition] = useState('');

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      const el = wrapperRef.current;
      if (!el) return;

      const rect = el.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;

      const x = e.clientX - centerX;
      const y = e.clientY - centerY;

      const rotateX = -((y / (rect.height / 2)) * maxTilt);
      const rotateY = (x / (rect.width / 2)) * maxTilt;

      setTransform(`rotateX(${rotateX}deg) rotateY(${rotateY}deg)`);
      setTransition('none');
    },
    [maxTilt]
  );

  const handlePointerLeave = useCallback(() => {
    setTransform('rotateX(0deg) rotateY(0deg)');
    setTransition(`transform ${resetSpeed}ms ease-out`);
  }, [resetSpeed]);

  // If reduced motion is preferred or on mobile, render children plain
  if (prefersReducedMotion || isMobile) {
    return <div className={className}>{children}</div>;
  }

  return (
    <div
      ref={wrapperRef}
      className={className}
      style={{
        transformStyle: 'preserve-3d',
        perspective: `${perspective}px`,
        transform,
        transition,
      }}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      {children}
    </div>
  );
}
