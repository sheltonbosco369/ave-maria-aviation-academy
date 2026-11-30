import { useState } from 'react';
import { MEDIA } from '../../data/media';
import { ACADEMY } from '../../data/academy';

interface BrandMarkProps {
  compact?: boolean;
  tone?: 'dark' | 'light';
  showWordmark?: boolean;
}

/**
 * Displays the official Ave Maria Aviation Academy logo if placed at
 * `/public/assets/logo/official-logo.png`, preserving natural aspect ratio.
 * Falls back cleanly to a dignified typographic monogram frame without
 * inventing an alternative emblem or showing broken image frames.
 */
export function BrandMark({
  compact = false,
  tone = 'dark',
  showWordmark = true,
}: BrandMarkProps) {
  const [logoFailed, setLogoFailed] = useState(false);

  const wordmarkColor = tone === 'dark' ? 'text-[#F5F6F8]' : 'text-[#071A33]';

  return (
    <span className="inline-flex items-center gap-3 whitespace-nowrap shrink-0">
      <span
        className={`relative inline-flex items-center justify-center shrink-0 overflow-hidden rounded-full ring-1 ring-[#E5C167]/65 bg-[#071A33] shadow-sm ${
          compact ? 'h-9 w-9' : 'h-11 w-11'
        }`}
      >
        {!logoFailed ? (
          <img
            src={MEDIA.officialLogoPath}
            alt="Ave Maria Aviation Academy Official Logo"
            referrerPolicy="no-referrer"
            onError={() => setLogoFailed(true)}
            className="h-full w-full rounded-full object-cover scale-[1.03]"
          />
        ) : (
          <span
            aria-hidden="true"
            className="font-serif text-xs font-semibold tracking-wider text-[#E5CD96]"
          >
            AVE
          </span>
        )}
      </span>

      {showWordmark && (
        <span
          className={`font-serif font-semibold tracking-[0.08em] ${wordmarkColor} ${
            compact ? 'text-sm sm:text-base' : 'text-base sm:text-lg'
          }`}
        >
          {compact ? ACADEMY.shortName.toUpperCase() : ACADEMY.name}
        </span>
      )}
    </span>
  );
}

interface BrandedAviationPhotoProps {
  src: string;
  alt: string;
  caption?: string;
  className?: string;
  showCornerBrand?: boolean;
}

/**
 * Aviation image container with consistent navy/gold grading, resilient fallback,
 * and tasteful official academy logo & wordmark overlay.
 */
export function BrandedAviationPhoto({
  src,
  alt,
  caption,
  className = 'aspect-[4/3]',
  showCornerBrand = true,
}: BrandedAviationPhotoProps) {
  const [failed, setFailed] = useState(false);

  return (
    <div
      className={`relative overflow-hidden bg-[#0B203D] border border-[#C6A45B]/20 ${className}`}
    >
      {!failed ? (
        <img
          src={src}
          alt={alt}
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
        />
      ) : (
        <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#0B2242] to-[#071A33] p-6 text-center">
          <img
            src={MEDIA.officialLogoPath}
            alt="Ave Maria Aviation Academy Official Logo"
            referrerPolicy="no-referrer"
            className="h-14 w-14 rounded-full object-cover ring-1 ring-[#E5C167]/60"
          />
          <span className="mt-3 font-serif text-lg tracking-wider text-[#E5CD96]">
            {ACADEMY.name}
          </span>
          <span className="mt-1 text-xs text-[#F5F6F8]/65">{alt}</span>
        </div>
      )}

      {/* Subtle navy & gold editorial scrim */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'linear-gradient(to top, rgba(7,26,51,0.84) 0%, rgba(7,26,51,0.18) 45%, rgba(7,26,51,0.08) 100%)',
        }}
      />

      {showCornerBrand && (
        <div className="pointer-events-none absolute bottom-3.5 left-4 right-4 flex items-end justify-between gap-3">
          <span className="inline-flex items-center gap-2">
            <img
              src={MEDIA.officialLogoPath}
              alt=""
              aria-hidden="true"
              referrerPolicy="no-referrer"
              className="h-6 w-6 rounded-full object-cover ring-1 ring-[#E5C167]/70 shrink-0"
            />
            <span className="font-serif text-xs tracking-[0.16em] text-[#E5CD96]/95">
              {ACADEMY.name}
            </span>
          </span>
          {caption && (
            <span className="text-[11px] text-[#F5F6F8]/75 truncate max-w-[44%]">
              {caption}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
