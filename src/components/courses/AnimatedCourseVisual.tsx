import { lazy, Suspense } from 'react';
import { ACADEMY } from '../../data/academy';

const InteractiveCourseScene = lazy(() => import('./InteractiveCourseScene'));

interface AnimatedCourseVisualProps {
  src: string;
  alt: string;
  courseNumber: string;
  roleSummary: string;
  variant: 'ground' | 'cabin';
  className?: string;
}

/**
 * Interactive 3D animated course viewport for Ground Staff Management and
 * Cabin Crew Management. Lazy-loads the live Three.js scene with animated
 * interactive airport staff and passengers, falling back gracefully to the
 * high-resolution course visual during hydration or when WebGL is unavailable.
 */
export function AnimatedCourseVisual({
  src,
  alt,
  courseNumber,
  roleSummary,
  variant,
  className = 'h-[360px] sm:h-[400px] w-full',
}: AnimatedCourseVisualProps) {
  return (
    <Suspense
      fallback={
        <div className={`relative overflow-hidden bg-[#051428] ${className}`}>
          <img
            src={src}
            alt={alt}
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover object-center opacity-85"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'linear-gradient(to top, rgba(4,16,33,0.9) 0%, rgba(7,26,51,0.3) 50%, transparent 100%)',
            }}
          />
          <div className="pointer-events-none absolute inset-x-4 bottom-4 space-y-1">
            <p className="text-[11px] font-semibold tracking-[0.14em] uppercase text-[#F4DFAA]">
              Loading Interactive 3D Scene…
            </p>
            <p className="font-serif text-xs tracking-[0.14em] text-[#E5CD96]/90">
              {ACADEMY.name} · Course {courseNumber}
            </p>
          </div>
        </div>
      }
    >
      <InteractiveCourseScene
        variant={variant}
        courseNumber={courseNumber}
        roleSummary={roleSummary}
        fallbackSrc={src}
        alt={alt}
        className={className}
      />
    </Suspense>
  );
}
