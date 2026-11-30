import { ArrowRight, Compass, Target } from 'lucide-react';
import { ACADEMY } from '../data/academy';
import { WHY_CHOOSE_STRENGTHS } from '../data/courses';
import { MEDIA } from '../data/media';
import { BrandedAviationPhoto } from '../components/branding/BrandMark';
import { AdmissionsCtaBand } from '../components/layout/AdmissionsCtaBand';
import { DirectorMessageSection } from '../components/sections/DirectorMessageSection';

interface AboutPageProps {
  onNavigate: (path: string) => void;
}

export function AboutPage({ onNavigate }: AboutPageProps) {

  return (
    <div>
      {/* Institutional Hero Header */}
      <section className="bg-[#071A33] border-b border-[#C6A45B]/20 py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl space-y-4">
            <p className="text-xs font-semibold tracking-[0.2em] uppercase text-[#E5CD96]">
              About Us · {ACADEMY.address.short}
            </p>
            <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-semibold leading-tight text-white">
              About Ave Maria Aviation Academy
            </h1>
            <p className="font-serif text-2xl italic text-[#E5CD96]">
              {ACADEMY.tagline}
            </p>
          </div>
        </div>
      </section>

      {/* 1. About Ave Maria Aviation Academy */}
      <section className="bg-[#F5F6F8] text-[#071A33] py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 items-center">
            <div className="lg:col-span-6 space-y-5">
              <p className="text-xs font-semibold tracking-[0.2em] uppercase text-[#9A7A38]">
                01. Institutional Profile
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#071A33]">
                Shaping Tomorrow&apos;s Aviation Professionals
              </h2>
              <div className="h-px w-20 bg-[#C6A45B]" />
              <div className="space-y-4 text-base leading-relaxed text-[#183B5B]">
                {ACADEMY.aboutParagraphs.map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </div>
            </div>
            <div className="lg:col-span-6 group">
              <BrandedAviationPhoto
                src={MEDIA.groundStaffEditorial}
                alt="Modern international airport terminal representing aviation training standards"
                caption="Colachel · Kanyakumari District"
                className="aspect-[4/3] w-full rounded-sm"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 2 & 3. Our Vision & Our Mission */}
      <section className="bg-[#071A33] py-20 border-y border-[#C6A45B]/20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
            <div className="rounded-sm border border-[#C6A45B]/35 bg-[#0B203D] p-8 sm:p-10 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold tracking-[0.18em] uppercase text-[#E5CD96]">
                  02. Our Vision
                </span>
                <Compass className="h-5 w-5 text-[#C6A45B]" />
              </div>
              <h2 className="font-serif text-3xl font-semibold text-white">
                Empowering Aviation Aspirations
              </h2>
              <p className="text-base leading-relaxed text-[#F5F6F8]/85">
                {ACADEMY.vision}
              </p>
            </div>

            <div className="rounded-sm border border-[#C6A45B]/35 bg-[#0B203D] p-8 sm:p-10 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold tracking-[0.18em] uppercase text-[#E5CD96]">
                  03. Our Mission
                </span>
                <Target className="h-5 w-5 text-[#C6A45B]" />
              </div>
              <h2 className="font-serif text-3xl font-semibold text-white">
                Structured, Career-Oriented Readiness
              </h2>
              <p className="text-base leading-relaxed text-[#F5F6F8]/85">
                {ACADEMY.mission}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Our Training Philosophy */}
      <section className="bg-[#F5F6F8] text-[#071A33] py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl space-y-4">
            <p className="text-xs font-semibold tracking-[0.2em] uppercase text-[#9A7A38]">
              04. Our Training Philosophy
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#071A33]">
              Discipline, Poise, and Practical Competence
            </h2>
            <p className="text-base leading-relaxed text-[#183B5B]">
              Preparing for aviation requires more than memorising airline terminology.
              Our training philosophy balances operational aviation fundamentals with
              articulate English communication, introductory German travel expressions,
              computer literacy, personal grooming, and real interview readiness.
            </p>
          </div>
        </div>
      </section>

      {/* 5. Founder's Message — Sahaya Rahul Robinson */}
      <DirectorMessageSection
        tone="dark"
        sectionLabel="05. A Message From Our Founder"
      />

      {/* 6. Our Training Approach */}
      <section className="bg-[#F5F6F8] text-[#071A33] py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl space-y-3">
            <p className="text-xs font-semibold tracking-[0.2em] uppercase text-[#9A7A38]">
              06. Our Training Approach
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#071A33]">
              A Six-Month Structured Progression
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {[
              {
                step: 'Phase 01',
                title: 'Aviation Foundations',
                text: 'Core coursework in Ground Staff Management or Cabin Crew Management covering airport departments, passenger handling, safety awareness, and service standards.',
              },
              {
                step: 'Phase 02',
                title: 'Communication & Digital Fluency',
                text: 'Spoken English fluency, pronunciation, public speaking, introductory German travel expressions, and MS Office digital workplace proficiency.',
              },
              {
                step: 'Phase 03',
                title: 'Grooming & Placement Readiness',
                text: 'Personal presentation, posture, workplace etiquette, CV preparation, group discussions, mock interviews, and dedicated placement guidance.',
              },
            ].map((phase) => (
              <div
                key={phase.step}
                className="rounded-sm border border-[#071A33]/12 bg-white p-7 space-y-3"
              >
                <p className="text-xs font-semibold tracking-[0.16em] uppercase text-[#9A7A38] tabular-nums">
                  {phase.step}
                </p>
                <h3 className="font-serif text-2xl font-semibold text-[#071A33]">
                  {phase.title}
                </h3>
                <p className="text-sm leading-relaxed text-[#183B5B]">
                  {phase.text}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Why Students Choose Us Summary */}
      <section className="bg-[#071A33] py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="space-y-2">
              <p className="text-xs font-semibold tracking-[0.2em] uppercase text-[#E5CD96]">
                07. Why Students Choose Us
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-white">
                Committed to Every Candidate&apos;s Growth
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/courses')}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-sm bg-[#C6A45B] px-6 py-2.5 text-xs font-semibold tracking-[0.14em] uppercase text-[#071A33] hover:bg-[#D8BA74] transition-colors whitespace-nowrap cursor-pointer"
            >
              <span>Explore Our Courses</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-5">
            {WHY_CHOOSE_STRENGTHS.slice(0, 5).map((item) => (
              <div
                key={item.number}
                className="rounded-sm border border-[#C6A45B]/25 bg-[#0B203D] p-5 space-y-2"
              >
                <span className="text-xs font-semibold text-[#C6A45B] tabular-nums">
                  {item.number}
                </span>
                <h3 className="font-serif text-lg font-semibold text-white">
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

      <AdmissionsCtaBand onEnquire={() => onNavigate('/contact')} />
    </div>
  );
}
