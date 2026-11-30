import { useState } from 'react';
import { Check, Download, FileText, Loader2 } from 'lucide-react';
import { ACADEMY } from '../../data/academy';
import { MEDIA } from '../../data/media';
import { downloadCourseBrochurePdf } from '../../lib/brochurePdf';

interface BrochureSectionProps {
  onEnquire?: () => void;
}

export function BrochureSection({ onEnquire }: BrochureSectionProps) {
  const [status, setStatus] = useState<'idle' | 'generating' | 'done' | 'error'>('idle');

  const handleDownloadClick = async () => {
    if (status === 'generating') return;
    setStatus('generating');
    try {
      await downloadCourseBrochurePdf();
      setStatus('done');
      window.setTimeout(() => setStatus('idle'), 4000);
    } catch {
      setStatus('error');
      window.setTimeout(() => setStatus('idle'), 5000);
    }
  };

  return (
    <section className="bg-[#0B203D] border-y border-[#C6A45B]/20 py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          {/* Editorial Brochure Preview Card */}
          <div className="lg:col-span-5">
            <div className="relative mx-auto max-w-sm rounded-sm border border-[#C6A45B]/45 bg-[#071A33] p-8 shadow-2xl">
              <div className="border border-[#C6A45B]/25 p-6">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#E5CD96]">
                    Official Prospectus · 3 Pages
                  </p>
                  <img
                    src={MEDIA.officialLogoPath}
                    alt="Ave Maria Aviation Academy Official Logo"
                    referrerPolicy="no-referrer"
                    className="h-12 w-12 rounded-full object-cover ring-1 ring-[#E5C167]/70 shrink-0"
                  />
                </div>
                <h3 className="mt-4 font-serif text-2xl font-semibold leading-snug text-white">
                  {ACADEMY.name}
                </h3>
                <p className="mt-1 font-serif text-sm italic text-[#E5CD96]">
                  {ACADEMY.tagline}
                </p>
                <div className="my-5 h-px w-16 bg-[#C6A45B]/70" />
                <ul className="space-y-2 text-xs text-[#F5F6F8]/80">
                  <li>01. Ground Staff Management (12 Modules)</li>
                  <li>02. Cabin Crew Management (11 Modules)</li>
                  <li>03. English, German, MS Office &amp; Grooming</li>
                  <li>04. Founder&apos;s Message, Placements &amp; Admissions</li>
                </ul>
                <div className="mt-6 pt-4 border-t border-[#C6A45B]/20 flex items-center justify-between text-[11px] text-[#F5F6F8]/65">
                  <span>Colachel · Kanyakumari</span>
                  <span className="tabular-nums">{ACADEMY.phone.display}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Download Action Copy */}
          <div className="lg:col-span-7 space-y-6">
            <p className="text-xs font-semibold tracking-[0.18em] uppercase text-[#E5CD96]">
              Programme Brochure · PDF Edition
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold leading-tight text-white">
              Download the Official Course Brochure
            </h2>
            <p className="max-w-2xl text-base leading-relaxed text-[#F5F6F8]/80">
              Review the complete six-month training structure, module-by-module
              curricula for Ground Staff Management and Cabin Crew Management,
              included communication and grooming modules, verified Batch 2026
              placements, and admissions contact details in one navy-and-gold PDF.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                type="button"
                onClick={handleDownloadClick}
                disabled={status === 'generating'}
                className="inline-flex min-h-[46px] items-center gap-2.5 rounded-sm bg-[#C6A45B] px-6 py-3 text-xs font-semibold tracking-[0.14em] uppercase text-[#071A33] hover:bg-[#D8BA74] disabled:opacity-80 transition-colors whitespace-nowrap cursor-pointer"
              >
                {status === 'generating' ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Preparing Brochure PDF...</span>
                  </>
                ) : status === 'done' ? (
                  <>
                    <Check className="h-4 w-4" />
                    <span>Brochure Downloaded</span>
                  </>
                ) : (
                  <>
                    <Download className="h-4 w-4" />
                    <span>Download Course Brochure (PDF)</span>
                  </>
                )}
              </button>

              {onEnquire && (
                <button
                  type="button"
                  onClick={onEnquire}
                  className="inline-flex min-h-[46px] items-center gap-2 rounded-sm border border-[#C6A45B]/45 px-6 py-3 text-xs font-semibold tracking-[0.14em] uppercase text-[#E5CD96] hover:border-[#E5CD96] hover:text-white transition-colors whitespace-nowrap cursor-pointer"
                >
                  <FileText className="h-4 w-4" />
                  <span>{ACADEMY.feesLabel}</span>
                </button>
              )}
            </div>

            {status === 'error' && (
              <p className="text-xs text-[#F3D19C]">
                Could not start the automatic download. Please try again or reach us on WhatsApp at{' '}
                {ACADEMY.phone.display}.
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
