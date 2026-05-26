import { useTheme } from '../theme/ThemeProvider';

interface SkeletonLoaderProps {
  variant: 'card' | 'detail' | 'list';
}

function ShimmerBlock({ className }: { className?: string }) {
  const { prefersReducedMotion } = useTheme();

  const shimmerClasses = prefersReducedMotion
    ? 'bg-gray-200'
    : 'bg-gradient-to-r from-gray-200 via-gray-100 to-gray-200 bg-[length:200%_100%] animate-shimmer';

  return (
    <div
      className={`rounded ${shimmerClasses} ${className ?? ''}`}
      aria-hidden="true"
    />
  );
}

function CardSkeleton() {
  return (
    <div className="rounded-lg border border-gray-100 p-4 shadow-soft space-y-3">
      <ShimmerBlock className="h-5 w-3/4" />
      <ShimmerBlock className="h-4 w-1/2" />
      <ShimmerBlock className="h-4 w-2/3" />
      <div className="flex gap-2 pt-2">
        <ShimmerBlock className="h-6 w-16 rounded-full" />
        <ShimmerBlock className="h-6 w-20 rounded-full" />
      </div>
    </div>
  );
}

function DetailSkeleton() {
  return (
    <div className="space-y-6">
      {/* Breadcrumb */}
      <div className="flex gap-2">
        <ShimmerBlock className="h-4 w-12" />
        <ShimmerBlock className="h-4 w-24" />
        <ShimmerBlock className="h-4 w-32" />
      </div>
      {/* Title */}
      <ShimmerBlock className="h-8 w-2/3" />
      {/* Subtitle */}
      <ShimmerBlock className="h-5 w-1/3" />
      {/* Content blocks */}
      <div className="space-y-4 pt-4">
        <ShimmerBlock className="h-4 w-full" />
        <ShimmerBlock className="h-4 w-5/6" />
        <ShimmerBlock className="h-4 w-4/5" />
        <ShimmerBlock className="h-4 w-full" />
        <ShimmerBlock className="h-4 w-3/4" />
      </div>
      {/* Chart placeholder */}
      <ShimmerBlock className="h-48 w-full rounded-lg" />
    </div>
  );
}

function ListSkeleton() {
  return (
    <div className="space-y-3">
      {[1, 2, 3, 4, 5].map((i) => (
        <div key={i} className="flex items-center gap-4 p-3 rounded-lg border border-gray-100">
          <ShimmerBlock className="h-10 w-10 rounded-full shrink-0" />
          <div className="flex-1 space-y-2">
            <ShimmerBlock className="h-4 w-3/4" />
            <ShimmerBlock className="h-3 w-1/2" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function SkeletonLoader({ variant }: SkeletonLoaderProps) {
  return (
    <div role="status" aria-label="Loading content" className="animate-fade-in">
      {variant === 'card' && <CardSkeleton />}
      {variant === 'detail' && <DetailSkeleton />}
      {variant === 'list' && <ListSkeleton />}
      <span className="sr-only">Loading...</span>
    </div>
  );
}
