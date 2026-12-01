/**
 * Centralized Media Manifest for Ave Maria Aviation Academy.
 *
 * How to replace fallback visuals with official academy assets:
 * 1. Drop the official logo file into `/public/assets/logo/official-logo.png`
 * 2. Place original academy photos/videos in the corresponding `/public/assets/*` folders
 * 3. Update the `original` path below (or keep the default filename) so original academy media
 *    automatically takes priority over the editorial aviation fallback images.
 */

import { assetUrl } from '../lib/assetUrl';

export const MEDIA = {
  officialLogoPath: assetUrl('/assets/aistudio/WhatsApp_Image_2026-11-29_at_10.52.53_AM__1__e486b616.jpeg'),
  heroVideoPath: assetUrl('/assets/hero/hero-flight.mp4'),
  directorPortraitPath: assetUrl(
    '/assets/aistudio/WhatsApp_Image_2026-11-29_at_2.34.04_PM__1__8033b5fe.jpeg',
  ),
  placementAarthiPortrait: assetUrl('/src/assets/images/placement_aarthi_mano_portrait_1795974643879.jpg'),
  placementNithinPortrait: assetUrl('/src/assets/images/placement_nithin_mon_portrait_1795974645001.jpg'),
  placementJeenPortrait: assetUrl('/src/assets/images/placement_jeen_varshini_portrait_1795974646127.jpg'),
  funLearningVideo: assetUrl('/assets/aistudio/Fun_Learning_215d9e1c.mp4'),
  funLearningPoster: assetUrl('/assets/videos/fun-learning-poster.jpg'),
  airportVisitVideo: assetUrl('/assets/aistudio/Airport_Visit_7104f938.mp4'),
  airportVisitPoster: assetUrl('/assets/videos/airport-visit-poster.jpg'),
  onamCelebrationVideo: assetUrl('/assets/aistudio/Onam_Celebration_at_academy_9eb9c2e0.mp4'),
  onamCelebrationPoster: assetUrl('/assets/videos/onam-celebration-poster.jpg'),
  campusReceptionPhoto: assetUrl(
    '/assets/aistudio/WhatsApp_Image_2026-11-29_at_10.52.50_AM__2__fd751f96.jpeg',
  ),
  classroomViewOnePhoto: assetUrl(
    '/assets/aistudio/WhatsApp_Image_2026-11-29_at_10.52.50_AM__1__7dc4a646.jpeg',
  ),
  classroomViewTwoPhoto: assetUrl(
    '/assets/aistudio/WhatsApp_Image_2026-11-29_at_10.52.50_AM_68a16741.jpeg',
  ),
  cadetsUniformGroomingPhoto: assetUrl(
    '/assets/aistudio/WhatsApp_Image_2026-11-30_at_11.56.31_AM__1__0ecb4634.jpeg',
  ),
  grandReceptionDeskPhoto: assetUrl(
    '/assets/aistudio/WhatsApp_Image_2026-11-30_at_11.56.31_AM_12904cba.jpeg',
  ),
  placedCadetsGroupPortrait: assetUrl(
    '/assets/aistudio/WhatsApp_Image_2026-11-30_at_11.56.32_AM__1__23631340.jpeg',
  ),
  onamPookalamGroupPhoto: assetUrl(
    '/assets/aistudio/WhatsApp_Image_2026-11-30_at_11.56.32_AM_5ea099da.jpeg',
  ),
  illuminatedCampusLoungePhoto: assetUrl(
    '/assets/aistudio/WhatsApp_Image_2026-11-30_at_11.56.28_AM_b6d3ee98.jpeg',
  ),
  brochureApiUrl: '/api/brochure.pdf',

  // High-resolution editorial aviation visuals
  heroBackdrop: assetUrl('/src/assets/images/hero_aviation_sky_1795964365892.jpg'),
  groundStaffRoleVisual: assetUrl('/src/assets/images/course_ground_staff_ops_1796067788668.jpg'),
  cabinCrewRoleVisual: assetUrl('/src/assets/images/course_cabin_crew_inflight_1796067789023.jpg'),
  groundStaffEditorial: assetUrl('/src/assets/images/course_ground_staff_1795964366615.jpg'),
  cabinCrewEditorial: assetUrl('/src/assets/images/course_cabin_crew_1795964368133.jpg'),
  runwayApproachEditorial: assetUrl('/src/assets/images/academy_runway_approach_1795964368776.jpg'),
  wingCloudsEditorial: assetUrl('/src/assets/images/aviation_wing_clouds_1795964370199.jpg'),
  aircraftTakeoffEditorial: assetUrl('/src/assets/images/aircraft_takeoff_golden_hour_1795978129764.jpg'),
} as const;
