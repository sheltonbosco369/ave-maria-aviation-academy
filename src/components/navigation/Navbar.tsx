import { useEffect, useState } from 'react';
import { Menu, Phone, X } from 'lucide-react';
import { NAV_ITEMS } from '../../data/navigation';
import { ACADEMY } from '../../data/academy';
import { BrandMark } from '../branding/BrandMark';

interface NavbarProps {
  currentPath: string;
  onNavigate: (path: string) => void;
}

export function Navbar({ currentPath, onNavigate }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 24);
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLinkClick = (path: string) => {
    setMobileOpen(false);
    onNavigate(path);
  };

  return (
    <header
      className={`sticky top-0 z-40 w-full transition-colors duration-300 ${
        scrolled
          ? 'bg-[#071A33]/96 border-b border-[#C6A45B]/25 shadow-lg shadow-[#041021]/30'
          : 'bg-[#071A33]/88 border-b border-[#C6A45B]/15'
      }`}
    >
      <div className="mx-auto flex h-16 lg:h-[74px] max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Single-line Official Brand Mark */}
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            handleLinkClick('/');
          }}
          className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C6A45B] rounded-sm shrink-0"
          aria-label="Ave Maria Aviation Academy Home"
        >
          <span className="hidden xl:inline-flex">
            <BrandMark tone="dark" />
          </span>
          <span className="inline-flex xl:hidden">
            <BrandMark compact tone="dark" />
          </span>
        </a>

        {/* Zone 2: Clean Single-Line Navigation Links */}
        <nav
          aria-label="Primary Navigation"
          className="hidden lg:flex items-center gap-7"
        >
          {NAV_ITEMS.map((item) => {
            const isActive =
              item.path === '/'
                ? currentPath === '/'
                : currentPath.startsWith(item.path);
            return (
              <a
                key={item.path}
                href={item.path}
                onClick={(e) => {
                  e.preventDefault();
                  handleLinkClick(item.path);
                }}
                aria-current={isActive ? 'page' : undefined}
                className={`relative py-1 text-sm font-medium tracking-wide transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C6A45B] rounded-sm ${
                  isActive
                    ? 'text-[#E5CD96]'
                    : 'text-[#F5F6F8]/85 hover:text-[#E5CD96]'
                }`}
              >
                {item.label}
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-0 -bottom-0.5 h-[1.5px] bg-[#C6A45B] transition-transform duration-200 origin-left ${
                    isActive ? 'scale-x-100' : 'scale-x-0'
                  }`}
                />
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Single Primary Action (Desktop) / Mobile Menu Trigger */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => handleLinkClick('/contact')}
            className="hidden lg:inline-flex items-center justify-center rounded-sm bg-[#C6A45B] px-5 py-2.5 text-xs font-semibold tracking-[0.12em] uppercase text-[#071A33] hover:bg-[#D8BA74] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5CD96] focus-visible:ring-offset-2 focus-visible:ring-offset-[#071A33] cursor-pointer"
          >
            Enquire Now
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex lg:hidden h-11 w-11 items-center justify-center rounded-sm border border-[#C6A45B]/35 text-[#E5CD96] hover:border-[#C6A45B] transition-colors"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Responsive Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-[#C6A45B]/20 bg-[#051428] px-5 py-5">
          <nav aria-label="Mobile Navigation" className="flex flex-col space-y-1">
            {NAV_ITEMS.map((item) => {
              const isActive =
                item.path === '/'
                  ? currentPath === '/'
                  : currentPath.startsWith(item.path);
              return (
                <a
                  key={item.path}
                  href={item.path}
                  onClick={(e) => {
                    e.preventDefault();
                    handleLinkClick(item.path);
                  }}
                  aria-current={isActive ? 'page' : undefined}
                  className={`flex min-h-[44px] items-center justify-between border-b border-[#C6A45B]/10 py-2.5 text-base font-medium transition-colors ${
                    isActive ? 'text-[#E5CD96]' : 'text-[#F5F6F8]/90 hover:text-[#E5CD96]'
                  }`}
                >
                  <span>{item.label}</span>
                </a>
              );
            })}
          </nav>

          <div className="mt-5 flex flex-col gap-3">
            <button
              type="button"
              onClick={() => handleLinkClick('/contact')}
              className="flex min-h-[44px] w-full items-center justify-center rounded-sm bg-[#C6A45B] px-5 py-3 text-xs font-semibold tracking-[0.14em] uppercase text-[#071A33]"
            >
              Enquire Now
            </button>
            <div className="grid grid-cols-2 gap-2.5">
              <a
                href={`tel:${ACADEMY.phone.e164}`}
                className="flex min-h-[44px] items-center justify-center gap-2 rounded-sm border border-[#C6A45B]/35 px-3 py-2.5 text-xs font-medium text-[#F5F6F8]"
              >
                <Phone className="h-3.5 w-3.5 text-[#E5CD96]" />
                <span>Call Admissions</span>
              </a>
              <a
                href={ACADEMY.whatsapp.getUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-[44px] items-center justify-center rounded-sm border border-[#C6A45B]/35 px-3 py-2.5 text-xs font-medium text-[#E5CD96]"
              >
                WhatsApp Chat
              </a>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
