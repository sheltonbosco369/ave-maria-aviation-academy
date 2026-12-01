import { MEDIA } from './media';

export type GalleryCategory =
  | 'All'
  | 'Ground Staff Training'
  | 'Cabin Crew Training'
  | 'Classroom Sessions'
  | 'Grooming Sessions'
  | 'Computer Training'
  | 'Student Activities'
  | 'Placement Achievements'
  | 'Events and Celebrations';

export const GALLERY_CATEGORIES: GalleryCategory[] = [
  'All',
  'Ground Staff Training',
  'Cabin Crew Training',
  'Classroom Sessions',
  'Grooming Sessions',
  'Computer Training',
  'Student Activities',
  'Placement Achievements',
  'Events and Celebrations',
];

export interface GalleryItem {
  id: string;
  title: string;
  category: Exclude<GalleryCategory, 'All'>;
  mediaType: 'image' | 'video' | 'placeholder-photo' | 'placeholder-video';
  src?: string;
  poster?: string;
  duration?: string;
  aspect: 'landscape' | 'portrait' | 'wide';
  caption: string;
  assetSlot: string;
  isEditorialFallback?: boolean;
}

export const GALLERY_ITEMS: GalleryItem[] = [
  {
    id: 'aviation-flight-horizon',
    title: 'International Flight Horizon',
    category: 'Cabin Crew Training',
    mediaType: 'image',
    src: MEDIA.heroBackdrop,
    aspect: 'wide',
    caption: 'Aviation editorial showcase — replace with original academy aircraft or campus banner in /public/assets/hero/.',
    assetSlot: '/public/assets/hero/',
    isEditorialFallback: true,
  },
  {
    id: 'ground-ops-concourse',
    title: 'Airport Terminal & Boarding Operations',
    category: 'Ground Staff Training',
    mediaType: 'image',
    src: MEDIA.groundStaffEditorial,
    aspect: 'landscape',
    caption: 'Ground Staff Management aviation reference — replace with original ground staff training photos in /public/assets/ground-staff/.',
    assetSlot: '/public/assets/ground-staff/',
    isEditorialFallback: true,
  },
  {
    id: 'cabin-service-environment',
    title: 'In-Flight Cabin Service Standards',
    category: 'Cabin Crew Training',
    mediaType: 'image',
    src: MEDIA.cabinCrewEditorial,
    aspect: 'landscape',
    caption: 'Cabin Crew Management environment reference — replace with original cabin crew training photos in /public/assets/cabin-crew/.',
    assetSlot: '/public/assets/cabin-crew/',
    isEditorialFallback: true,
  },
  {
    id: 'runway-final-approach',
    title: 'Twilight Runway Approach',
    category: 'Ground Staff Training',
    mediaType: 'image',
    src: MEDIA.runwayApproachEditorial,
    aspect: 'wide',
    caption: 'Airport operations twilight reference — replace with original airport visits or operational briefings in /public/assets/aircraft/.',
    assetSlot: '/public/assets/aircraft/',
    isEditorialFallback: true,
  },
  {
    id: 'wing-above-clouds',
    title: 'Cruising Above the Horizon',
    category: 'Student Activities',
    mediaType: 'image',
    src: MEDIA.wingCloudsEditorial,
    aspect: 'landscape',
    caption: 'Aviation editorial showcase — replace with original student orientation photos in /public/assets/students/.',
    assetSlot: '/public/assets/students/',
    isEditorialFallback: true,
  },
  {
    id: 'aircraft-golden-takeoff',
    title: 'Widebody Departure at Golden Hour',
    category: 'Ground Staff Training',
    mediaType: 'image',
    src: MEDIA.aircraftTakeoffEditorial,
    aspect: 'wide',
    caption: 'Commercial passenger jet climbing above an international runway at twilight — representing global airline career pathways.',
    assetSlot: '/public/assets/aircraft/',
    isEditorialFallback: true,
  },
  {
    id: 'placement-aarthi-mano',
    title: 'Aarthi Mano — Chennai International Airport',
    category: 'Placement Achievements',
    mediaType: 'image',
    src: MEDIA.placementAarthiPortrait,
    aspect: 'portrait',
    caption: 'Verified Batch 2026 Placement · Customer Service Executive at Chennai International Airport.',
    assetSlot: '/public/assets/placements/',
  },
  {
    id: 'placement-nithin-mon',
    title: 'Nithin Mon — Chennai International Airport',
    category: 'Placement Achievements',
    mediaType: 'image',
    src: MEDIA.placementNithinPortrait,
    aspect: 'portrait',
    caption: 'Verified Batch 2026 Placement · Passenger Service Agent at Chennai International Airport.',
    assetSlot: '/public/assets/placements/',
  },
  {
    id: 'placement-jeen-varshini',
    title: 'Jeen Varshini — Chennai International Airport',
    category: 'Placement Achievements',
    mediaType: 'image',
    src: MEDIA.placementJeenPortrait,
    aspect: 'portrait',
    caption: 'Verified Batch 2026 Placement · Ground Operations Executive at Chennai International Airport.',
    assetSlot: '/public/assets/placements/',
  },
  {
    id: 'placement-batch-2026-cohort',
    title: 'Batch 2026 Uniformed Aviation Cohort — Pride of Ave Maria',
    category: 'Placement Achievements',
    mediaType: 'image',
    src: MEDIA.placedCadetsGroupPortrait,
    aspect: 'landscape',
    caption:
      'Verified Batch 2026 Ave Maria cadets in full academy uniform with official nameplates and ID lanyards celebrating 100% placement achievement.',
    assetSlot: '/assets/aistudio/WhatsApp_Image_2026-11-30_at_11.56.32_AM__1__23631340.jpeg',
  },
  {
    id: 'director-leadership',
    title: 'Sahaya Rahul Robinson — Founder & Chief Mentor',
    category: 'Events and Celebrations',
    mediaType: 'image',
    src: MEDIA.directorPortraitPath,
    aspect: 'portrait',
    caption: 'Academy Leadership · Mentoring aspiring aviation professionals from Colachel and across Tamil Nadu.',
    assetSlot: '/assets/aistudio/WhatsApp_Image_2026-11-29_at_2.34.04_PM__1__8033b5fe.jpeg',
  },
  {
    id: 'campus-reception-lounge',
    title: 'Colachel Campus Reception & Admissions Lounge',
    category: 'Student Activities',
    mediaType: 'image',
    src: MEDIA.campusReceptionPhoto,
    aspect: 'portrait',
    caption:
      'Welcoming reception lounge at Ave Maria Aviation Academy, Colachel featuring our signature "Your Future in Aviation Starts Here" display.',
    assetSlot: '/public/assets/aistudio/WhatsApp_Image_2026-11-29_at_10.52.50_AM__2__fd751f96.jpeg',
  },
  {
    id: 'campus-classroom-hall',
    title: 'Air-Conditioned Aviation Training Classroom',
    category: 'Classroom Sessions',
    mediaType: 'image',
    src: MEDIA.classroomViewOnePhoto,
    aspect: 'landscape',
    caption:
      'Focused air-conditioned training room equipped for Ground Staff Management, Cabin Crew theory, English communication, and German language sessions.',
    assetSlot: '/public/assets/aistudio/WhatsApp_Image_2026-11-29_at_10.52.50_AM__1__7dc4a646.jpeg',
  },
  {
    id: 'campus-classroom-seating',
    title: 'Interactive Cadet Classroom & Study Arena',
    category: 'Classroom Sessions',
    mediaType: 'image',
    src: MEDIA.classroomViewTwoPhoto,
    aspect: 'landscape',
    caption:
      'Comfortable individual cadet writing desks and instructional board inside our Colachel academy campus.',
    assetSlot: '/public/assets/aistudio/WhatsApp_Image_2026-11-29_at_10.52.50_AM_68a16741.jpeg',
  },
  {
    id: 'campus-grand-reception-desk',
    title: 'Grand Marble Reception Desk & Student Wall',
    category: 'Student Activities',
    mediaType: 'image',
    src: MEDIA.grandReceptionDeskPhoto,
    aspect: 'portrait',
    caption:
      'Our backlit marble-and-gold admissions reception desk and framed student achievement wall at Palli Road Junction, Colachel.',
    assetSlot: '/assets/aistudio/WhatsApp_Image_2026-11-30_at_11.56.31_AM_12904cba.jpeg',
  },
  {
    id: 'campus-illuminated-lounge-hall',
    title: 'Illuminated Academy Lounge & Briefing Hall',
    category: 'Classroom Sessions',
    mediaType: 'image',
    src: MEDIA.illuminatedCampusLoungePhoto,
    aspect: 'landscape',
    caption:
      'Warm golden LED-lit campus hall, marble feature wall, and student reception seating at Ave Maria Aviation Academy, Colachel.',
    assetSlot: '/assets/aistudio/WhatsApp_Image_2026-11-30_at_11.56.28_AM_b6d3ee98.jpeg',
  },
  {
    id: 'grooming-uniformed-cadets',
    title: 'Airline Uniform Standards, Grooming & Etiquette',
    category: 'Grooming Sessions',
    mediaType: 'image',
    src: MEDIA.cadetsUniformGroomingPhoto,
    aspect: 'landscape',
    caption:
      'Uniformed Ave Maria Aviation Academy cadets showcasing crisp dress code, confident posture, and international airline grooming discipline.',
    assetSlot: '/assets/aistudio/WhatsApp_Image_2026-11-30_at_11.56.31_AM__1__0ecb4634.jpeg',
  },
  {
    id: 'events-onam-pookalam-group',
    title: 'Onam Festival & Floral Pookalam Celebration',
    category: 'Events and Celebrations',
    mediaType: 'image',
    src: MEDIA.onamPookalamGroupPhoto,
    aspect: 'landscape',
    caption:
      'Uniformed aviation cadets and faculty gathered around a vibrant traditional floral Pookalam celebrating Onam together at our Colachel campus.',
    assetSlot: '/assets/aistudio/WhatsApp_Image_2026-11-30_at_11.56.32_AM_5ea099da.jpeg',
  },
  {
    id: 'slot-computer-training',
    title: 'Computer Applications & MS Office',
    category: 'Computer Training',
    mediaType: 'placeholder-photo',
    aspect: 'landscape',
    caption: 'Dedicated slot for original academy computer training and digital workplace session photographs.',
    assetSlot: '/public/assets/computer-training/',
  },
  {
    id: 'video-fun-learning',
    title: 'Fun Learning & Aviation Quiz — Placed Batch 2026 Cadets',
    category: 'Classroom Sessions',
    mediaType: 'video',
    src: MEDIA.funLearningVideo,
    poster: MEDIA.funLearningPoster,
    duration: '0:28',
    aspect: 'portrait',
    caption:
      'Interactive classroom aviation quiz at our Colachel campus featuring our uniformed Batch 2026 cadets—all of whom have successfully secured aviation placements.',
    assetSlot: '/public/assets/aistudio/Fun_Learning_215d9e1c.mp4',
  },
  {
    id: 'video-airport-visit',
    title: 'Student Airport Visit & In-Flight Exposure',
    category: 'Student Activities',
    mediaType: 'video',
    src: MEDIA.airportVisitVideo,
    poster: MEDIA.airportVisitPoster,
    duration: '0:25',
    aspect: 'portrait',
    caption:
      'Uniformed Ave Maria cadets guided by Founder Sahaya Rahul Robinson through real airport terminal check-in and commercial aircraft cabin exposure.',
    assetSlot: '/public/assets/aistudio/Airport_Visit_7104f938.mp4',
  },
  {
    id: 'video-onam-celebration',
    title: 'Onam Celebration at Ave Maria Academy',
    category: 'Events and Celebrations',
    mediaType: 'video',
    src: MEDIA.onamCelebrationVideo,
    poster: MEDIA.onamCelebrationPoster,
    duration: '0:44',
    aspect: 'portrait',
    caption:
      'Cadets and faculty celebrating Onam at our Colachel campus with a traditional floral Pookkalam, festive feast, and cultural camaraderie.',
    assetSlot: '/public/assets/aistudio/Onam_Celebration_at_academy_9eb9c2e0.mp4',
  },
];
