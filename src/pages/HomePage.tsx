import { Suspense, lazy, useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowRight,
  Award,
  BookOpen,
  Check,
  Globe,
  Monitor,
  Plane,
  Sparkles,
  Star,
} from 'lucide-react';
import { ACADEMY, PLACED_STUDENTS } from '../data/academy';
import {
  FLAGSHIP_COURSES,
  SUPPORTING_MODULES,
  WHY_CHOOSE_STRENGTHS,
} from '../data/courses';
import { MEDIA } from '../data/media';
import { BrandMark, BrandedAviationPhoto } from '../components/branding/BrandMark';
import { AnimatedCourseVisual } from '../components/courses/AnimatedCourseVisual';
import { GalleryGrid } from '../components/gallery/GalleryGrid';
import { BrochureSection } from '../components/courses/BrochureSection';
import { AdmissionsCtaBand } from '../components/layout/AdmissionsCtaBand';
import { DirectorMessageSection } from '../components/sections/DirectorMessageSection';
import { AcademyFilmsSection } from '../components/sections/AcademyFilmsSection';
import { useReducedMotion } from '../lib/webgl';

gsap.registerPlugin(ScrollTrigger);

// Dynamic lazy imports so heavy Three.js 3D components never block initial paint
const HeroAircraftScene = lazy(() =>
  import('../components/aircraft/HeroAircraftScene').then((m) => ({
    default: m.HeroAircraftScene,
  })),
);
const InteractiveAircraftViewer = lazy(() =>
  import('../components/aircraft/InteractiveAircraftViewer').then((m) => ({
    default: m.InteractiveAircraftViewer,
  })),
);

interface HomePageProps {
  onNavigate: (path: string) => void;
}

const MODULE_ICONS = [BookOpen, Globe, Monitor, Sparkles];

export function HomePage({ onNavigate }: HomePageProps) {
  const pageRef = useRef<HTMLDivElement | null>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion || !pageRef.current) return;
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>('.reveal-section').forEach((section) => {
        gsap.fromTo(
          section,
          { opacity: 0.01, y: 24 },
          {
            opacity: 1,
            y: 0,
            duration: 0.75,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: section,
              start: 'top 86%',
              once: true,
            },
          },
        );
      });
    }, pageRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <div ref={pageRef}>
      {/* SECTION 1: FULL-SCREEN CINEMATIC 3D AVIATION HERO */}
      <section
        id="hero-flight-section"
        className="relative flex min-h-[90vh] items-center overflow-hidden bg-[#071A33]"
      >
        <Suspense
          fallback={
            <div className="absolute inset-0">
              <img
                src={MEDIA.heroBackdrop}
                alt=""
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover opacity-80"
              />
              <div className="absolute inset-0 bg-[#071A33]/65" />
            </div>
          }
        >
          <HeroAircraftScene />
        </Suspense>

        <div className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-20 lg:py-28">
          <div className="max-w-2xl space-y-6">
            <div className="inline-flex items-center gap-3">
              <BrandMark tone="dark" showWordmark={false} />
              <span className="text-xs sm:text-sm font-semibold tracking-[0.22em] uppercase text-[#E5CD96]">
                {ACADEMY.name}
              </span>
            </div>

            <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-semibold leading-[1.08] tracking-tight text-white">
              YOUR DREAM. <span className="gold-text-gradient">YOUR WINGS.</span>{' '}
              YOUR FUTURE.
            </h1>

            <p className="font-serif text-2xl sm:text-3xl italic text-[#E5CD96]">
              {ACADEMY.tagline}
            </p>

            <p className="max-w-xl text-base sm:text-lg leading-relaxed text-[#F5F6F8]/88">
              {ACADEMY.heroDescription}
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => onNavigate('/courses')}
                className="inline-flex min-h-[48px] items-center gap-2.5 rounded-sm bg-[#C6A45B] px-7 py-3.5 text-xs font-semibold tracking-[0.14em] uppercase text-[#071A33] hover:bg-[#D8BA74] transition-colors whitespace-nowrap cursor-pointer"
              >
                <span>Explore Our Courses</span>
                <ArrowRight className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={() => onNavigate('/contact')}
                className="inline-flex min-h-[48px] items-center gap-2 rounded-sm border border-[#C6A45B]/55 bg-[#071A33]/75 px-7 py-3.5 text-xs font-semibold tracking-[0.14em] uppercase text-[#E5CD96] hover:border-[#E5CD96] hover:text-white transition-colors whitespace-nowrap cursor-pointer"
              >
                <span>Enquire Now</span>
              </button>
            </div>

            <div className="pt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#F5F6F8]/70">
              <span>Colachel, Kanyakumari District</span>
              <span aria-hidden="true">·</span>
              <span>Six-Month Comprehensive Training</span>
              <span aria-hidden="true">·</span>
              <span>{ACADEMY.feesLabel}</span>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: ABOUT THE ACADEMY (Clean Cloud-White Editorial Contrast) */}
      <section className="reveal-section bg-[#F5F6F8] text-[#071A33] py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-stretch gap-12 lg:grid-cols-12">
            <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
              <p className="text-xs font-semibold tracking-[0.2em] uppercase text-[#9A7A38]">
                About the Academy · Colachel, Tamil Nadu
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-semibold leading-tight text-[#071A33]">
                SHAPING TOMORROW&apos;S AVIATION PROFESSIONALS.
              </h2>
              <div className="h-px w-20 bg-[#C6A45B]" />
              <div className="space-y-4 text-base leading-relaxed text-[#183B5B]">
                {ACADEMY.aboutParagraphs.map((paragraph, idx) => (
                  <p key={idx}>{paragraph}</p>
                ))}
              </div>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => onNavigate('/about')}
                  className="inline-flex min-h-[46px] items-center gap-2.5 rounded-sm bg-[#071A33] px-6 py-3 text-xs font-semibold tracking-[0.14em] uppercase text-[#E5CD96] hover:bg-[#183B5B] transition-colors whitespace-nowrap cursor-pointer"
                >
                  <span>Discover Our Academy</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-5 items-stretch">
              <div className="group sm:col-span-2">
                <BrandedAviationPhoto
                  src={MEDIA.wingCloudsEditorial}
                  alt="Commercial airliner wing cruising above sunlit clouds"
                  caption="Aviation Editorial Reference"
                  className="aspect-[16/10] w-full rounded-sm"
                />
              </div>
              <div className="rounded-sm border border-[#071A33]/12 bg-white p-6 flex flex-col justify-between">
                <p className="text-xs font-semibold tracking-[0.16em] uppercase text-[#9A7A38]">
                  Programme Duration
                </p>
                <p className="mt-3 font-serif text-3xl font-semibold text-[#071A33] tabular-nums">
                  6 Months
                </p>
                <p className="mt-2 text-xs leading-relaxed text-[#183B5B]">
                  Integrated aviation, language, computer, grooming, and interview preparation.
                </p>
              </div>
              <div className="rounded-sm border border-[#C6A45B]/45 bg-[#071A33] p-6 flex flex-col justify-between text-white">
                <p className="text-xs font-semibold tracking-[0.16em] uppercase text-[#E5CD96]">
                  Completed Batch Record
                </p>
                <p className="mt-3 font-serif text-3xl font-semibold text-[#E5CD96] tabular-nums">
                  100% Placed
                </p>
                <p className="mt-2 text-xs leading-relaxed text-[#F5F6F8]/80">
                  Every student from our completed batch has successfully secured placement.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* INTERACTIVE 3D BRANDED AIRCRAFT STUDIO SHOWCASE */}
      <section className="reveal-section bg-[#071A33] py-24 border-y border-[#C6A45B]/20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl space-y-3">
              <p className="text-xs font-semibold tracking-[0.2em] uppercase text-[#E5CD96]">
                Interactive 3D Experience · Branded Fuselage Livery
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-white">
                Explore the Ave Maria Aviation Academy Aircraft in 3D
              </h2>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-[#F5F6F8]/75">
              Drag with your mouse or touch to rotate 360 degrees around the widebody
              commercial airliner featuring our signature midnight navy and champagne
              gold livery.
            </p>
          </div>

          <Suspense
            fallback={
              <div className="flex h-[500px] items-center justify-center rounded-xl border border-[#C6A45B]/25 bg-[#051428] text-sm text-[#E5CD96]">
                Preparing 3D Aircraft Viewport…
              </div>
            }
          >
            <InteractiveAircraftViewer />
          </Suspense>
        </div>
      </section>

      {/* SECTION 3: FLAGSHIP AVIATION PROGRAMMES */}
      <section className="reveal-section bg-[#E8EEF5] border-b border-[#C6A45B]/25 py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl space-y-4">
            <p className="text-xs font-semibold tracking-[0.2em] uppercase text-[#9A7A38]">
              Flagship Aviation Programmes · {ACADEMY.feesLabel}
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-semibold text-[#071A33] text-balance">
              Two Dedicated Pathways Into the Aviation Industry
            </h2>
            <div className="h-px w-20 bg-[#C6A45B]" />
          </div>

          <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-2 items-stretch">
            {FLAGSHIP_COURSES.map((course) => (
              <article
                key={course.id}
                className="group relative flex flex-col overflow-hidden rounded-sm border border-[#C6A45B]/70 bg-[#071A33] shadow-[0_32px_68px_-24px_rgba(7,26,51,0.58)]"
              >
                <div
                  aria-hidden="true"
                  className="h-[3px] w-full bg-gradient-to-r from-[#8C6A2B] via-[#F5DFAA] to-[#8C6A2B]"
                />
                <AnimatedCourseVisual
                  src={course.image}
                  alt={course.imageAlt}
                  courseNumber={course.number}
                  roleSummary={course.roleVisualSummary}
                  variant={
                    course.id === 'ground-staff-management' ? 'ground' : 'cabin'
                  }
                  className="h-[430px] sm:h-[500px] lg:h-[520px] w-full border-b border-[#C6A45B]/45"
                />

                <div className="flex flex-1 flex-col p-7 sm:p-9">
                  <div className="flex items-center justify-between gap-4 text-xs text-[#E5CD96]">
                    <span className="font-semibold tracking-[0.16em] uppercase tabular-nums">
                      Course {course.number}
                    </span>
                    <span className="text-[#F5F6F8]/70">{course.duration}</span>
                  </div>

                  <h3 className="mt-3 font-serif text-3xl font-semibold text-white">
                    {course.title.toUpperCase()}
                  </h3>

                  <p className="mt-3 text-sm sm:text-base leading-relaxed text-[#F5F6F8]/80">
                    {course.shortDescription}
                  </p>

                  <div className="my-6 h-px w-full bg-[#C6A45B]/20" />

                  <p className="text-xs font-semibold tracking-[0.14em] uppercase text-[#E5CD96] mb-3">
                    Key Highlights
                  </p>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2 text-sm text-[#F5F6F8]/85">
                    {course.highlights.map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <Check className="h-4 w-4 text-[#C6A45B] mt-0.5 shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-8 pt-6 border-t border-[#C6A45B]/20 flex flex-wrap items-center justify-between gap-4">
                    <span className="text-xs font-medium text-[#F5F6F8]/70">
                      Tuition: <strong className="text-[#E5CD96]">{course.feeLabel}</strong>
                    </span>
                    <button
                      type="button"
                      onClick={() => onNavigate(course.slug)}
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-sm bg-[#C6A45B] px-5 py-2.5 text-xs font-semibold tracking-[0.14em] uppercase text-[#071A33] hover:bg-[#D8BA74] transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <span>Explore Programme</span>
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 4: THE 6-MONTH IMMERSIVE CURRICULUM — 4 SUPPORTING MODULES */}
      <section className="reveal-section curriculum-light-gold-section relative overflow-hidden border-y border-[#CFA447]/65 text-[#071A33] py-24">
        {/* Subtle Luminous Gold Sheen Sweep Across Section Backdrop */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 -left-1/3 w-1/3 gold-foil-sheen opacity-60"
          style={{
            background:
              'linear-gradient(90deg, transparent 0%, rgba(255,254,248,0.52) 50%, transparent 100%)',
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#FFF6D6] to-transparent"
        />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center space-y-4">
            <p className="text-xs font-semibold tracking-[0.24em] uppercase text-[#7D5810]">
              More Than Aviation Training
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-semibold leading-tight text-[#071A33] text-balance">
              The 6-Month Immersive Curriculum
            </h2>
            <div className="mx-auto flex items-center justify-center gap-3 pt-0.5">
              <span className="h-px w-12 bg-gradient-to-r from-transparent to-[#A87A1E]" />
              <span className="h-1.5 w-1.5 rotate-45 bg-[#9A6E18]" />
              <span className="h-px w-12 bg-gradient-to-l from-transparent to-[#A87A1E]" />
            </div>
            <p className="text-base leading-relaxed text-[#22354D]">
              Build the complete professional skill set needed to prepare for
              opportunities in the aviation industry.
            </p>
            <p className="pt-1 text-xs font-semibold tracking-[0.18em] uppercase text-[#7A550E]">
              6 Months of Career-Focused Training · Included With Every Flagship Track
            </p>
          </div>

          <div className="mt-14 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4 items-stretch">
            {SUPPORTING_MODULES.map((mod, idx) => {
              const Icon = MODULE_ICONS[idx % MODULE_ICONS.length];
              return (
                <article
                  key={mod.number}
                  className="curriculum-light-gold-card group relative flex flex-col justify-between overflow-hidden rounded-sm border border-[#CFA447]/70 p-7 shadow-[0_18px_40px_-20px_rgba(92,62,8,0.34),inset_0_1px_0_rgba(255,255,255,0.92)] transition-all duration-300 hover:-translate-y-1 hover:border-[#9E7218] hover:shadow-[0_26px_48px_-18px_rgba(92,62,8,0.44),0_0_24px_-6px_rgba(229,193,103,0.58)]"
                >
                  {/* Gleaming Metallic Gold Top Bevel */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 top-0 h-[2.5px] bg-gradient-to-r from-[#B38424] via-[#FFF1C4] to-[#B38424]"
                  />

                  <div>
                    <span className="inline-flex h-11 w-11 items-center justify-center rounded-sm border border-[#D8B256] bg-[#071A33] text-[#F4DD9A] shadow-[0_8px_18px_-8px_rgba(7,26,51,0.55)]">
                      <Icon className="h-5 w-5" />
                    </span>

                    <p className="mt-6 text-[11px] font-semibold tracking-[0.2em] uppercase text-[#8A6214] tabular-nums">
                      Module {mod.number}
                    </p>

                    <h3 className="mt-2 font-serif text-xl font-semibold leading-snug text-[#071A33]">
                      {mod.title}
                    </h3>

                    <div className="my-5 h-px w-full bg-gradient-to-r from-[#C69A3B]/50 via-[#C69A3B]/20 to-transparent" />

                    <ul className="space-y-2.5 text-sm text-[#162C47]">
                      {mod.curriculum.map((topic) => (
                        <li key={topic} className="flex items-start gap-2.5 leading-snug">
                          <span
                            className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#B88824]"
                            aria-hidden="true"
                          />
                          <span>{topic}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <button
                    type="button"
                    onClick={() => onNavigate('/courses')}
                    className="group/btn mt-7 pt-4 border-t border-[#C69A3B]/35 inline-flex items-center gap-1.5 text-xs font-semibold tracking-[0.14em] uppercase text-[#071A33] hover:text-[#8A6214] transition-colors cursor-pointer"
                  >
                    <span>Explore Full Syllabus</span>
                    <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover/btn:translate-x-1" />
                  </button>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 5: WHY CHOOSE AVE MARIA? */}
      <section className="reveal-section bg-[#071A33] py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl space-y-3">
              <p className="text-xs font-semibold tracking-[0.2em] uppercase text-[#E5CD96]">
                Why Choose Ave Maria
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-semibold text-white">
                BUILD YOUR CONFIDENCE. DEVELOP YOUR SKILLS. PURSUE YOUR DREAMS.
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/why-choose-us')}
              className="inline-flex min-h-[44px] items-center gap-2 self-start lg:self-end rounded-sm border border-[#C6A45B]/50 px-5 py-2.5 text-xs font-semibold tracking-[0.14em] uppercase text-[#E5CD96] hover:border-[#E5CD96] hover:text-white transition-colors whitespace-nowrap cursor-pointer"
            >
              <span>Why Students Choose Us</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-5">
            {WHY_CHOOSE_STRENGTHS.map((item) => (
              <div
                key={item.number}
                className="border-t border-[#C6A45B]/30 pt-5 space-y-2"
              >
                <span className="text-xs font-semibold tracking-widest text-[#C6A45B] tabular-nums">
                  {item.number}
                </span>
                <h3 className="font-serif text-xl font-semibold text-white leading-snug">
                  {item.title}
                </h3>
                <p className="text-xs leading-relaxed text-[#F5F6F8]/75">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* DIRECTOR'S MESSAGE SPOTLIGHT — SAHAYA RAHUL ROBINSON */}
      <DirectorMessageSection tone="light" />

      {/* SECTION 6: PLACEMENT ACHIEVEMENTS — 100% COMPLETED BATCH MILESTONE */}
      <section className="reveal-section placement-dark-gold-section relative overflow-hidden py-24 border-y border-[#E5C97B]/40">
        {/* Subtle Ambient Horizontal Gold Horizon Lines */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#F5DF9E]/75 to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-[#F5DF9E]/65 to-transparent"
        />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center space-y-4">
            <p className="text-xs font-semibold tracking-[0.24em] uppercase text-[#F3DDA2]">
              Placement Achievements · {ACADEMY.placement.headline}
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-semibold leading-tight shining-gold-heading text-balance">
              {ACADEMY.placement.sectionHeadline}
            </h2>
            <div className="mx-auto flex items-center justify-center gap-3 pt-1">
              <span className="h-px w-12 bg-gradient-to-r from-transparent to-[#E5C167]" />
              <span className="h-1.5 w-1.5 rotate-45 bg-[#F5DF9E]" />
              <span className="h-px w-12 bg-gradient-to-l from-transparent to-[#E5C167]" />
            </div>
          </div>

          {/* Light Shining Champagne-Gold Executive Plaque */}
          <div className="placement-light-gold-card relative mt-12 overflow-hidden rounded-sm border border-[#E2BE63] px-6 py-12 sm:px-12 sm:py-16 shadow-[0_32px_70px_-20px_rgba(0,0,0,0.8),0_0_48px_-14px_rgba(229,193,103,0.42)]">
            {/* Subtle Continuous Metallic Foil Sheen Sweep */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 -left-1/3 w-1/3 gold-foil-sheen"
              style={{
                background:
                  'linear-gradient(90deg, transparent 0%, rgba(255,253,245,0.62) 50%, transparent 100%)',
              }}
            />

            {/* Architectural Inner Gold Bezel & Corner Brackets */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-3 rounded-[2px] border border-[#B88B2E]/35"
            >
              <span className="absolute -top-px -left-px h-4 w-4 border-t-2 border-l-2 border-[#9B701A]" />
              <span className="absolute -top-px -right-px h-4 w-4 border-t-2 border-r-2 border-[#9B701A]" />
              <span className="absolute -bottom-px -left-px h-4 w-4 border-b-2 border-l-2 border-[#9B701A]" />
              <span className="absolute -bottom-px -right-px h-4 w-4 border-b-2 border-r-2 border-[#9B701A]" />
            </div>

            <div className="relative mx-auto max-w-2xl text-center space-y-4">
              <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.22em] uppercase text-[#7A5610]">
                <Award className="h-4 w-4 text-[#9A6E18]" aria-hidden="true" />
                <span>{ACADEMY.placement.milestoneLabel}</span>
              </div>

              <p className="font-serif text-7xl sm:text-8xl font-semibold leading-none burnished-gold-stat drop-shadow-[0_2px_10px_rgba(255,248,225,0.65)] tabular-nums">
                100%
              </p>

              <p className="font-serif text-xl sm:text-2xl font-semibold tracking-[0.18em] uppercase text-[#1A1306]">
                PLACEMENT ACHIEVEMENT
              </p>

              <p className="pt-2 text-base sm:text-lg leading-relaxed text-[#3B2C12]">
                {ACADEMY.placement.supportingMessage}
              </p>
            </div>

            <div className="relative my-11 h-px w-full bg-gradient-to-r from-transparent via-[#A87C22]/55 to-transparent" />

            {/* Dark Shining Gold-Rimmed Pathway Cards */}
            <div className="relative grid grid-cols-1 gap-6 md:grid-cols-3">
              {ACADEMY.placement.pathways.map((pathway) => (
                <div
                  key={pathway.title}
                  className="placement-dark-gold-pathway group relative overflow-hidden rounded-sm border border-[#D8B45A]/65 p-7 space-y-2.5 shadow-[0_18px_36px_-18px_rgba(18,12,3,0.75)] transition-all duration-300 hover:-translate-y-1 hover:border-[#F6E2A4] hover:shadow-[0_24px_42px_-16px_rgba(18,12,3,0.85),0_0_26px_-6px_rgba(229,193,103,0.45)]"
                >
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-[#8E691E] via-[#FAF0C8] to-[#8E691E]"
                  />
                  <p className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#F1D68D]">
                    {pathway.label}
                  </p>
                  <h3 className="font-serif text-2xl font-semibold text-[#FFFBF0]">
                    {pathway.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-[#EFE4CB]/82">
                    {pathway.description}
                  </p>
                </div>
              ))}
            </div>

            <p className="relative mt-10 text-center text-xs italic leading-relaxed text-[#5A4218] max-w-2xl mx-auto">
              {ACADEMY.placement.distinctionNote}
            </p>
          </div>
        </div>
      </section>

      {/* SECTION 7: STUDENT TESTIMONIALS — THE AVE MARIA EXPERIENCE (VERIFIED PLACEMENTS) */}
      <section className="reveal-section bg-[#F5F6F8] text-[#071A33] py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center space-y-4">
            <p className="text-xs font-semibold tracking-[0.22em] uppercase text-[#9A7A38]">
              Student Testimonials · Verified Batch 2026 Placements
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-semibold text-[#071A33] text-balance">
              THE AVE MARIA EXPERIENCE
            </h2>
            <div className="mx-auto h-px w-16 bg-[#C6A45B]" />
            <p className="text-base leading-relaxed text-[#183B5B]">
              Real transformations from our student cohorts in Tamil Nadu.
            </p>
          </div>

          <div className="mt-14 grid grid-cols-1 gap-8 md:grid-cols-3 items-stretch">
            {PLACED_STUDENTS.map((student) => (
              <article
                key={student.id}
                className="group flex flex-col overflow-hidden rounded-sm border border-[#C6A45B]/50 bg-white transition-colors hover:border-[#C6A45B]"
              >
                {/* Enhanced Editorial Airport Placement Portrait */}
                <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#071A33]">
                  <img
                    src={student.portrait}
                    alt={`${student.name} — ${student.role} at ${student.airport}`}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                  />
                  {/* Measured Bottom Gradient Scrim for 4.5:1+ Legibility */}
                  <div
                    className="pointer-events-none absolute inset-0"
                    style={{
                      background:
                        'linear-gradient(to top, rgba(7,26,51,0.94) 0%, rgba(7,26,51,0.42) 34%, transparent 65%)',
                    }}
                  />

                  {/* Subtle Official Academy Circular Seal */}
                  <div className="pointer-events-none absolute top-4 left-4 flex items-center gap-2.5">
                    <span className="h-9 w-9 overflow-hidden rounded-full border border-[#E5CD96]/85 bg-[#071A33] shadow-md">
                      <img
                        src={MEDIA.officialLogoPath}
                        alt=""
                        aria-hidden="true"
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover scale-[1.03]"
                      />
                    </span>
                  </div>

                  {/* Clean Unboxed Placement Overlay Details */}
                  <div className="absolute bottom-4 left-5 right-5 space-y-1.5">
                    <div className="flex items-center gap-2 text-[11px] font-semibold tracking-[0.16em] uppercase text-[#E5CD96]">
                      <span>Verified Placement</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{student.batch}</span>
                    </div>
                    <p className="font-serif text-2xl font-semibold text-white leading-tight">
                      {student.name}
                    </p>
                    <div className="flex items-center gap-1.5 text-xs text-[#F5F6F8]/90">
                      <Plane className="h-3.5 w-3.5 text-[#E5CD96] shrink-0" aria-hidden="true" />
                      <span>{student.airport}</span>
                    </div>
                  </div>
                </div>

                {/* Testimonial Quote & Attribution */}
                <div className="flex flex-1 flex-col justify-between p-7">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <div
                        className="flex items-center gap-1 text-[#C6A45B]"
                        aria-label="5 out of 5 rating"
                      >
                        {Array.from({ length: 5 }).map((_, idx) => (
                          <Star
                            key={idx}
                            className="h-3.5 w-3.5 fill-[#C6A45B] text-[#C6A45B]"
                            aria-hidden="true"
                          />
                        ))}
                      </div>
                      <span className="text-[11px] font-semibold tracking-[0.16em] uppercase text-[#9A7A38] tabular-nums">
                        100% Placed
                      </span>
                    </div>

                    <blockquote className="mt-4 text-sm leading-relaxed italic text-[#183B5B]">
                      &ldquo;{student.quote}&rdquo;
                    </blockquote>
                  </div>

                  <div className="mt-6 pt-5 border-t border-[#C6A45B]/30 flex items-center gap-3.5">
                    <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#071A33] font-serif text-sm font-semibold text-[#E5CD96]">
                      {student.initials}
                    </span>
                    <div className="min-w-0">
                      <p className="font-serif text-base font-semibold text-[#071A33] truncate">
                        {student.name}
                      </p>
                      <p className="text-xs text-[#183B5B]/80 truncate">
                        {student.role} · {student.airport}
                      </p>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* OFFICIAL ACADEMY REELS — STUDENT AIRPORT VISIT & ONAM CELEBRATION */}
      <AcademyFilmsSection />

      {/* SECTION 8: A GLIMPSE INTO AVE MARIA */}
      <section className="reveal-section bg-[#071A33] py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 max-w-3xl space-y-3">
            <p className="text-xs font-semibold tracking-[0.2em] uppercase text-[#E5CD96]">
              A Glimpse Into Ave Maria
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-semibold text-white">
              Aviation Environments &amp; Academy Gallery
            </h2>
            <p className="text-sm sm:text-base text-[#F5F6F8]/75">
              Click any visual to inspect full screen. Follow our official Instagram
              for regular academy moments, training updates, and celebrations.
            </p>
          </div>

          <GalleryGrid previewOnly onViewAll={() => onNavigate('/gallery')} />
        </div>
      </section>

      {/* COURSE BROCHURE DOWNLOAD */}
      <BrochureSection onEnquire={() => onNavigate('/contact')} />

      {/* SECTION 9: ADMISSIONS CTA WITH RUNWAY LIGHTS */}
      <AdmissionsCtaBand onEnquire={() => onNavigate('/contact')} />
    </div>
  );
}
