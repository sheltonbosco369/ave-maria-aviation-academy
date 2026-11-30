import { ACADEMY } from '../data/academy';
import { GalleryGrid } from '../components/gallery/GalleryGrid';
import { AdmissionsCtaBand } from '../components/layout/AdmissionsCtaBand';

interface GalleryPageProps {
  onNavigate: (path: string) => void;
}

export function GalleryPage({ onNavigate }: GalleryPageProps) {
  return (
    <div>
      {/* Header */}
      <section className="bg-[#071A33] border-b border-[#C6A45B]/20 py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl space-y-4">
            <p className="text-xs font-semibold tracking-[0.2em] uppercase text-[#E5CD96]">
              Gallery · {ACADEMY.name}
            </p>
            <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-semibold leading-tight text-white">
              A Glimpse Into Ave Maria
            </h1>
            <p className="text-base sm:text-lg leading-relaxed text-[#F5F6F8]/80">
              Filter by training category to view aviation editorial showcases and
              dedicated original academy photography and video slots. Select any
              card for full-screen lightbox viewing.
            </p>
          </div>
        </div>
      </section>

      {/* Filterable Masonry Gallery */}
      <section className="bg-[#071A33] py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <GalleryGrid />
        </div>
      </section>

      <AdmissionsCtaBand onEnquire={() => onNavigate('/contact')} />
    </div>
  );
}
