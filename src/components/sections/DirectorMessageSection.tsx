import { useState } from 'react';
import { Quote, User } from 'lucide-react';
import { ACADEMY } from '../../data/academy';
import { MEDIA } from '../../data/media';

interface DirectorMessageSectionProps {
  tone?: 'light' | 'dark';
  sectionLabel?: string;
}

export function DirectorMessageSection({
  tone = 'light',
  sectionLabel,
}: DirectorMessageSectionProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const isDark = tone === 'dark';

  return (
    <section
      className={
        isDark
          ? 'reveal-section bg-[#0B203D] py-24 border-y border-[#C6A45B]/25 text-white'
          : 'reveal-section bg-[#F5F6F8] py-24 border-y border-[#071A33]/10 text-[#071A33]'
      }
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div
          className={
            isDark
              ? 'rounded-sm border border-[#C6A45B]/35 bg-[#071A33] p-8 sm:p-12 lg:p-14'
              : 'rounded-sm border border-[#C6A45B]/55 bg-white p-8 sm:p-12 lg:p-14'
          }
        >
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14 items-center">
            {/* Founder Executive Portrait Column */}
            <div className="lg:col-span-4 flex flex-col items-center text-center">
              <div className="group relative w-full max-w-[320px] rounded-sm bg-gradient-to-b from-[#0E274B] via-[#071A33] to-[#041022] p-2.5 border border-[#C6A45B]/85 shadow-[0_32px_64px_-22px_rgba(7,26,51,0.58)]">
                {/* Outer Royal Champagne-Gold Corner Accents */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-px -left-px h-5 w-5 border-t-2 border-l-2 border-[#F5DFAA]"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-px -right-px h-5 w-5 border-t-2 border-r-2 border-[#F5DFAA]"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-px -left-px h-5 w-5 border-b-2 border-l-2 border-[#F5DFAA]"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-px -right-px h-5 w-5 border-b-2 border-r-2 border-[#F5DFAA]"
                />

                <div className="relative w-full overflow-hidden rounded-[2px] border border-[#E5CD96]/55 bg-[#071A33] aspect-[4/5]">
                  {!imgFailed ? (
                    <>
                      <img
                        src={MEDIA.directorPortraitPath}
                        alt={`${ACADEMY.director}, ${ACADEMY.directorTitle} — ${ACADEMY.name}`}
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        onError={() => setImgFailed(true)}
                        className="h-full w-full object-cover object-top contrast-[1.04] saturate-[1.03] transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                      />
                      {/* Soft Studio Gallery Vignette & Warm Editorial Rim Blend */}
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0"
                        style={{
                          background:
                            'radial-gradient(circle at 50% 38%, rgba(255,248,232,0) 48%, rgba(7,26,51,0.22) 100%)',
                        }}
                      />
                      {/* Measured Bottom Midnight-Navy Signature Scrim */}
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-0 bottom-0 h-28"
                        style={{
                          background:
                            'linear-gradient(to top, rgba(4,16,33,0.88) 0%, rgba(7,26,51,0.38) 52%, transparent 100%)',
                        }}
                      />
                    </>
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center p-6 text-center text-[#E5CD96]">
                      <User className="h-10 w-10" />
                      <p className="mt-3 font-serif text-xl font-semibold text-white">
                        {ACADEMY.director}
                      </p>
                    </div>
                  )}

                  {/* Subtle Inner Hairline Gold Rim */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-2 border border-[#E5CD96]/30"
                  />

                  {/* Bottom Editorial Signature Bar & Official Academy Seal */}
                  <div className="pointer-events-none absolute inset-x-3.5 bottom-3 flex items-end justify-between gap-2 text-left">
                    <div className="min-w-0">
                      <p className="text-[9px] font-semibold tracking-[0.22em] uppercase text-[#F4DFAA] drop-shadow-[0_1px_4px_rgba(0,0,0,0.9)]">
                        {ACADEMY.directorTitle}
                      </p>
                      <p className="font-serif text-sm font-semibold tracking-wider text-white drop-shadow-[0_1px_4px_rgba(0,0,0,0.9)] truncate">
                        {ACADEMY.director}
                      </p>
                    </div>
                    <span className="h-10 w-10 overflow-hidden rounded-full border border-[#F4DFAA]/90 bg-[#071A33] shadow-[0_4px_14px_rgba(0,0,0,0.65)] shrink-0">
                      <img
                        src={MEDIA.officialLogoPath}
                        alt=""
                        aria-hidden="true"
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover scale-[1.03]"
                      />
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-6 space-y-1.5">
                <h3
                  className={`font-serif text-2xl font-semibold tracking-wide ${
                    isDark ? 'text-white' : 'text-[#071A33]'
                  }`}
                >
                  {ACADEMY.director.toUpperCase()}
                </h3>
                <div className="mx-auto h-px w-14 bg-gradient-to-r from-transparent via-[#C6A45B] to-transparent" />
                <p
                  className={`text-xs font-semibold tracking-[0.18em] uppercase ${
                    isDark ? 'text-[#E5CD96]' : 'text-[#9A7A38]'
                  }`}
                >
                  {ACADEMY.directorTitle}
                </p>
                <p
                  className={`text-xs ${
                    isDark ? 'text-[#F5F6F8]/65' : 'text-[#183B5B]/75'
                  }`}
                >
                  Ave Maria Aviation Academy
                </p>
              </div>
            </div>

            {/* Director Message Editorial Copy */}
            <div className="lg:col-span-8 space-y-6">
              <div className="flex items-center gap-2.5">
                <Quote
                  className={`h-4 w-4 shrink-0 ${
                    isDark ? 'text-[#E5CD96]' : 'text-[#9A7A38]'
                  }`}
                  aria-hidden="true"
                />
                <p
                  className={`text-xs font-semibold tracking-[0.2em] uppercase ${
                    isDark ? 'text-[#E5CD96]' : 'text-[#9A7A38]'
                  }`}
                >
                  {sectionLabel ?? ACADEMY.directorMessage.kicker}
                </p>
              </div>

              <h2
                className={`font-serif text-3xl sm:text-4xl font-semibold leading-[1.2] text-balance ${
                  isDark ? 'text-white' : 'text-[#071A33]'
                }`}
              >
                {ACADEMY.directorMessage.quoteHeadline}
              </h2>

              <div
                className={`space-y-4 text-base leading-relaxed ${
                  isDark ? 'text-[#F5F6F8]/82' : 'text-[#183B5B]'
                }`}
              >
                {ACADEMY.directorMessage.paragraphs.map((para, idx) => (
                  <p key={idx}>{para}</p>
                ))}
              </div>

              <div className="pt-3 flex items-center gap-4">
                <span className="h-[2px] w-12 bg-[#C6A45B]" aria-hidden="true" />
                <span
                  className={`text-xs font-semibold tracking-[0.2em] uppercase ${
                    isDark ? 'text-[#E5CD96]' : 'text-[#9A7A38]'
                  }`}
                >
                  {ACADEMY.tagline.toUpperCase()}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
