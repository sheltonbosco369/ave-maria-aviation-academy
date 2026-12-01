export interface NavItem {
  label: string;
  path: string;
}

export const NAV_ITEMS: NavItem[] = [
  { label: 'Home', path: '/' },
  { label: 'About Us', path: '/about' },
  { label: 'Courses', path: '/courses' },
  { label: 'Why Choose Us', path: '/why-choose-us' },
  { label: 'Gallery', path: '/gallery' },
  { label: 'Contact', path: '/contact' },
];

export interface RouteMeta {
  title: string;
  description: string;
}

export const ROUTE_META: Record<string, RouteMeta> = {
  '/': {
    title: 'Ave Maria Aviation Academy – Aviation Training in Colachel, Kanyakumari',
    description:
      'Ave Maria Aviation Academy in Colachel, Kanyakumari District, Tamil Nadu offers comprehensive six-month Ground Staff Management and Cabin Crew Management training.',
  },
  '/about': {
    title: 'About Us – Ave Maria Aviation Academy, Colachel',
    description:
      'Learn about Ave Maria Aviation Academy, our vision, mission, training philosophy, and Founder Sahaya Rahul Robinson in Kanyakumari District, Tamil Nadu.',
  },
  '/courses': {
    title: 'Aviation Courses – Ground Staff & Cabin Crew Training | Ave Maria Aviation Academy',
    description:
      'Explore our six-month Ground Staff Management and Cabin Crew Management courses with English, German, MS Office, and Grooming modules in Kanyakumari.',
  },
  '/courses/ground-staff-management': {
    title: 'Ground Staff Management Course in Kanyakumari – Ave Maria Aviation Academy',
    description:
      'Six-month Ground Staff Management programme covering airport operations, passenger handling, check-in, boarding, baggage handling, and safety awareness.',
  },
  '/courses/cabin-crew-management': {
    title: 'Cabin Crew Management Training in Tamil Nadu – Ave Maria Aviation Academy',
    description:
      'Six-month Cabin Crew Management programme covering in-flight passenger services, grooming, safety awareness, first aid awareness, and interview preparation.',
  },
  '/why-choose-us': {
    title: 'Why Choose Us – Ave Maria Aviation Academy, Kanyakumari',
    description:
      'Discover why aspiring aviation candidates across Kanyakumari District and near Nagercoil choose Ave Maria Aviation Academy for six-month career training.',
  },
  '/gallery': {
    title: 'Gallery – Ave Maria Aviation Academy, Colachel',
    description:
      'Explore aviation visuals and academy training categories from Ave Maria Aviation Academy in Colachel, Kanyakumari District.',
  },
  '/contact': {
    title: 'Contact & Admissions – Ave Maria Aviation Academy, Colachel',
    description:
      'Enquire for admissions and course fees at Ave Maria Aviation Academy, Colachel, Kanyakumari District, Tamil Nadu – 629251. Call or WhatsApp 63740 39328.',
  },
  '/admissions-desk': {
    title: 'Admissions Desk & Workspace Sync – Ave Maria Aviation Academy',
    description:
      'Connect Gmail and Google Sheets for Ave Maria Aviation Academy to manage and sync admission enquiries alongside WhatsApp.',
  },
};
