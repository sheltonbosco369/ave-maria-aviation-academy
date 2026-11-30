import { useEffect, useRef, useState } from 'react';
import {
  Maximize2,
  Pause,
  Play,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { ACADEMY } from '../../data/academy';
import { MEDIA } from '../../data/media';

interface AcademyFilm {
  id: string;
  number: string;
  category: string;
  title: string;
  duration: string;
  location: string;
  description: string;
  highlights: string[];
  src: string;
  poster: string;
}

const ACADEMY_FILMS: AcademyFilm[] = [
  {
    id: 'fun-learning-quiz',
    number: '01',
    category: 'Interactive Classroom & Fun Learning',
    title: 'Fun Learning & Aviation Quiz Challenge',
    duration: '0:28',
    location: 'Placed Batch 2024 Cadets · Colachel Campus',
    description:
      'Watch how joyful, engaging classroom drills build real airline confidence. Every uniformed cadet in this aviation quiz reel—including our featured Batch 2024 alumni above—has successfully secured placement in the aviation industry.',
    highlights: [
      'Live runway, IATA code (6E), FIDS & aircraft Q&A',
      'Featuring our placed Batch 2024 airport graduates',
      'Confidence-building fun learning at Palli Junction, Colachel',
    ],
    src: MEDIA.funLearningVideo,
    poster: MEDIA.funLearningPoster,
  },
  {
    id: 'airport-visit',
    number: '02',
    category: 'Practical Field Exposure',
    title: 'Student Airport Visit & In-Flight Exposure',
    duration: '0:25',
    location: 'Commercial Airport & Cabin Experience',
    description:
      'Step inside real airport operations alongside our uniformed cadets and Founder Sahaya Rahul Robinson—from departure terminal briefings and check-in counters to boarding a commercial passenger aircraft cabin.',
    highlights: [
      'Live departure terminal & check-in observation',
      'Guided on-site by Founder Sahaya Rahul Robinson',
      'Hands-on commercial aircraft cabin familiarisation',
    ],
    src: MEDIA.airportVisitVideo,
    poster: MEDIA.airportVisitPoster,
  },
  {
    id: 'onam-celebration',
    number: '03',
    category: 'Campus Culture & Traditions',
    title: 'Onam Celebration at the Academy',
    duration: '0:44',
    location: 'Colachel Campus · Kanyakumari District',
    description:
      'Beyond classroom discipline and aviation drills, our cadets build lifelong camaraderie through vibrant campus traditions—crafting an intricate floral Pookkalam and sharing a festive Onam feast together.',
    highlights: [
      'Traditional floral Pookkalam crafted by cadets',
      'Festive academy feast & student fellowship',
      'Warm campus spirit at Palli Road Junction, Colachel',
    ],
    src: MEDIA.onamCelebrationVideo,
    poster: MEDIA.onamCelebrationPoster,
  },
];

export function AcademyFilmsSection() {
  const videoRefs = useRef<Record<string, HTMLVideoElement | null>>({});
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [mutedMap, setMutedMap] = useState<Record<string, boolean>>({});
  const [modalFilm, setModalFilm] = useState<AcademyFilm | null>(null);

  useEffect(() => {
    if (!modalFilm) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setModalFilm(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [modalFilm]);

  const togglePlay = (filmId: string) => {
    const target = videoRefs.current[filmId];
    if (!target) return;

    if (!target.paused) {
      target.pause();
      setPlayingId(null);
      return;
    }

    // Pause any other currently playing reel so audio never collides
    Object.entries(videoRefs.current).forEach(([id, el]) => {
      if (id !== filmId && el && !el.paused) {
        el.pause();
      }
    });

    target
      .play()
      .then(() => setPlayingId(filmId))
      .catch(() => setPlayingId(null));
  };

  const toggleMute = (filmId: string) => {
    const target = videoRefs.current[filmId];
    if (!target) return;
    const nextMuted = !target.muted;
    target.muted = nextMuted;
    setMutedMap((prev) => ({ ...prev, [filmId]: nextMuted }));
  };

  const openCinemaModal = (film: AcademyFilm) => {
    // Pause inline videos before opening cinema lightbox
    Object.values(videoRefs.current).forEach((el) => {
      if (el && !el.paused) el.pause();
    });
    setPlayingId(null);
    setModalFilm(film);
  };

  return (
    <section className="reveal-section bg-[#0B203D] py-24 border-y border-[#C6A45B]/25 text-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl text-center space-y-4">
          <p className="text-xs font-semibold tracking-[0.22em] uppercase text-[#E5CD96]">
            Official Academy Reels · Fun Learning, Field Exposure &amp; Campus Life
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-semibold leading-tight text-white text-balance">
            EXPERIENCE LIFE AT AVE MARIA
          </h2>
          <div className="mx-auto h-px w-16 bg-[#C6A45B]" />
          <p className="text-base leading-relaxed text-[#F5F6F8]/80">
            Real moments from our interactive classroom quizzes with placed Batch 2024
            cadets, live airport exposure visits, and campus celebrations in Colachel.
          </p>
        </div>

        <div className="mt-14 grid grid-cols-1 gap-8 lg:grid-cols-3 items-stretch">
          {ACADEMY_FILMS.map((film) => {
            const isPlaying = playingId === film.id;
            const isMuted = mutedMap[film.id] ?? false;

            return (
              <article
                key={film.id}
                className="flex flex-col overflow-hidden rounded-sm border border-[#C6A45B]/45 bg-[#071A33] transition-colors hover:border-[#E5CD96]/80"
              >
                {/* Vertical Editorial Cinema Frame */}
                <div className="relative w-full shrink-0 bg-[#041021] aspect-[4/5] overflow-hidden group">
                  <video
                    ref={(el) => {
                      videoRefs.current[film.id] = el;
                    }}
                    src={film.src}
                    poster={film.poster}
                    playsInline
                    preload="metadata"
                    onEnded={() => setPlayingId((prev) => (prev === film.id ? null : prev))}
                    onClick={() => togglePlay(film.id)}
                    className="h-full w-full object-cover object-top cursor-pointer"
                  />

                  {/* Subtle Scrim When Paused */}
                  {!isPlaying && (
                    <div
                      className="pointer-events-none absolute inset-0 transition-opacity"
                      style={{
                        background:
                          'linear-gradient(to top, rgba(4,16,33,0.88) 0%, rgba(4,16,33,0.18) 44%, rgba(4,16,33,0.28) 100%)',
                      }}
                    />
                  )}

                  {/* Official Circular Academy Seal Watermark */}
                  <span className="pointer-events-none absolute top-3.5 left-3.5 h-9 w-9 overflow-hidden rounded-full border border-[#E5CD96]/80 bg-[#071A33] shadow-md">
                    <img
                      src={MEDIA.officialLogoPath}
                      alt=""
                      aria-hidden="true"
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover scale-[1.03]"
                    />
                  </span>

                  {/* Center Play Affordance (when paused) */}
                  {!isPlaying && (
                    <button
                      type="button"
                      onClick={() => togglePlay(film.id)}
                      aria-label={`Play ${film.title}`}
                      className="absolute inset-0 flex items-center justify-center cursor-pointer focus-visible:outline-none"
                    >
                      <span className="inline-flex h-16 w-16 items-center justify-center rounded-full border border-[#E5CD96] bg-[#071A33]/85 text-[#E5CD96] shadow-xl transition-transform duration-200 group-hover:scale-105 group-hover:bg-[#C6A45B] group-hover:text-[#071A33]">
                        <Play className="h-6 w-6 translate-x-0.5 fill-current" />
                      </span>
                    </button>
                  )}

                  {/* Clean Bottom Bar Controls */}
                  <div className="absolute bottom-3 left-3.5 right-3.5 flex items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold tracking-[0.16em] uppercase text-[#E5CD96] drop-shadow tabular-nums">
                      {isPlaying ? 'Playing' : `Reel · ${film.duration}`}
                    </span>

                    <div className="flex items-center gap-1.5">
                      {isPlaying && (
                        <>
                          <button
                            type="button"
                            onClick={() => togglePlay(film.id)}
                            aria-label={`Pause ${film.title}`}
                            className="inline-flex h-10 w-10 items-center justify-center rounded-sm border border-[#C6A45B]/50 bg-[#071A33]/90 text-[#E5CD96] hover:bg-[#C6A45B] hover:text-[#071A33] transition-colors cursor-pointer"
                          >
                            <Pause className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleMute(film.id)}
                            aria-label={isMuted ? 'Unmute video' : 'Mute video'}
                            className="inline-flex h-10 w-10 items-center justify-center rounded-sm border border-[#C6A45B]/50 bg-[#071A33]/90 text-[#E5CD96] hover:bg-[#C6A45B] hover:text-[#071A33] transition-colors cursor-pointer"
                          >
                            {isMuted ? (
                              <VolumeX className="h-4 w-4" />
                            ) : (
                              <Volume2 className="h-4 w-4" />
                            )}
                          </button>
                        </>
                      )}
                      <button
                        type="button"
                        onClick={() => openCinemaModal(film)}
                        aria-label={`Open ${film.title} in full screen`}
                        className="inline-flex h-10 w-10 items-center justify-center rounded-sm border border-[#C6A45B]/50 bg-[#071A33]/90 text-[#E5CD96] hover:bg-[#C6A45B] hover:text-[#071A33] transition-colors cursor-pointer"
                      >
                        <Maximize2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Editorial Story & Highlights Column */}
                <div className="flex flex-1 flex-col justify-between p-6 sm:p-7">
                  <div className="space-y-3.5">
                    <div className="flex items-center gap-2 text-[11px] font-semibold tracking-[0.16em] uppercase text-[#E5CD96]">
                      <span className="tabular-nums">{film.number}</span>
                      <span aria-hidden="true">·</span>
                      <span>{film.category}</span>
                    </div>

                    <h3 className="font-serif text-2xl font-semibold leading-snug text-white">
                      {film.title}
                    </h3>

                    <p className="text-xs text-[#E5CD96]/80">{film.location}</p>

                    <div className="h-px w-12 bg-[#C6A45B]" />

                    <p className="text-sm leading-relaxed text-[#F5F6F8]/80">
                      {film.description}
                    </p>

                    <ul className="pt-1 space-y-2 text-xs text-[#F5F6F8]/85">
                      {film.highlights.map((item) => (
                        <li key={item} className="flex items-start gap-2.5 leading-snug">
                          <span
                            className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#C6A45B]"
                            aria-hidden="true"
                          />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-7 pt-5 border-t border-[#C6A45B]/20 flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => togglePlay(film.id)}
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-sm bg-[#C6A45B] px-5 py-2.5 text-xs font-semibold tracking-[0.14em] uppercase text-[#071A33] hover:bg-[#D8BA74] transition-colors whitespace-nowrap cursor-pointer"
                    >
                      {isPlaying ? (
                        <>
                          <Pause className="h-3.5 w-3.5" />
                          <span>Pause Film</span>
                        </>
                      ) : (
                        <>
                          <Play className="h-3.5 w-3.5 fill-current" />
                          <span>Watch Film</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => openCinemaModal(film)}
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-sm border border-[#C6A45B]/50 px-4 py-2.5 text-xs font-semibold tracking-[0.14em] uppercase text-[#E5CD96] hover:border-[#E5CD96] hover:text-white transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <Maximize2 className="h-3.5 w-3.5" />
                      <span>Full View</span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* Accessible Full-Screen Cinema Modal */}
      {modalFilm && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={modalFilm.title}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#041021]/95 p-4 sm:p-8"
          onClick={() => setModalFilm(null)}
        >
          <div
            className="relative w-full max-w-md overflow-hidden rounded-sm border border-[#C6A45B]/50 bg-[#071A33] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#C6A45B]/20 px-5 py-3.5">
              <div className="min-w-0 pr-3">
                <p className="text-[11px] font-semibold tracking-[0.16em] uppercase text-[#E5CD96] truncate">
                  {modalFilm.category} · {ACADEMY.shortName}
                </p>
                <h3 className="font-serif text-lg font-semibold text-white truncate">
                  {modalFilm.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setModalFilm(null)}
                aria-label="Close video player"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-sm border border-[#C6A45B]/35 text-[#E5CD96] hover:border-[#E5CD96] hover:text-white cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="bg-[#041021] flex items-center justify-center">
              <video
                src={modalFilm.src}
                poster={modalFilm.poster}
                controls
                autoPlay
                playsInline
                className="max-h-[75vh] w-full object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
