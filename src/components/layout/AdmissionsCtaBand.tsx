import { ArrowRight, MessageCircle } from 'lucide-react';
import { ACADEMY } from '../../data/academy';
import { MEDIA } from '../../data/media';

interface AdmissionsCtaBandProps {
  onEnquire: () => void;
}

export function AdmissionsCtaBand({ onEnquire }: AdmissionsCtaBandProps) {
  const runwayLights = [0, 1, 2, 3, 4, 5];

  return (
    <section className="relative overflow-hidden bg-[#041021] py-24 sm:py-28">
      {/* Subtle twilight runway backdrop */}
      <img
        src={MEDIA.runwayApproachEditorial}
        alt="Twilight airport runway approach lights"
        loading="lazy"
        referrerPolicy="no-referrer"
        className="absolute inset-0 h-full w-full object-cover opacity-35"
      />
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(7,26,51,0.92) 0%, rgba(4,16,33,0.78) 50%, rgba(4,16,33,0.96) 100%)',
        }}
      />

      {/* Subtle runway centerline light sequence */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-6 flex items-center justify-center gap-6 sm:gap-10"
      >
        {runwayLights.map((idx) => (
          <span
            key={idx}
            className="runway-light h-1.5 w-1.5 rounded-full bg-[#E5CD96]"
            style={{ animationDelay: `${idx * 240}ms` }}
          />
        ))}
      </div>

      <div className="relative z-10 mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 text-center">
        <p className="text-xs font-semibold tracking-[0.2em] uppercase text-[#E5CD96]">
          {ACADEMY.name} · {ACADEMY.address.city}
        </p>
        <h2 className="mt-4 font-serif text-4xl sm:text-5xl font-semibold leading-tight text-white">
          YOUR AVIATION JOURNEY STARTS HERE.
        </h2>
        <p className="mx-auto mt-5 max-w-2xl text-base sm:text-lg leading-relaxed text-[#F5F6F8]/85">
          Whether your ambition is to work in airport operations or pursue a
          career as a cabin crew professional, Ave Maria Aviation Academy is
          here to help you take the first step.
        </p>

        <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
          <button
            type="button"
            onClick={onEnquire}
            className="inline-flex min-h-[48px] items-center gap-2.5 rounded-sm bg-[#C6A45B] px-7 py-3.5 text-xs font-semibold tracking-[0.14em] uppercase text-[#071A33] hover:bg-[#D8BA74] transition-colors whitespace-nowrap cursor-pointer"
          >
            <span>Enquire for Admissions</span>
            <ArrowRight className="h-4 w-4" />
          </button>

          <a
            href={ACADEMY.whatsapp.getUrl()}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[48px] items-center gap-2.5 rounded-sm border border-[#C6A45B]/55 bg-[#071A33]/80 px-7 py-3.5 text-xs font-semibold tracking-[0.14em] uppercase text-[#E5CD96] hover:border-[#E5CD96] hover:text-white transition-colors whitespace-nowrap"
          >
            <MessageCircle className="h-4 w-4" />
            <span>Chat on WhatsApp</span>
          </a>
        </div>
      </div>
    </section>
  );
}
