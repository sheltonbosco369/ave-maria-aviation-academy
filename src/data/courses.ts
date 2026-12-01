import { MEDIA } from './media';

export interface FlagshipCourse {
  id: 'ground-staff-management' | 'cabin-crew-management';
  number: string;
  title: string;
  slug: string;
  duration: string;
  feeLabel: string;
  shortDescription: string;
  overview: string;
  highlights: string[];
  curriculum: string[];
  careerOpportunities: string[];
  eligibilityNote?: string;
  image: string;
  originalAssetFolder: string;
  imageAlt: string;
  roleVisualSummary: string;
}

export interface SupportingModule {
  number: string;
  title: string;
  shortSummary: string;
  curriculum: string[];
  originalAssetFolder: string;
}

export const FLAGSHIP_COURSES: FlagshipCourse[] = [
  {
    id: 'ground-staff-management',
    number: '01',
    title: 'Ground Staff Management',
    slug: '/courses/ground-staff-management',
    duration: '6 Months Comprehensive Programme',
    feeLabel: 'Enquire for Fees',
    shortDescription:
      'Develop the knowledge and professional skills required for airport ground operations, passenger handling, airline services and airport customer support.',
    overview:
      'Our Ground Staff Management programme introduces students to airport operations and the responsibilities of ground-handling professionals.',
    highlights: [
      'Airport Operations',
      'Passenger Handling',
      'Check-in Procedures',
      'Boarding Operations',
      'Baggage Handling',
      'Customer Service',
      'Airport Safety Awareness',
    ],
    curriculum: [
      'Introduction to Aviation and the Airline Industry',
      'Airport Operations and Airport Departments',
      'Passenger Handling and Customer Service',
      'Passenger Check-in Procedures',
      'Departure and Arrival Operations',
      'Boarding Procedures and Gate Management',
      'Baggage Handling and Tagging Procedures',
      'Boarding Pass Issuance and Documentation',
      'Airport Safety and Security Awareness',
      'Passenger Assistance and Complaint Handling',
      'Airline Terminology and Professional Communication',
      'Ground Handling Operations',
    ],
    careerOpportunities: [
      'Airport Customer Service Executive',
      'Passenger Service Agent',
      'Check-in Agent',
      'Boarding Gate Executive',
      'Airport Ground Staff',
      'Other entry-level airport operations roles, subject to employer requirements',
    ],
    image: MEDIA.groundStaffRoleVisual,
    originalAssetFolder: '/public/assets/ground-staff/',
    imageAlt:
      'Uniformed airport ground staff executives assisting a passenger with boarding pass issuance and check-in operations at a modern international airport terminal',
    roleVisualSummary: 'Check-In Desk · Boarding Gate · Passenger Operations',
  },
  {
    id: 'cabin-crew-management',
    number: '02',
    title: 'Cabin Crew Management',
    slug: '/courses/cabin-crew-management',
    duration: '6 Months Comprehensive Programme',
    feeLabel: 'Enquire for Fees',
    shortDescription:
      'Prepare for the professional responsibilities of airline cabin crew through training in passenger services, communication, professional grooming and aviation service standards.',
    overview:
      'This programme introduces students to the professional responsibilities, service standards and essential skills expected of airline cabin crew members.',
    highlights: [
      'Cabin Crew Responsibilities',
      'In-flight Passenger Services',
      'Professional Grooming',
      'Passenger Interaction',
      'Safety Awareness',
      'First Aid Awareness',
      'Interview Preparation',
    ],
    curriculum: [
      'Introduction to Cabin Crew Responsibilities',
      'Roles and Responsibilities of Flight Attendants',
      'Passenger Assistance and In-flight Services',
      'Cabin Appearance and Professional Grooming',
      'Communication and Passenger Interaction',
      'Airline Service Standards',
      'Safety and Emergency Procedure Awareness',
      'First Aid Awareness',
      'Passenger Handling and Conflict Management',
      'Professional Etiquette and Teamwork',
      'Cabin Crew Interview Preparation',
    ],
    careerOpportunities: ['Cabin Crew', 'Flight Attendants'],
    eligibilityNote:
      'Recruitment for cabin crew and flight attendant roles is subject to individual airline criteria, medical fitness, age, educational qualifications, and other employer eligibility requirements.',
    image: MEDIA.cabinCrewRoleVisual,
    originalAssetFolder: '/public/assets/cabin-crew/',
    imageAlt:
      'Uniformed airline cabin crew flight attendants warmly serving passengers inside a modern widebody commercial aircraft cabin above the clouds',
    roleVisualSummary: 'In-Flight Hospitality · Cabin Safety · Passenger Care',
  },
];

export const SUPPORTING_MODULES: SupportingModule[] = [
  {
    number: '01',
    title: 'Advanced English & Communication Skills',
    shortSummary:
      'Structured spoken English, pronunciation, public speaking, and airline customer communication.',
    curriculum: [
      'Spoken English Development',
      'English Grammar & Vocabulary',
      'Pronunciation & Fluency',
      'Professional Communication',
      'Telephone & Email Etiquette',
      'Public Speaking & Presentations',
      'Group Discussions Practice',
      'Customer Interaction Skills',
      'Interview Communication Practice',
    ],
    originalAssetFolder: '/public/assets/classrooms/',
  },
  {
    number: '02',
    title: 'German Language Training',
    shortSummary:
      'Foundational German language skills, greetings, everyday dialogue, and airport travel expressions.',
    curriculum: [
      'German Alphabet & Phonetics',
      'Basic Aviation German Terms',
      'Greetings & Introductions',
      'Everyday Conversations',
      'Sentence Syntax & Grammar',
      'Self-Introduction in German',
      'Airport & Travel Expressions',
    ],
    originalAssetFolder: '/public/assets/classrooms/',
  },
  {
    number: '03',
    title: 'Computer Applications & MS Office',
    shortSummary:
      'Practical digital workplace proficiency across MS Office, airline software interfaces, and manifest documentation.',
    curriculum: [
      'Computer Fundamentals',
      'Microsoft Word Documentation',
      'MS Excel Spreadsheets & Data',
      'Microsoft PowerPoint Slides',
      'Airline Software Interfaces',
      'Professional Email Writing',
      'Manifest & Tag Documentation',
    ],
    originalAssetFolder: '/public/assets/computer-training/',
  },
  {
    number: '04',
    title: 'Professional Grooming & Interview Prep',
    shortSummary:
      'Personal presentation, aviation dress standards, posture, resume building, and live mock airline interviews.',
    curriculum: [
      'Personal Grooming & Hygiene',
      'Aviation Dress Code & Poise',
      'Body Language & Posture',
      'Workplace Etiquette',
      'Resume & Aviation CV Preparation',
      'Airline Interview Techniques',
      'Live Mock Airline Interviews',
      'Confidence Building Drills',
    ],
    originalAssetFolder: '/public/assets/grooming/',
  },
];

export const WHY_CHOOSE_STRENGTHS = [
  {
    number: '01',
    title: 'Six-Month Comprehensive Training',
    description:
      'A unified six-month training journey integrating core aviation modules with essential professional readiness.',
  },
  {
    number: '02',
    title: 'Experienced and Skilled Trainers',
    description:
      'Dedicated instruction focused on discipline, clarity, and practical industry expectations.',
  },
  {
    number: '03',
    title: 'Aviation-Focused Learning',
    description:
      'Structured coursework dedicated specifically to airport ground operations and airline cabin service standards.',
  },
  {
    number: '04',
    title: 'Communication Development',
    description:
      'Dedicated spoken English, fluency, listening comprehension, and passenger interaction practice.',
  },
  {
    number: '05',
    title: 'Language Training',
    description:
      'Introductory German language modules equipping candidates with basic travel and airport expressions.',
  },
  {
    number: '06',
    title: 'Computer Education',
    description:
      'Hands-on training in computer fundamentals, MS Office applications, documentation, and professional email.',
  },
  {
    number: '07',
    title: 'Personality Development & Professional Grooming',
    description:
      'Attention to personal presentation, workplace etiquette, posture, body language, and professional conduct.',
  },
  {
    number: '08',
    title: 'Interview Preparation',
    description:
      'Resume and CV preparation, group discussions, interview techniques, and structured mock interview sessions.',
  },
  {
    number: '09',
    title: 'Career Guidance',
    description:
      'Clear guidance on aviation career pathways across airport ground services and cabin crew roles.',
  },
  {
    number: '10',
    title: 'Placement Support & Batch Success',
    description:
      'Dedicated placement assistance backed by our completed batch achievement where every student secured placement.',
  },
] as const;
