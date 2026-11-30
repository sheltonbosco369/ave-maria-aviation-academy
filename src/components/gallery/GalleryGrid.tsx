import { useEffect, useRef, useState, type MouseEvent } from 'react';
import {
  Camera,
  ChevronLeft,
  ChevronRight,
  Film,
  Instagram,
  Maximize2,
  Play,
  X,
} from 'lucide-react';
import {
  GALLERY_CATEGORIES,
  GALLERY_ITEMS,
  type GalleryCategory,
  type GalleryItem,
} from '../../data/gallery';
import { ACADEMY } from '../../data/academy';

interface GalleryGridProps {
  previewOnly?: boolean;
  onViewAll?: () => void;
}

interface Gallery3DImageCardProps {
  item: GalleryItem;
  idx: number;
  previewOnly: boolean;
  onSelect: (item: GalleryItem) => void;
}

function Gallery3DImageCard({
  item,
  idx,
  previewOnly,
  onSelect,
}: Gallery3DImageCardProps) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [hovered, setHovered] = useState(false);
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0, glareX: 50, glareY: 35 });

  const motionClass = `gallery-motion-${idx % 6}`;
  const floatClass = `gallery-3d-float-${idx % 6}`;
  const indexLabel = String(idx + 1).padStart(2, '0');

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const rotateY = (px - 0.5) * 20; // -10deg to +10deg
    const rotateX = (0.5 - py) * 16; // -8deg to +8deg
    setTilt({
      rotateX,
      rotateY,
      glareX: px * 100,
      glareY: py * 100,
    });
  };

  const handleMouseEnter = () => {
    setHovered(true);
  };

  const handleMouseLeave = () => {
    setHovered(false);
    setTilt({ rotateX: 0, rotateY: 0, glareX: 50, glareY: 35 });
  };

  const aspectClass = previewOnly
    ? 'aspect-[16/10]'
    : item.aspect === 'wide'
      ? 'aspect-[16/10]'
      : item.aspect === 'portrait'
        ? 'aspect-[3/4] object-top'
        : 'aspect-[4/3]';

  return (
    <figure className="gallery-3d-stage break-inside-avoid">
      <div
        ref={cardRef}
        onMouseMove={handleMouseMove}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        className={`gallery-3d-surface group relative rounded-sm ${!hovered ? floatClass : ''}`}
        style={{
          transform: hovered
            ? `rotateX(${tilt.rotateX.toFixed(2)}deg) rotateY(${tilt.rotateY.toFixed(2)}deg) translateZ(18px) scale3d(1.03, 1.03, 1.03)`
            : undefined,
          transition: hovered
            ? 'transform 110ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 260ms ease'
            : 'transform 520ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 400ms ease',
          boxShadow: hovered
            ? '0 28px 52px -18px rgba(2, 10, 24, 0.88), 0 0 28px -6px rgba(198, 164, 91, 0.38)'
            : '0 18px 34px -18px rgba(2, 10, 24, 0.72), 0 0 0 1px rgba(198, 164, 91, 0.12)',
        }}
      >
        <button
          type="button"
          onClick={() => onSelect(item)}
          className="relative block w-full text-left rounded-sm border border-[#C6A45B]/45 bg-[#091C36] group-hover:border-[#E5CD96] transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5CD96] cursor-pointer"
          style={{ transformStyle: 'preserve-3d' }}
          aria-label={`Inspect ${item.title} full screen`}
        >
          {/* Clipped Media & Specular Lighting Surface */}
          <div className="relative overflow-hidden rounded-sm">
            <img
              src={item.src}
              alt={item.title}
              loading="lazy"
              referrerPolicy="no-referrer"
              className={`w-full object-cover ${item.aspect === 'portrait' ? 'object-top' : 'object-center'} ${motionClass} ${aspectClass}`}
              style={
                hovered
                  ? {
                      transform: `scale(1.12) translate3d(${(-tilt.rotateY * 0.45).toFixed(1)}px, ${(tilt.rotateX * 0.45).toFixed(1)}px, 0)`,
                      transition: 'transform 160ms ease-out',
                    }
                  : undefined
              }
            />

            {/* Editorial Vignette & Bottom Contrast Scrim */}
            <div
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'linear-gradient(to top, rgba(4,16,33,0.92) 0%, rgba(7,26,51,0.3) 48%, rgba(7,26,51,0.14) 100%)',
              }}
            />

            {/* Ambient Metallic Champagne-Gold Sweep Sheen */}
            <div
              className="pointer-events-none absolute inset-y-0 -left-1/3 w-1/3 gallery-3d-sheen"
              style={{
                animationDelay: `${idx * 1.4}s`,
                background:
                  'linear-gradient(90deg, transparent 0%, rgba(229,205,150,0.22) 50%, transparent 100%)',
              }}
            />

            {/* Interactive Pointer-Tracked 3D Specular Highlight */}
            <div
              className="pointer-events-none absolute inset-0 transition-opacity duration-300"
              style={{
                opacity: hovered ? 0.95 : 0,
                background: `radial-gradient(circle 230px at ${tilt.glareX}% ${tilt.glareY}%, rgba(229, 205, 150, 0.28), rgba(198, 164, 91, 0.08) 42%, transparent 72%)`,
              }}
            />
          </div>

          {/* 3D Elevated Inner Gold Architectural Frame (Z +18px) */}
          <div
            className="pointer-events-none absolute inset-2.5 rounded-[2px] border border-[#E5CD96]/20 group-hover:border-[#E5CD96]/55 transition-colors duration-300"
            style={{ transform: 'translateZ(18px)' }}
          >
            <span className="absolute -top-px -left-px h-3.5 w-3.5 border-t-2 border-l-2 border-[#E5CD96]/80" />
            <span className="absolute -bottom-px -right-px h-3.5 w-3.5 border-b-2 border-r-2 border-[#E5CD96]/80" />
          </div>

          {/* 3D Floating Index Emblem (Top Left, Z +30px) */}
          <div
            className="pointer-events-none absolute top-4 left-4 flex items-center gap-2"
            style={{ transform: 'translateZ(30px)' }}
          >
            <span className="font-serif text-xs font-semibold tracking-[0.2em] text-[#E5CD96] drop-shadow-[0_2px_6px_rgba(4,16,33,0.9)] tabular-nums">
              {indexLabel}
            </span>
            <span className="h-px w-5 bg-[#C6A45B]/75 group-hover:w-8 group-hover:bg-[#E5CD96] transition-all duration-300" />
          </div>

          {/* 3D Floating Expand Action Icon (Top Right, Z +34px) */}
          <div
            className="absolute top-3.5 right-3.5 inline-flex h-9 w-9 items-center justify-center rounded-sm border border-[#C6A45B]/45 bg-[#071A33]/85 text-[#E5CD96] shadow-lg group-hover:border-[#E5CD96] group-hover:bg-[#C6A45B] group-hover:text-[#071A33] transition-colors duration-200"
            style={{ transform: 'translateZ(34px)' }}
          >
            <Maximize2 className="h-4 w-4" />
          </div>

          {/* 3D Floating Typography Layer (Bottom, Z +36px) */}
          <div
            className="pointer-events-none absolute bottom-4 left-5 right-5"
            style={{ transform: 'translateZ(36px)' }}
          >
            <p className="text-[11px] font-semibold tracking-[0.16em] uppercase text-[#E5CD96] drop-shadow-[0_2px_6px_rgba(4,16,33,0.95)]">
              {item.category}
            </p>
            <p className="mt-1 font-serif text-xl font-semibold leading-snug text-white drop-shadow-[0_4px_12px_rgba(4,16,33,0.95)]">
              {item.title}
            </p>
            <div className="mt-2 h-[1.5px] w-10 bg-[#C6A45B]/80 group-hover:w-20 group-hover:bg-[#E5CD96] transition-all duration-300" />
          </div>
        </button>
      </div>
    </figure>
  );
}

export function GalleryGrid({ previewOnly = false, onViewAll }: GalleryGridProps) {
  const [activeCategory, setActiveCategory] = useState<GalleryCategory>('All');
  const [lightboxItem, setLightboxItem] = useState<GalleryItem | null>(null);

  const visibleItems = previewOnly
    ? GALLERY_ITEMS.slice(0, 6)
    : activeCategory === 'All'
      ? GALLERY_ITEMS
      : GALLERY_ITEMS.filter((item) => item.category === activeCategory);

  const lightboxIndex = lightboxItem
    ? visibleItems.findIndex((i) => i.id === lightboxItem.id)
    : -1;

  useEffect(() => {
    if (!lightboxItem) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxItem(null);
      if (e.key === 'ArrowRight' && visibleItems.length > 1) {
        const next = visibleItems[(lightboxIndex + 1) % visibleItems.length];
        setLightboxItem(next);
      }
      if (e.key === 'ArrowLeft' && visibleItems.length > 1) {
        const prev =
          visibleItems[(lightboxIndex - 1 + visibleItems.length) % visibleItems.length];
        setLightboxItem(prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxItem, lightboxIndex, visibleItems]);

  return (
    <div>
      {!previewOnly && (
        <div
          role="tablist"
          aria-label="Gallery categories"
          className="mb-10 flex flex-wrap items-center gap-2 border-b border-[#C6A45B]/20 pb-5"
        >
          {GALLERY_CATEGORIES.map((category) => {
            const active = activeCategory === category;
            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveCategory(category)}
                className={`min-h-[40px] rounded-sm px-4 py-2 text-xs font-semibold tracking-wide transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#C6A45B] text-[#071A33]'
                    : 'bg-[#0B203D] text-[#F5F6F8]/80 hover:bg-[#143054] hover:text-white'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>
      )}

      {/* 3D Animated 3x2 Showcase Grid for Homepage Preview; Responsive Masonry for Full Gallery */}
      <div
        className={
          previewOnly
            ? 'grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3 py-2'
            : 'columns-1 gap-7 space-y-7 sm:columns-2 lg:columns-3'
        }
      >
        {visibleItems.map((item, idx) => {
          const motionClass = `gallery-motion-${idx % 6}`;

          if (item.mediaType === 'image' && item.src) {
            return (
              <Gallery3DImageCard
                key={item.id}
                item={item}
                idx={idx}
                previewOnly={previewOnly}
                onSelect={setLightboxItem}
              />
            );
          }

          return (
            <figure
              key={item.id}
              className="group relative break-inside-avoid overflow-hidden rounded-sm border border-[#C6A45B]/30 bg-[#0B203D] transition-all duration-300 hover:border-[#C6A45B]/80 hover:-translate-y-0.5 hover:shadow-[0_20px_40px_-20px_rgba(198,164,91,0.28)]"
            >
              {item.mediaType === 'video' && item.src ? (
                <button
                  type="button"
                  onClick={() => setLightboxItem(item)}
                  className="block w-full text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5CD96] cursor-pointer"
                  aria-label={`Play video: ${item.title}`}
                >
                  <div className="relative overflow-hidden bg-[#041021]">
                    {item.poster ? (
                      <img
                        src={item.poster}
                        alt={item.title}
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        className={`w-full aspect-[3/4] object-cover object-top ${motionClass}`}
                      />
                    ) : (
                      <video
                        src={item.src}
                        muted
                        playsInline
                        preload="metadata"
                        className="w-full aspect-[3/4] object-cover"
                      />
                    )}
                    <div
                      className="pointer-events-none absolute inset-0"
                      style={{
                        background:
                          'linear-gradient(to top, rgba(7,26,51,0.92) 0%, rgba(7,26,51,0.28) 50%, rgba(7,26,51,0.18) 100%)',
                      }}
                    />
                    <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                      <span className="inline-flex h-14 w-14 items-center justify-center rounded-full border border-[#E5CD96] bg-[#071A33]/85 text-[#E5CD96] shadow-xl transition-transform duration-200 group-hover:scale-105 group-hover:bg-[#C6A45B] group-hover:text-[#071A33]">
                        <Play className="h-5 w-5 translate-x-0.5 fill-current" />
                      </span>
                    </div>
                    <div className="absolute bottom-3 left-4 right-4">
                      <p className="text-[11px] font-medium tracking-[0.12em] uppercase text-[#E5CD96] tabular-nums">
                        {item.category} · Film{item.duration ? ` · ${item.duration}` : ''}
                      </p>
                      <p className="mt-0.5 font-serif text-lg font-semibold text-white">
                        {item.title}
                      </p>
                    </div>
                  </div>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setLightboxItem(item)}
                  className="flex w-full flex-col justify-between p-7 text-left min-h-[240px] bg-gradient-to-br from-[#0E2747] to-[#071A33] hover:from-[#123157] transition-colors cursor-pointer"
                  aria-label={`View media slot details for ${item.title}`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-medium tracking-[0.14em] uppercase text-[#E5CD96]">
                      {item.category}
                    </span>
                    {item.mediaType === 'placeholder-video' ? (
                      <Film className="h-5 w-5 text-[#C6A45B]" />
                    ) : (
                      <Camera className="h-5 w-5 text-[#C6A45B]" />
                    )}
                  </div>

                  <div className="my-6">
                    <h3 className="font-serif text-xl font-semibold text-white">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-[#F5F6F8]/75">
                      {item.caption}
                    </p>
                  </div>

                  <div className="border-t border-[#C6A45B]/20 pt-3 flex items-center justify-between text-[11px] text-[#E5CD96]/85">
                    <span>Original Academy Media Slot</span>
                    <span className="font-mono text-[10px] text-[#F5F6F8]/60">
                      {item.assetSlot}
                    </span>
                  </div>
                </button>
              )}
            </figure>
          );
        })}
      </div>

      {/* Bottom Gallery Actions */}
      <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-[#C6A45B]/20 pt-6">
        <a
          href={ACADEMY.instagram}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-[44px] items-center gap-2.5 rounded-sm border border-[#C6A45B]/50 px-5 py-2.5 text-xs font-semibold tracking-[0.14em] uppercase text-[#E5CD96] hover:border-[#E5CD96] hover:text-white transition-colors"
        >
          <Instagram className="h-4 w-4" />
          <span>Follow @avemariaaviation on Instagram</span>
        </a>

        {previewOnly && onViewAll && (
          <button
            type="button"
            onClick={onViewAll}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-sm bg-[#C6A45B] px-6 py-2.5 text-xs font-semibold tracking-[0.14em] uppercase text-[#071A33] hover:bg-[#D8BA74] transition-colors cursor-pointer"
          >
            <span>Explore Full Gallery</span>
          </button>
        )}
      </div>

      {/* Accessible Full-Screen Lightbox */}
      {lightboxItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={lightboxItem.title}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#041021]/95 p-4 sm:p-8"
          onClick={() => setLightboxItem(null)}
        >
          <div
            className="relative w-full max-w-4xl overflow-hidden rounded-sm border border-[#C6A45B]/40 bg-[#071A33] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#C6A45B]/20 px-5 py-3.5">
              <div>
                <p className="text-[11px] font-semibold tracking-[0.16em] uppercase text-[#E5CD96]">
                  {lightboxItem.category} · {ACADEMY.name}
                </p>
                <h3 className="font-serif text-xl font-semibold text-white">
                  {lightboxItem.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setLightboxItem(null)}
                aria-label="Close lightbox"
                className="inline-flex h-10 w-10 items-center justify-center rounded-sm border border-[#C6A45B]/35 text-[#E5CD96] hover:border-[#E5CD96] hover:text-white cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="relative bg-[#041021]">
              {lightboxItem.mediaType === 'image' && lightboxItem.src ? (
                <img
                  src={lightboxItem.src}
                  alt={lightboxItem.title}
                  referrerPolicy="no-referrer"
                  className="max-h-[68vh] w-full object-contain"
                />
              ) : lightboxItem.mediaType === 'video' && lightboxItem.src ? (
                <video
                  key={lightboxItem.id}
                  src={lightboxItem.src}
                  poster={lightboxItem.poster}
                  controls
                  autoPlay
                  playsInline
                  className="max-h-[70vh] w-full object-contain"
                />
              ) : (
                <div className="flex min-h-[340px] flex-col items-center justify-center p-10 text-center">
                  {lightboxItem.mediaType === 'placeholder-video' ? (
                    <Film className="h-12 w-12 text-[#C6A45B]" />
                  ) : (
                    <Camera className="h-12 w-12 text-[#C6A45B]" />
                  )}
                  <p className="mt-4 font-serif text-2xl text-white">
                    {lightboxItem.title}
                  </p>
                  <p className="mt-2 max-w-md text-sm text-[#F5F6F8]/80">
                    {lightboxItem.caption}
                  </p>
                  <p className="mt-4 font-mono text-xs text-[#E5CD96]">
                    Asset Path: {lightboxItem.assetSlot}
                  </p>
                </div>
              )}

              {visibleItems.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxItem(
                        visibleItems[
                          (lightboxIndex - 1 + visibleItems.length) % visibleItems.length
                        ],
                      )
                    }
                    aria-label="Previous item"
                    className="absolute left-3 top-1/2 -translate-y-1/2 inline-flex h-11 w-11 items-center justify-center rounded-sm bg-[#071A33]/90 border border-[#C6A45B]/40 text-[#E5CD96] hover:bg-[#C6A45B] hover:text-[#071A33] cursor-pointer"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxItem(
                        visibleItems[(lightboxIndex + 1) % visibleItems.length],
                      )
                    }
                    aria-label="Next item"
                    className="absolute right-3 top-1/2 -translate-y-1/2 inline-flex h-11 w-11 items-center justify-center rounded-sm bg-[#071A33]/90 border border-[#C6A45B]/40 text-[#E5CD96] hover:bg-[#C6A45B] hover:text-[#071A33] cursor-pointer"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </>
              )}
            </div>

            <div className="px-5 py-4 text-xs text-[#F5F6F8]/75 flex flex-wrap items-center justify-between gap-2">
              <span>{lightboxItem.caption}</span>
              <span className="tabular-nums text-[#E5CD96]">
                {lightboxIndex + 1} / {visibleItems.length}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
