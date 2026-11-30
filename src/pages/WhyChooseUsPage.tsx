import { ArrowRight, Award, Check } from 'lucide-react';
import { ACADEMY } from '../data/academy';
import { SUPPORTING_MODULES, WHY_CHOOSE_STRENGTHS } from '../data/courses';
import { MEDIA } from '../data/media';
import { BrandedAviationPhoto } from '../components/branding/BrandMark';
import { AdmissionsCtaBand } from '../components/layout/AdmissionsCtaBand';

interface WhyChooseUsPageProps {
  onNavigate: (path: string) => void;
}

const TWELVE_PILLARS = [
  'Comprehensive six-month training',
  'Aviation-focused learning',
  'Experienced trainers',
  'Communication development',
  'Computer training',
  'Language development',
  'Personality development',
  'Professional grooming',
  'Interview preparation',
  'Career guidance',
  'Placement assistance',
  'Student success achievements',
];

export function WhyChooseUsPage({ onNavigate }: WhyChooseUsPageProps) {
  return (
    <div>
      {/* Header */}
      <section className="bg-[#071A33] border-b border-[#C6A45B]/20 py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl space-y-4">
            <p className="text-xs font-semibold tracking-[0.2em] uppercase text-[#E5CD96]">
              Why Choose Us · {ACADEMY.name}
            </p>
            <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-semibold leading-tight text-white">
              BUILD YOUR CONFIDENCE. DEVELOP YOUR SKILLS. PURSUE YOUR DREAMS.
            </h1>
            <p className="text-base sm:text-lg leading-relaxed text-[#F5F6F8]/80">
              Located in Colachel, Kanyakumari District, Ave Maria Aviation Academy
              combines structured aviation coursework with communication, language,
              digital, and grooming development over six focused months.
            </p>
          </div>
        </div>
      </section>

      {/* Core Strengths Checklist + Visual */}
      <section className="bg-[#F5F6F8] text-[#071A33] py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 items-center">
            <div className="lg:col-span-6 space-y-6">
              <p className="text-xs font-semibold tracking-[0.2em] uppercase text-[#9A7A38]">
                Twelve Pillars of Academy Readiness
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#071A33]">
                Every Strength Focused on Career Readiness
              </h2>
              <div className="h-px w-20 bg-[#C6A45B]" />

              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3.5 text-sm sm:text-base text-[#071A33]">
                {TWELVE_PILLARS.map((pillar) => (
                  <li key={pillar} className="flex items-start gap-2.5">
                    <Check className="h-4 w-4 text-[#C6A45B] mt-1 shrink-0" />
                    <span className="capitalize">{pillar}</span>
                  </li>
                ))}
              </ul>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => onNavigate('/courses')}
                  className="inline-flex min-h-[46px] items-center gap-2 rounded-sm bg-[#071A33] px-6 py-3 text-xs font-semibold tracking-[0.14em] uppercase text-[#E5CD96] hover:bg-[#183B5B] transition-colors whitespace-nowrap cursor-pointer"
                >
                  <span>Explore Our Six-Month Courses</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="lg:col-span-6 group">
              <BrandedAviationPhoto
                src={MEDIA.cabinCrewEditorial}
                alt="Commercial cabin environment reflecting professional aviation training standards"
                caption="Professional Aviation Standards"
                className="aspect-[4/3] w-full rounded-sm"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Detailed Strengths Grid */}
      <section className="bg-[#071A33] py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl space-y-3 mb-12">
            <p className="text-xs font-semibold tracking-[0.2em] uppercase text-[#E5CD96]">
              Structured Development
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-white">
              How Our Six-Month Programme Prepares You
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {WHY_CHOOSE_STRENGTHS.map((strength) => (
              <div
                key={strength.number}
                className="rounded-sm border border-[#C6A45B]/25 bg-[#0B203D] p-7 space-y-3"
              >
                <span className="text-xs font-semibold tracking-widest text-[#C6A45B] tabular-nums">
                  {strength.number}
                </span>
                <h3 className="font-serif text-2xl font-semibold text-white">
                  {strength.title}
                </h3>
                <p className="text-sm leading-relaxed text-[#F5F6F8]/75">
                  {strength.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Placement Milestone Highlight */}
      <section className="bg-[#0B203D] border-y border-[#C6A45B]/25 py-20">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-sm border border-[#C6A45B]/50 bg-[#071A33] p-8 sm:p-12 text-center space-y-5">
            <div className="inline-flex items-center justify-center gap-2.5 text-[#E5CD96]">
              <Award className="h-6 w-6" />
              <span className="text-xs font-semibold tracking-[0.2em] uppercase">
                Student Success Achievement
              </span>
            </div>
            <h2 className="font-serif text-3xl sm:text-5xl font-semibold text-[#E5CD96]">
              {ACADEMY.placement.banner}
            </h2>
            <p className="mx-auto max-w-2xl text-base sm:text-lg leading-relaxed text-[#F5F6F8]/90">
              {ACADEMY.placement.supportingMessage}
            </p>
            <p className="mx-auto max-w-2xl text-xs leading-relaxed text-[#F5F6F8]/65">
              {ACADEMY.placement.distinctionNote}
            </p>
            <div className="pt-2 flex flex-wrap justify-center gap-3 text-xs text-[#E5CD96]/85">
              {SUPPORTING_MODULES.map((m, idx) => (
                <span key={m.number}>
                  {m.title}
                  {idx < SUPPORTING_MODULES.length - 1 && (
                    <span className="ml-3 text-[#C6A45B]">·</span>
                  )}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      <AdmissionsCtaBand onEnquire={() => onNavigate('/contact')} />
    </div>
  );
}
