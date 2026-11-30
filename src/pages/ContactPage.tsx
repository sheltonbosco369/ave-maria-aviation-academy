import {
  FileSpreadsheet,
  Instagram,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  User,
} from 'lucide-react';
import { ACADEMY } from '../data/academy';
import { AdmissionEnquiryForm } from '../components/forms/AdmissionEnquiryForm';
import { CampusMap } from '../components/contact/CampusMap';
import { BrochureSection } from '../components/courses/BrochureSection';

interface ContactPageProps {
  preselectedProgramme?: 'Ground Staff Management' | 'Cabin Crew Management';
  onNavigate?: (path: string) => void;
}

export function ContactPage({ preselectedProgramme, onNavigate }: ContactPageProps) {
  return (
    <div>
      {/* Header */}
      <section className="bg-[#071A33] border-b border-[#C6A45B]/20 py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl space-y-4">
            <p className="text-xs font-semibold tracking-[0.2em] uppercase text-[#E5CD96]">
              Contact &amp; Admissions · {ACADEMY.feesLabel}
            </p>
            <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-semibold leading-tight text-white">
              Begin Your Aviation Admissions Enquiry
            </h1>
            <p className="text-base sm:text-lg leading-relaxed text-[#F5F6F8]/80">
              Connect with our admissions desk in Colachel for six-month programme
              details, batch schedules, career guidance, and fee information.
            </p>
          </div>
        </div>
      </section>

      {/* Direct Contact Details + Validated Enquiry Form */}
      <section className="bg-[#071A33] py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 items-start">
            {/* Academy Contact Card */}
            <div className="lg:col-span-5 space-y-6">
              <div className="rounded-sm border border-[#C6A45B]/30 bg-[#0B203D] p-7 sm:p-8 space-y-6">
                <div>
                  <p className="text-xs font-semibold tracking-[0.18em] uppercase text-[#E5CD96]">
                    Official Admissions Office
                  </p>
                  <h2 className="mt-2 font-serif text-3xl font-semibold text-white">
                    {ACADEMY.name}
                  </h2>
                  <p className="mt-1 font-serif text-base italic text-[#E5CD96]">
                    {ACADEMY.tagline}
                  </p>
                </div>

                <div className="h-px w-full bg-[#C6A45B]/20" />

                <ul className="space-y-4 text-sm text-[#F5F6F8]/85">
                  <li className="flex items-start gap-3.5">
                    <MapPin className="h-5 w-5 text-[#C6A45B] mt-0.5 shrink-0" />
                    <div>
                      <p className="text-xs font-semibold tracking-wider uppercase text-[#E5CD96]">
                        Address
                      </p>
                      <p className="mt-0.5 leading-relaxed">{ACADEMY.address.full}</p>
                    </div>
                  </li>

                  <li className="flex items-start gap-3.5">
                    <Phone className="h-5 w-5 text-[#C6A45B] mt-0.5 shrink-0" />
                    <div>
                      <p className="text-xs font-semibold tracking-wider uppercase text-[#E5CD96]">
                        Phone &amp; WhatsApp
                      </p>
                      <a
                        href={`tel:${ACADEMY.phone.e164}`}
                        className="mt-0.5 block text-base font-semibold text-white tabular-nums hover:text-[#E5CD96] transition-colors"
                      >
                        {ACADEMY.phone.display}
                      </a>
                    </div>
                  </li>

                  <li className="flex items-start gap-3.5">
                    <User className="h-5 w-5 text-[#C6A45B] mt-0.5 shrink-0" />
                    <div>
                      <p className="text-xs font-semibold tracking-wider uppercase text-[#E5CD96]">
                        Founder
                      </p>
                      <p className="mt-0.5">{ACADEMY.director}</p>
                    </div>
                  </li>

                  <li className="flex items-start gap-3.5">
                    <Mail className="h-5 w-5 text-[#C6A45B] mt-0.5 shrink-0" />
                    <div>
                      <p className="text-xs font-semibold tracking-wider uppercase text-[#E5CD96]">
                        Official Email
                      </p>
                      <a
                        href={`mailto:${ACADEMY.email}`}
                        className="mt-0.5 block break-all hover:text-[#E5CD96] transition-colors"
                      >
                        {ACADEMY.email}
                      </a>
                    </div>
                  </li>

                  <li className="flex items-start gap-3.5">
                    <Instagram className="h-5 w-5 text-[#C6A45B] mt-0.5 shrink-0" />
                    <div>
                      <p className="text-xs font-semibold tracking-wider uppercase text-[#E5CD96]">
                        Instagram
                      </p>
                      <a
                        href={ACADEMY.instagram}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-0.5 block hover:text-[#E5CD96] transition-colors"
                      >
                        @avemariaaviation
                      </a>
                    </div>
                  </li>
                </ul>

                <div className="pt-2 grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <a
                    href={`tel:${ACADEMY.phone.e164}`}
                    className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-sm bg-[#C6A45B] px-4 py-2.5 text-xs font-semibold tracking-[0.12em] uppercase text-[#071A33] hover:bg-[#D8BA74] transition-colors whitespace-nowrap"
                  >
                    <Phone className="h-4 w-4" />
                    <span>Click to Call</span>
                  </a>
                  <a
                    href={ACADEMY.whatsapp.getUrl()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-sm border border-[#C6A45B]/55 px-4 py-2.5 text-xs font-semibold tracking-[0.12em] uppercase text-[#E5CD96] hover:border-[#E5CD96] hover:text-white transition-colors whitespace-nowrap"
                  >
                    <MessageCircle className="h-4 w-4" />
                    <span>WhatsApp Chat</span>
                  </a>
                </div>
              </div>
            </div>

            {/* Real Validated Admission Enquiry Form */}
            <div className="lg:col-span-7 space-y-4">
              <AdmissionEnquiryForm
                defaultProgramme={preselectedProgramme ?? 'Ground Staff Management'}
                onOpenAdmissionsDesk={() => onNavigate?.('/admissions-desk')}
              />
              {onNavigate && (
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 rounded-sm border border-[#C6A45B]/25 bg-[#041021]/80 px-5 py-3.5 text-xs text-[#F5F6F8]/75">
                  <div className="flex items-center gap-2.5">
                    <FileSpreadsheet className="h-4 w-4 text-[#C6A45B] shrink-0" />
                    <span>
                      Academy Staff: Manage enquiries &amp; sync with Google Sheets &amp;
                      Gmail ({ACADEMY.email}).
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigate('/admissions-desk')}
                    className="font-semibold uppercase tracking-[0.1em] text-[#E5CD96] hover:text-white transition-colors whitespace-nowrap text-left sm:text-right cursor-pointer"
                  >
                    Open Admissions Desk →
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Interactive Google Maps Section */}
          <div className="mt-16 space-y-5">
            <div>
              <p className="text-xs font-semibold tracking-[0.2em] uppercase text-[#E5CD96]">
                Campus Location · Interactive Map
              </p>
              <h2 className="mt-2 font-serif text-3xl font-semibold text-white">
                Visit Ave Maria Aviation Academy in Colachel
              </h2>
            </div>
            <CampusMap />
          </div>
        </div>
      </section>

      <BrochureSection />
    </div>
  );
}
