import { ArrowRight, Check } from 'lucide-react';
import { ACADEMY } from '../data/academy';
import { FLAGSHIP_COURSES, SUPPORTING_MODULES } from '../data/courses';
import { AnimatedCourseVisual } from '../components/courses/AnimatedCourseVisual';
import { BrochureSection } from '../components/courses/BrochureSection';
import { AdmissionsCtaBand } from '../components/layout/AdmissionsCtaBand';

interface CoursesPageProps {
  onNavigate: (path: string) => void;
  onEnquireCourse: (programme: 'Ground Staff Management' | 'Cabin Crew Management') => void;
}

export function CoursesPage({ onNavigate, onEnquireCourse }: CoursesPageProps) {
  return (
    <div>
      {/* Header */}
      <section className="bg-[#071A33] border-b border-[#C6A45B]/20 py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl space-y-5">
            <p className="text-xs font-semibold tracking-[0.2em] uppercase text-[#E5CD96]">
              Our Courses · Six-Month Comprehensive Training · {ACADEMY.feesLabel}
            </p>
            <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-semibold leading-tight text-white">
              PROFESSIONAL AVIATION TRAINING PROGRAMMES.
            </h1>
            <div className="space-y-3 text-base leading-relaxed text-[#F5F6F8]/80">
              <p>
                At Ave Maria Aviation Academy, we provide comprehensive aviation
                training designed to prepare aspiring candidates for career
                opportunities in the aviation and airline industry.
              </p>
              <p>
                Our six-month training programme combines aviation knowledge,
                practical-oriented learning, communication skills, computer
                education, professional grooming and interview preparation.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Flagship Courses 01 & 02 */}
      <section className="bg-[#F5F6F8] text-[#071A33] py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-16">
          {FLAGSHIP_COURSES.map((course, idx) => (
            <article
              key={course.id}
              className="rounded-sm border border-[#071A33]/12 bg-white overflow-hidden"
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
                <div
                  className={`lg:col-span-5 group ${
                    idx % 2 === 1 ? 'lg:order-2' : ''
                  }`}
                >
                  <AnimatedCourseVisual
                    src={course.image}
                    alt={course.imageAlt}
                    courseNumber={course.number}
                    roleSummary={course.roleVisualSummary}
                    variant={
                      course.id === 'ground-staff-management' ? 'ground' : 'cabin'
                    }
                    className="h-full min-h-[450px] sm:min-h-[520px] w-full"
                  />
                </div>

                <div className="lg:col-span-7 p-7 sm:p-10 space-y-6">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-semibold tracking-[0.18em] uppercase text-[#9A7A38] tabular-nums">
                      Course {course.number} · Flagship Programme
                    </span>
                    <span className="text-[#183B5B]">
                      {course.duration} · <strong>{course.feeLabel}</strong>
                    </span>
                  </div>

                  <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#071A33]">
                    {course.title.toUpperCase()}
                  </h2>

                  <p className="text-base leading-relaxed text-[#183B5B]">
                    {course.overview}
                  </p>

                  <div>
                    <h3 className="text-xs font-semibold tracking-[0.16em] uppercase text-[#9A7A38] mb-3">
                      Full Curriculum
                    </h3>
                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 text-sm text-[#071A33]/90">
                      {course.curriculum.map((topic) => (
                        <li key={topic} className="flex items-start gap-2">
                          <Check className="h-4 w-4 text-[#C6A45B] mt-0.5 shrink-0" />
                          <span>{topic}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="border-t border-[#071A33]/10 pt-5">
                    <h3 className="text-xs font-semibold tracking-[0.16em] uppercase text-[#9A7A38] mb-2">
                      Career Opportunities
                    </h3>
                    <p className="text-sm leading-relaxed text-[#183B5B]">
                      {course.careerOpportunities.join(' · ')}
                    </p>
                    {course.eligibilityNote && (
                      <p className="mt-2 text-xs leading-relaxed text-[#183B5B]/75">
                        {course.eligibilityNote}
                      </p>
                    )}
                  </div>

                  <div className="pt-2 flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() =>
                        onEnquireCourse(
                          course.id === 'ground-staff-management'
                            ? 'Ground Staff Management'
                            : 'Cabin Crew Management',
                        )
                      }
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-sm bg-[#071A33] px-6 py-2.5 text-xs font-semibold tracking-[0.14em] uppercase text-[#E5CD96] hover:bg-[#183B5B] transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <span>Enquire for This Course</span>
                      <ArrowRight className="h-4 w-4" />
                    </button>

                    <button
                      type="button"
                      onClick={() => onNavigate(course.slug)}
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-sm border border-[#071A33]/25 px-5 py-2.5 text-xs font-semibold tracking-[0.14em] uppercase text-[#071A33] hover:border-[#C6A45B] transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <span>Dedicated Programme View</span>
                    </button>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Supporting Modules 03–06 */}
      <section className="bg-[#071A33] py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl space-y-3">
            <p className="text-xs font-semibold tracking-[0.2em] uppercase text-[#E5CD96]">
              Included Supporting Modules · Six-Month Training Journey
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-white">
              Supporting Modules Built Into Every Student&apos;s Training
            </h2>
            <p className="text-sm sm:text-base text-[#F5F6F8]/75">
              These four supporting modules are included within our comprehensive
              six-month aviation programme to ensure strong communication, language,
              digital, and personal presentation readiness.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-2">
            {SUPPORTING_MODULES.map((mod) => (
              <div
                key={mod.number}
                className="rounded-sm border border-[#C6A45B]/30 bg-[#0B203D] p-7 sm:p-8 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between text-xs text-[#E5CD96]">
                    <span className="font-semibold tracking-[0.18em] uppercase tabular-nums">
                      Supporting Module {mod.number}
                    </span>
                    <span className="text-[#F5F6F8]/60">Included in 6-Month Programme</span>
                  </div>

                  <h3 className="mt-3 font-serif text-2xl sm:text-3xl font-semibold text-white">
                    {mod.title}
                  </h3>
                  <p className="mt-2 text-sm text-[#F5F6F8]/75">{mod.shortSummary}</p>

                  <div className="my-5 h-px w-full bg-[#C6A45B]/20" />

                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2 text-sm text-[#F5F6F8]/85">
                    {mod.curriculum.map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <Check className="h-4 w-4 text-[#C6A45B] mt-0.5 shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6 pt-4 border-t border-[#C6A45B]/15 flex items-center justify-between text-xs">
                  <span className="text-[#F5F6F8]/60">{ACADEMY.feesLabel}</span>
                  <button
                    type="button"
                    onClick={() => onNavigate('/contact')}
                    className="font-semibold tracking-[0.12em] uppercase text-[#E5CD96] hover:text-white transition-colors cursor-pointer"
                  >
                    Enquire Now →
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <BrochureSection onEnquire={() => onNavigate('/contact')} />
      <AdmissionsCtaBand onEnquire={() => onNavigate('/contact')} />
    </div>
  );
}
