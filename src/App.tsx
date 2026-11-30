import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ROUTE_META } from './data/navigation';
import { Navbar } from './components/navigation/Navbar';
import { Footer } from './components/footer/Footer';
import { WhatsAppButton } from './components/layout/WhatsAppButton';
import { HomePage } from './pages/HomePage';
import { AboutPage } from './pages/AboutPage';
import { CoursesPage } from './pages/CoursesPage';
import { CourseDetailPage } from './pages/CourseDetailPage';
import { WhyChooseUsPage } from './pages/WhyChooseUsPage';
import { GalleryPage } from './pages/GalleryPage';
import { ContactPage } from './pages/ContactPage';
import { AdmissionsDeskPage } from './pages/AdmissionsDeskPage';
import { useReducedMotion } from './lib/webgl';
import { getBasePath } from './lib/assetUrl';

const BASE_PREFIX = getBasePath().replace(/\/+$/, '');

function stripBasePath(pathname: string): string {
  if (BASE_PREFIX && (pathname === BASE_PREFIX || pathname.startsWith(`${BASE_PREFIX}/`))) {
    return pathname.slice(BASE_PREFIX.length) || '/';
  }
  return pathname;
}

function toBrowserPath(routePath: string): string {
  const normalized = routePath === '/' ? '/' : routePath.replace(/\/+$/, '');
  if (!BASE_PREFIX) return normalized;
  return normalized === '/' ? `${BASE_PREFIX}/` : `${BASE_PREFIX}${normalized}`;
}

function normalizePath(pathname: string): string {
  const stripped = stripBasePath(pathname);
  const clean = stripped.replace(/\/+$/, '') || '/';
  if (clean in ROUTE_META) return clean;
  return '/';
}

export default function App() {
  const [currentPath, setCurrentPath] = useState<string>(() =>
    typeof window !== 'undefined' ? normalizePath(window.location.pathname) : '/',
  );
  const [preselectedProgramme, setPreselectedProgramme] = useState<
    'Ground Staff Management' | 'Cabin Crew Management' | undefined
  >(undefined);
  const [gmpQuotaReached, setGmpQuotaReached] = useState(false);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const onQuotaExceeded = () => setGmpQuotaReached(true);
    window.addEventListener('gmp-quota-exceeded', onQuotaExceeded);
    return () => window.removeEventListener('gmp-quota-exceeded', onQuotaExceeded);
  }, []);

  useEffect(() => {
    const onPopState = () => {
      setCurrentPath(normalizePath(window.location.pathname));
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Update per-page SEO title, description, Open Graph tags, and canonical URL
  useEffect(() => {
    const meta = ROUTE_META[currentPath] ?? ROUTE_META['/'];
    document.title = meta.title;

    const descEl = document.querySelector('meta[name="description"]');
    if (descEl) descEl.setAttribute('content', meta.description);

    const ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) ogTitle.setAttribute('content', meta.title);

    const ogDesc = document.querySelector('meta[property="og:description"]');
    if (ogDesc) ogDesc.setAttribute('content', meta.description);

    const canonicalUrl = window.location.origin + toBrowserPath(currentPath);
    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', canonicalUrl);
  }, [currentPath]);

  const navigate = useCallback((path: string) => {
    const target = normalizePath(path);
    const browserPath = toBrowserPath(target);
    if (browserPath !== window.location.pathname) {
      window.history.pushState({}, '', browserPath);
    }
    setCurrentPath(target);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleEnquireCourse = useCallback(
    (programme: 'Ground Staff Management' | 'Cabin Crew Management') => {
      setPreselectedProgramme(programme);
      navigate('/contact');
    },
    [navigate],
  );

  const renderPage = () => {
    switch (currentPath) {
      case '/about':
        return <AboutPage onNavigate={navigate} />;
      case '/courses':
        return (
          <CoursesPage
            onNavigate={navigate}
            onEnquireCourse={handleEnquireCourse}
          />
        );
      case '/courses/ground-staff-management':
        return (
          <CourseDetailPage
            courseId="ground-staff-management"
            onNavigate={navigate}
            onEnquireCourse={handleEnquireCourse}
          />
        );
      case '/courses/cabin-crew-management':
        return (
          <CourseDetailPage
            courseId="cabin-crew-management"
            onNavigate={navigate}
            onEnquireCourse={handleEnquireCourse}
          />
        );
      case '/why-choose-us':
        return <WhyChooseUsPage onNavigate={navigate} />;
      case '/gallery':
        return <GalleryPage onNavigate={navigate} />;
      case '/contact':
        return (
          <ContactPage
            preselectedProgramme={preselectedProgramme}
            onNavigate={navigate}
          />
        );
      case '/admissions-desk':
        return <AdmissionsDeskPage onNavigate={navigate} />;
      case '/':
      default:
        return <HomePage onNavigate={navigate} />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#071A33] text-[#F5F6F8]">
      {gmpQuotaReached && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}

      <Navbar currentPath={currentPath} onNavigate={navigate} />

      <main className="flex-1">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentPath}
            initial={reducedMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reducedMotion ? undefined : { opacity: 0, y: -6 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
          >
            {renderPage()}
          </motion.div>
        </AnimatePresence>
      </main>

      <Footer onNavigate={navigate} />
      <WhatsAppButton />
    </div>
  );
}
