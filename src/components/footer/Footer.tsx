import { useState } from 'react';
import {
  Check,
  Download,
  ExternalLink,
  FileSpreadsheet,
  Instagram,
  Loader2,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
} from 'lucide-react';
import { ACADEMY } from '../../data/academy';
import { NAV_ITEMS } from '../../data/navigation';
import { downloadCourseBrochurePdf } from '../../lib/brochurePdf';
import { BrandMark } from '../branding/BrandMark';

interface FooterProps {
  onNavigate: (path: string) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  const year = new Date().getFullYear();
  const [brochureState, setBrochureState] = useState<'idle' | 'loading' | 'done'>('idle');

  const handleDownloadBrochure = async () => {
    if (brochureState === 'loading') return;
    setBrochureState('loading');
    try {
      await downloadCourseBrochurePdf();
      setBrochureState('done');
      window.setTimeout(() => setBrochureState('idle'), 3500);
    } catch {
      setBrochureState('idle');
    }
  };

  return (
    <footer className="border-t border-[#C6A45B]/25 bg-[#041021] text-[#F5F6F8]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-12">
          {/* Column 1: Brand & Motto */}
          <div className="lg:col-span-4 space-y-5">
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/');
              }}
              className="inline-block"
            >
              <BrandMark tone="dark" />
            </a>
            <p className="text-xs font-semibold tracking-[0.18em] uppercase text-[#E5CD96]">
              {ACADEMY.tagline.toUpperCase()}
            </p>
            <p className="max-w-sm text-sm leading-relaxed text-[#F5F6F8]/72">
              Nurturing high-caliber aeronautical professionals and commercial flight
              crew with elite training standards and international syllabus discipline.
            </p>
            <div className="pt-1">
              <button
                type="button"
                onClick={handleDownloadBrochure}
                disabled={brochureState === 'loading'}
                className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.12em] uppercase text-[#E5CD96] hover:text-white disabled:opacity-75 transition-colors cursor-pointer"
              >
                {brochureState === 'loading' ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Preparing Brochure PDF...</span>
                  </>
                ) : brochureState === 'done' ? (
                  <>
                    <Check className="h-4 w-4" />
                    <span>Brochure Downloaded</span>
                  </>
                ) : (
                  <>
                    <Download className="h-4 w-4" />
                    <span>Download Programme Brochure (PDF)</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Column 2: Academy Leadership */}
          <div className="lg:col-span-3 space-y-4">
            <div className="space-y-2.5">
              <h3 className="text-xs font-semibold tracking-[0.2em] uppercase text-white">
                Academy Leadership
              </h3>
              <div className="h-[2px] w-8 bg-[#C6A45B]" />
            </div>
            <div className="space-y-1.5 text-sm">
              <p className="text-xs text-[#F5F6F8]/65">{ACADEMY.directorTitle}</p>
              <p className="font-serif text-lg font-semibold text-white">
                {ACADEMY.director}
              </p>
              <p className="text-xs leading-relaxed text-[#F5F6F8]/70">
                {ACADEMY.leadershipBoard}
              </p>
            </div>
          </div>

          {/* Column 3: Academy Location */}
          <div className="lg:col-span-2 space-y-4">
            <div className="space-y-2.5">
              <h3 className="text-xs font-semibold tracking-[0.2em] uppercase text-white">
                Academy Location
              </h3>
              <div className="h-[2px] w-8 bg-[#C6A45B]" />
            </div>
            <div className="space-y-3 text-sm text-[#F5F6F8]/78">
              <p className="leading-relaxed">
                Palli Junction,
                <br />
                {ACADEMY.address.city}, {ACADEMY.address.district},
                <br />
                {ACADEMY.address.state} – {ACADEMY.address.postalCode},
                <br />
                {ACADEMY.address.country}
              </p>
              <div className="flex flex-col items-start gap-2.5 pt-0.5">
                <a
                  href={ACADEMY.address.mapsShareUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.06em] uppercase text-[#E5CD96] hover:text-white transition-colors"
                >
                  <MapPin className="h-4 w-4 text-[#C6A45B] shrink-0" />
                  <span>View on Google Maps</span>
                  <ExternalLink className="h-3 w-3 shrink-0 opacity-80" />
                </a>
                <a
                  href={`tel:${ACADEMY.phone.e164}`}
                  className="inline-flex items-center gap-2 font-semibold text-white tabular-nums hover:text-[#E5CD96] transition-colors"
                >
                  <Phone className="h-4 w-4 text-[#C6A45B] shrink-0" />
                  <span>{ACADEMY.phone.display}</span>
                </a>
              </div>
            </div>
          </div>

          {/* Column 4: Cadet Desk & Social */}
          <div className="lg:col-span-3 space-y-4">
            <div className="space-y-2.5">
              <h3 className="text-xs font-semibold tracking-[0.2em] uppercase text-white">
                Cadet Desk &amp; Social
              </h3>
              <div className="h-[2px] w-8 bg-[#C6A45B]" />
            </div>
            <p className="text-xs leading-relaxed text-[#F5F6F8]/72">
              Reach our admissions mentors directly via instant aviation hotline or
              social updates.
            </p>
            <ul className="space-y-3 text-sm text-[#E5CD96]">
              <li>
                <a
                  href={ACADEMY.whatsapp.getUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2.5 hover:text-white transition-colors"
                >
                  <MessageCircle className="h-4 w-4 text-[#C6A45B] shrink-0" />
                  <span>WhatsApp Enquiries</span>
                </a>
              </li>
              <li>
                <a
                  href={ACADEMY.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2.5 hover:text-white transition-colors"
                >
                  <Instagram className="h-4 w-4 text-[#C6A45B] shrink-0" />
                  <span>Official Instagram</span>
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${ACADEMY.email}`}
                  className="inline-flex items-center gap-2.5 hover:text-white transition-colors break-all"
                >
                  <Mail className="h-4 w-4 text-[#C6A45B] shrink-0" />
                  <span>{ACADEMY.email}</span>
                </a>
              </li>
              <li>
                <a
                  href="/admissions-desk"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/admissions-desk');
                  }}
                  className="inline-flex items-center gap-2.5 hover:text-white transition-colors"
                >
                  <FileSpreadsheet className="h-4 w-4 text-[#C6A45B] shrink-0" />
                  <span>Admissions Desk (Gmail &amp; Sheets)</span>
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Clean Single-Row Navigation Strip */}
        <nav
          aria-label="Footer navigation"
          className="mt-12 pt-8 border-t border-[#C6A45B]/20 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium tracking-wider uppercase text-[#F5F6F8]/75"
        >
          {NAV_ITEMS.map((item) => (
            <a
              key={item.path}
              href={item.path}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(item.path);
              }}
              className="hover:text-[#E5CD96] transition-colors whitespace-nowrap"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between text-xs text-[#F5F6F8]/60">
          <p>
            © {year} {ACADEMY.name}. All rights reserved.
          </p>
          <p>
            Location maps powered by Google Maps Platform (
            <a
              href="https://maps.google.com/help/terms_maps/"
              target="_blank"
              rel="noopener noreferrer"
              className="underline hover:text-[#E5CD96]"
            >
              Google Maps Terms
            </a>
            ).
          </p>
        </div>
      </div>
    </footer>
  );
}
