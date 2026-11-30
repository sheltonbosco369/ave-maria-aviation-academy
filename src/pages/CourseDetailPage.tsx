import { ArrowLeft, ArrowRight, Check, MessageCircle } from 'lucide-react';
import { ACADEMY } from '../data/academy';
import {
  FLAGSHIP_COURSES,
  SUPPORTING_MODULES,
  type FlagshipCourse,
} from '../data/courses';
import { AnimatedCourseVisual } from '../components/courses/AnimatedCourseVisual';
import { BrochureSection } from '../components/courses/BrochureSection';
import { AdmissionsCtaBand } from '../components/layout/AdmissionsCtaBand';

interface CourseDetailPageProps {
  courseId: FlagshipCourse['id'];
  onNavigate: (path: string) => void;
  onEnquireCourse: (programme: 'Ground Staff Management' | 'Cabin Crew Management') => void;
}

export function CourseDetailPage({
  courseId,
  onNavigate,
  onEnquireCourse,
}: CourseDetailPageProps) {
  const course =
    FLAGSHIP_COURSES.find((c) => c.id === courseId) ?? FLAGSHIP_COURSES[0];
  const otherCourse = FLAGSHIP_COURSES.find((c) => c.id !== course.id);

  const programmeName =
    course.id === 'ground-staff-management'
      ? 'Ground Staff Management'
      : 'Cabin Crew Management';

  return (
    <div>
      {/* Programme Hero */}
      <section className="bg-[#071A33] border-b border-[#C6A45B]/20 py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={() => onNavigate('/courses')}
            className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.14em] uppercase text-[#E5CD96] hover:text-white transition-colors mb-8 cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to All Courses</span>
          </button>

          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 items-center">
            <div className="lg:col-span-7 space-y-5">
              <p className="text-xs font-semibold tracking-[0.2em] uppercase text-[#E5CD96] tabular-nums">
                Course {course.number} · {course.duration} · {course.feeLabel}
              </p>
              <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-semibold leading-tight text-white">
                {course.title.toUpperCase()}
              </h1>
              <p className="text-base sm:text-lg leading-relaxed text-[#F5F6F8]/85">
                {course.shortDescription}
              </p>
              <p className="text-sm sm:text-base leading-relaxed text-[#F5F6F8]/75">
                {course.overview}
              </p>

              <div className="pt-3 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => onEnquireCourse(programmeName)}
                  className="inline-flex min-h-[48px] items-center gap-2.5 rounded-sm bg-[#C6A45B] px-7 py-3 text-xs font-semibold tracking-[0.14em] uppercase text-[#071A33] hover:bg-[#D8BA74] transition-colors whitespace-nowrap cursor-pointer"
                >
                  <span>Enquire for Admissions</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
                <a
                  href={ACADEMY.whatsapp.getUrl(
                    `Hello Ave Maria Aviation Academy, I would like to enquire about the ${course.title} programme, fees, and upcoming batch details.`,
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[48px] items-center gap-2 rounded-sm border border-[#C6A45B]/50 px-6 py-3 text-xs font-semibold tracking-[0.14em] uppercase text-[#E5CD96] hover:border-[#E5CD96] hover:text-white transition-colors whitespace-nowrap"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>WhatsApp Enquiry</span>
                </a>
              </div>
            </div>

            <div className="lg:col-span-5 group">
              <AnimatedCourseVisual
                src={course.image}
                alt={course.imageAlt}
                courseNumber={course.number}
                roleSummary={course.roleVisualSummary}
                variant={
                  course.id === 'ground-staff-management' ? 'ground' : 'cabin'
                }
                className="h-[430px] sm:h-[500px] w-full rounded-sm border border-[#C6A45B]/65 shadow-[0_28px_60px_-20px_rgba(0,0,0,0.65)]"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Curriculum & Career Opportunities */}
      <section className="bg-[#F5F6F8] text-[#071A33] py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 items-start">
            <div className="lg:col-span-7 rounded-sm border border-[#071A33]/12 bg-white p-8 sm:p-10">
              <p className="text-xs font-semibold tracking-[0.18em] uppercase text-[#9A7A38]">
                Detailed Syllabus
              </p>
              <h2 className="mt-2 font-serif text-3xl font-semibold text-[#071A33]">
                {course.title} Curriculum
              </h2>
              <div className="my-5 h-px w-20 bg-[#C6A45B]" />

              <ul className="space-y-3 text-sm sm:text-base text-[#071A33]/90">
                {course.curriculum.map((item, idx) => (
                  <li key={item} className="flex items-start gap-3">
                    <span className="font-serif text-sm font-semibold text-[#9A7A38] tabular-nums w-6 shrink-0">
                      {String(idx + 1).padStart(2, '0')}.
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-5 space-y-6">
              <div className="rounded-sm border border-[#C6A45B]/40 bg-[#071A33] p-8 text-white">
                <p className="text-xs font-semibold tracking-[0.18em] uppercase text-[#E5CD96]">
                  Career Opportunities
                </p>
                <h2 className="mt-2 font-serif text-3xl font-semibold text-white">
                  Potential Aviation Roles
                </h2>
                <ul className="mt-5 space-y-2.5 text-sm text-[#F5F6F8]/90">
                  {course.careerOpportunities.map((role) => (
                    <li key={role} className="flex items-start gap-2.5">
                      <Check className="h-4 w-4 text-[#C6A45B] mt-0.5 shrink-0" />
                      <span>{role}</span>
                    </li>
                  ))}
                </ul>
                {course.eligibilityNote && (
                  <p className="mt-5 border-t border-[#C6A45B]/20 pt-4 text-xs leading-relaxed text-[#F5F6F8]/70">
                    {course.eligibilityNote}
                  </p>
                )}
              </div>

              <div className="rounded-sm border border-[#071A33]/12 bg-white p-7 space-y-3">
                <p className="text-xs font-semibold tracking-[0.16em] uppercase text-[#9A7A38]">
                  Included Within the Six-Month Programme
                </p>
                <ul className="space-y-2 text-sm text-[#183B5B]">
                  {SUPPORTING_MODULES.map((m) => (
                    <li key={m.number} className="flex items-center gap-2">
                      <Check className="h-4 w-4 text-[#C6A45B] shrink-0" />
                      <span>{m.title}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {otherCourse && (
                <div className="rounded-sm border border-[#071A33]/12 bg-white p-7 flex items-center justify-between gap-4">
                  <div>
                    <p className="text-xs font-semibold tracking-[0.14em] uppercase text-[#9A7A38]">
                      Also Offered
                    </p>
                    <p className="mt-1 font-serif text-xl font-semibold text-[#071A33]">
                      {otherCourse.title}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigate(otherCourse.slug)}
                    className="inline-flex min-h-[42px] items-center gap-1.5 rounded-sm bg-[#071A33] px-4 py-2 text-xs font-semibold tracking-[0.12em] uppercase text-[#E5CD96] hover:bg-[#183B5B] whitespace-nowrap cursor-pointer"
                  >
                    <span>Explore</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      <BrochureSection onEnquire={() => onEnquireCourse(programmeName)} />
      <AdmissionsCtaBand onEnquire={() => onEnquireCourse(programmeName)} />
    </div>
  );
}
