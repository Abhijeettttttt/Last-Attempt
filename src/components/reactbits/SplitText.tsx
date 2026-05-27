import type { ElementType } from 'react';
import { useMemo } from 'react';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useMediaQuery } from '@/hooks/useMediaQuery';

export interface SplitTextProps {
  /** The text content to animate */
  text: string;
  /** Split by 'chars' or 'words' (default: 'words') */
  splitBy?: 'chars' | 'words';
  /** Total animation duration in ms (default: 1200) */
  duration?: number;
  /** Stagger delay between items in ms (default: 50) */
  stagger?: number;
  /** HTML tag to render (default: 'p') */
  as?: ElementType;
  /** Additional className */
  className?: string;
}

const KEYFRAMES_ID = 'split-text-keyframes';

/**
 * SplitText — React Bits inspired text animation component.
 *
 * Splits text into individual <span> elements (by words or characters) and
 * applies a staggered fade-in + translateY animation to each one.
 *
 * Respects prefers-reduced-motion and disables animation on mobile (<768px).
 */
export function SplitText({
  text,
  splitBy = 'words',
  duration = 1200,
  stagger = 50,
  as: Tag = 'p',
  className,
}: SplitTextProps) {
  const prefersReducedMotion = useReducedMotion();
  const isMobile = useMediaQuery('(max-width: 767px)');

  const items = useMemo(() => {
    if (splitBy === 'chars') {
      return text.split('');
    }
    return text.split(/\s+/).filter(Boolean);
  }, [text, splitBy]);

  // Calculate per-item animation duration so the last item finishes at `duration`
  const itemCount = items.length;
  const totalStaggerTime = Math.max(0, (itemCount - 1) * stagger);
  const itemDuration = Math.max(0, duration - totalStaggerTime);

  // If reduced motion or mobile, render plain text without animation
  if (prefersReducedMotion || isMobile) {
    return <Tag className={className}>{text}</Tag>;
  }

  return (
    <Tag className={className}>
      <style
        dangerouslySetInnerHTML={{
          __html: `
@keyframes splitTextReveal {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}`,
        }}
        {...({ id: KEYFRAMES_ID } as Record<string, string>)}
      />
      {items.map((item, index) => (
        <span
          key={index}
          style={{
            display: 'inline-block',
            opacity: 0,
            animation: `splitTextReveal ${itemDuration}ms ease forwards`,
            animationDelay: `${index * stagger}ms`,
          }}
          aria-hidden="true"
        >
          {splitBy === 'words' && index < itemCount - 1 ? `${item}\u00A0` : item}
        </span>
      ))}
      {/* Screen reader accessible text */}
      <span className="sr-only">{text}</span>
    </Tag>
  );
}
