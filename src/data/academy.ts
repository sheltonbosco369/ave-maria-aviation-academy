import { MEDIA } from './media';

export interface PlacedStudent {
  id: string;
  name: string;
  initials: string;
  role: string;
  airport: string;
  batch: string;
  quote: string;
  portrait: string;
}

export const PLACED_STUDENTS: PlacedStudent[] = [
  {
    id: 'aarthi-mano',
    name: 'Aarthi Mano',
    initials: 'AM',
    role: 'Customer Service Executive',
    airport: 'Chennai International Airport',
    batch: 'Batch 2026',
    quote:
      'Joining Ave Maria transformed my communication completely. Coming from Kanyakumari, the dedicated English and German training gave me the exact poise needed to crack my airport interview on the very first attempt.',
    portrait: MEDIA.placementAarthiPortrait,
  },
  {
    id: 'nithin-mon',
    name: 'Nithin Mon',
    initials: 'NM',
    role: 'Passenger Service Agent',
    airport: 'Chennai International Airport',
    batch: 'Batch 2026',
    quote:
      'The grooming standards and practical cabin mock drills made all the difference. Founder Sahaya Rahul Robinson sir mentored us personally on etiquette, posture, and flight operations with world-class rigor.',
    portrait: MEDIA.placementNithinPortrait,
  },
  {
    id: 'jeen-varshini',
    name: 'Jeen Varshini',
    initials: 'JV',
    role: 'Ground Operations Executive',
    airport: 'Chennai International Airport',
    batch: 'Batch 2026',
    quote:
      'The 100% placement assurance was genuinely demonstrated. The academy trained us thoroughly on airline ticketing and software systems, arranging direct airport recruitment interviews right here in Colachel.',
    portrait: MEDIA.placementJeenPortrait,
  },
];

export const ACADEMY = {
  name: 'AVE MARIA AVIATION ACADEMY',
  shortName: 'Ave Maria Aviation',
  tagline: 'Training Today, Flying Tomorrow.',
  heroHeadline: 'YOUR DREAM. YOUR WINGS. YOUR FUTURE.',
  heroDescription:
    'Discover your potential and prepare for an exciting future in the aviation industry through professional training, communication development and career-focused learning.',
  director: 'Sahaya Rahul Robinson',
  directorTitle: 'Founder & Chief Mentor',
  leadershipBoard: 'Ave Maria Aviation Academy Leadership Board',
  email: 'avemariaaviationacademy@gmail.com',
  address: {
    full: 'Colachel, Kanyakumari District, Tamil Nadu – 629251, India',
    short: 'Colachel, Kanyakumari District, Tamil Nadu – 629251',
    city: 'Colachel',
    district: 'Kanyakumari District',
    state: 'Tamil Nadu',
    postalCode: '629251',
    country: 'India',
    mapsQuery: 'Colachel, Kanyakumari, Tamil Nadu 629251, India',
    coordinates: {
      lat: 8.1734324,
      lng: 77.2565047,
    },
    mapsShareUrl: 'https://maps.app.goo.gl/yWgjs9FAHijDRre29?g_st=aw',
    mapsPinUrl: 'https://www.google.com/maps/search/?api=1&query=8.1734324,77.2565047',
    directionsUrl:
      'https://www.google.com/maps/dir/?api=1&destination=8.1734324,77.2565047',
  },
  phone: {
    display: '+91 63740 39328',
    localDisplay: '63740 39328',
    e164: '+916374039328',
    whatsappNumber: '916374039328',
  },
  whatsapp: {
    prefill:
      'Hello Ave Maria Aviation Academy, I am interested in your aviation training programmes. Could you please share the course details and admission information?',
    getUrl(customMessage?: string) {
      const msg = encodeURIComponent(customMessage ?? this.prefill);
      return `https://wa.me/916374039328?text=${msg}`;
    },
  },
  instagram: 'https://www.instagram.com/avemariaaviation?bqrl=MWp2cjd3c2JqaWNldQ==',
  feesLabel: 'Enquire for Fees',
  durationLabel: 'Six-Month Comprehensive Training Programme',
  vision:
    'To empower aspiring aviation professionals with the knowledge, confidence and skills required to pursue opportunities in the aviation industry.',
  mission:
    'To provide structured, career-oriented aviation training that develops professional competence, communication skills and workplace readiness.',
  aboutParagraphs: [
    'At Ave Maria Aviation Academy, we provide comprehensive aviation training designed to prepare aspiring candidates for career opportunities in the aviation and airline industry.',
    'Our six-month training programme combines aviation knowledge, practical-oriented learning, communication skills, computer education, professional grooming and interview preparation.',
    'We are committed to helping students build the knowledge, confidence and professional skills required to pursue their aviation career aspirations.',
  ],
  placement: {
    sectionHeadline: 'TURNING TRAINING INTO CAREER OPPORTUNITIES',
    headline: 'YOUR SUCCESS IS OUR ACHIEVEMENT.',
    milestoneLabel: 'Completed Batch Milestone',
    banner: '100% PLACEMENT ACHIEVEMENT',
    supportingMessage:
      'Every student from our completed batch has successfully secured placement, reflecting our commitment to career-focused training and student development.',
    distinctionNote:
      '*Achievement represents the certified outcome of the completed batch. Individual airline placements depend on candidate qualification and airline recruitment criteria.',
    pathways: [
      {
        label: 'Placements',
        title: 'Ground Staff Roles',
        description:
          'Check-in, boarding gate, and ramp supervision at major airport terminals.',
      },
      {
        label: 'Placements',
        title: 'Cabin Crew Services',
        description:
          'Domestic and international flight attendant careers with top airline fleets.',
      },
      {
        label: 'Placements',
        title: 'Aviation Hospitality',
        description:
          'Customer relationship management and VIP executive airline lounges.',
      },
    ],
  },
  directorMessage: {
    kicker: 'A Message From Our Founder',
    quoteHeadline:
      '“Our mission is to unlock international aviation horizons for youth right here from Kanyakumari and across Tamil Nadu and Kerala.”',
    paragraphs: [
      "At Ave Maria Aviation Academy, we believe talent knows no geographical boundary. When provided with uncompromising professional grooming, rigorous aviation knowledge, and multi-language fluency in English and German, our students effortlessly rise to meet the world's leading airline benchmarks.",
      "Every cadet who walks through our doors is trained with discipline, passion, and individual mentorship. Our 100% completed batch placement outcome is not just a statistic—it is the fulfillment of our cadets' dreams taking flight into the skies.",
    ],
  },
} as const;
