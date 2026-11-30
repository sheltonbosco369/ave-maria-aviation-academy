import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage } from 'pdf-lib';

const BROCHURE_FILENAME = 'Ave-Maria-Aviation-Academy-Brochure.pdf';
const envBase =
  typeof import.meta !== 'undefined' &&
  (import.meta as ImportMeta & { env?: { BASE_URL?: string } }).env?.BASE_URL;
const normalizedBase = !envBase || envBase === './' ? '/' : envBase.endsWith('/') ? envBase : `${envBase}/`;
const LOGO_PUBLIC_PATH = `${normalizedBase}assets/logo/official-logo-circle.png`;

const COLORS = {
  navy: rgb(7 / 255, 26 / 255, 51 / 255),
  navyElevated: rgb(14 / 255, 38 / 255, 70 / 255),
  navyDeep: rgb(10 / 255, 33 / 255, 63 / 255),
  aviationBlue: rgb(24 / 255, 59 / 255, 91 / 255),
  gold: rgb(198 / 255, 164 / 255, 91 / 255),
  goldLight: rgb(229 / 255, 205 / 255, 150 / 255),
  goldBorderSoft: rgb(220 / 255, 198 / 255, 146 / 255),
  ivoryTint: rgb(253 / 255, 250 / 255, 243 / 255),
  mistBg: rgb(245 / 255, 247 / 255, 250 / 255),
  cloud: rgb(236 / 255, 240 / 255, 245 / 255),
  white: rgb(1, 1, 1),
  charcoal: rgb(30 / 255, 41 / 255, 59 / 255),
  muted: rgb(88 / 255, 102 / 255, 122 / 255),
  slateLight: rgb(196 / 255, 209 / 255, 224 / 255),
  borderLight: rgb(214 / 255, 222 / 255, 232 / 255),
};

const GROUND_STAFF_CURRICULUM = [
  'Introduction to Aviation & the Airline Industry',
  'Airport Operations & Airport Departments',
  'Passenger Handling & Customer Service',
  'Passenger Check-in Procedures',
  'Departure & Arrival Operations',
  'Boarding Procedures & Gate Management',
  'Baggage Handling & Tagging Procedures',
  'Boarding Pass Issuance & Documentation',
  'Airport Safety & Security Awareness',
  'Passenger Assistance & Complaint Handling',
  'Airline Terminology & Professional Communication',
  'Ground Handling Operations',
];

const CABIN_CREW_CURRICULUM = [
  'Introduction to Cabin Crew Responsibilities',
  'Roles & Responsibilities of Flight Attendants',
  'Passenger Assistance & In-flight Services',
  'Cabin Appearance & Professional Grooming',
  'Communication & Passenger Interaction',
  'Airline Service Standards',
  'Safety & Emergency Procedure Awareness',
  'First Aid Awareness',
  'Passenger Handling & Conflict Management',
  'Professional Etiquette & Teamwork',
  'Cabin Crew Interview Preparation',
];

const SUPPORTING_MODULES = [
  {
    number: 'MODULE 01',
    title: 'Advanced English & Communication Skills',
    items: [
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
  },
  {
    number: 'MODULE 02',
    title: 'German Language Training',
    items: [
      'German Alphabet & Phonetics',
      'Basic Aviation German Terms',
      'Greetings & Introductions',
      'Everyday Conversations',
      'Sentence Syntax & Grammar',
      'Self-Introduction in German',
      'Airport & Travel Expressions',
    ],
  },
  {
    number: 'MODULE 03',
    title: 'Computer Applications & MS Office',
    items: [
      'Computer Fundamentals',
      'Microsoft Word Documentation',
      'MS Excel Spreadsheets & Data',
      'Microsoft PowerPoint Slides',
      'Airline Software Interfaces',
      'Professional Email Writing',
      'Manifest & Tag Documentation',
    ],
  },
  {
    number: 'MODULE 04',
    title: 'Professional Grooming & Interview Prep',
    items: [
      'Personal Grooming & Hygiene',
      'Aviation Dress Code & Poise',
      'Body Language & Posture',
      'Workplace Etiquette',
      'Resume & Aviation CV Preparation',
      'Airline Interview Techniques',
      'Live Mock Airline Interviews',
      'Confidence Building Drills',
    ],
  },
];

const VERIFIED_PLACEMENTS = [
  {
    name: 'Aarthi Mano',
    role: 'Customer Service Executive',
    airport: 'Chennai International Airport',
    batch: 'Batch 2026',
    quote:
      '"Dedicated English and German training gave me the poise needed to clear my airport interview on the very first attempt."',
  },
  {
    name: 'Nithin Mon',
    role: 'Passenger Service Agent',
    airport: 'Chennai International Airport',
    batch: 'Batch 2026',
    quote:
      '"Grooming standards, practical mock drills, and Founder Sahaya Rahul Robinson\'s mentorship prepared us with world-class rigor."',
  },
  {
    name: 'Jeen Varshini',
    role: 'Ground Operations Executive',
    airport: 'Chennai International Airport',
    batch: 'Batch 2026',
    quote:
      '"Thorough airline ticketing and software training paired with direct airport recruitment support right here in Colachel."',
  },
];

function wrapText(text: string, font: PDFFont, fontSize: number, maxWidth: number): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (font.widthOfTextAtSize(candidate, fontSize) <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function drawWrappedText(
  page: PDFPage,
  text: string,
  options: {
    x: number;
    y: number;
    maxWidth: number;
    font: PDFFont;
    size: number;
    lineHeight: number;
    color: ReturnType<typeof rgb>;
  },
): number {
  const lines = wrapText(text, options.font, options.size, options.maxWidth);
  let y = options.y;
  for (const line of lines) {
    page.drawText(line, {
      x: options.x,
      y,
      size: options.size,
      font: options.font,
      color: options.color,
    });
    y -= options.lineHeight;
  }
  return y;
}

function drawBulletItem(
  page: PDFPage,
  text: string,
  x: number,
  y: number,
  font: PDFFont,
  size: number,
  color: ReturnType<typeof rgb>,
  bulletColor = COLORS.gold,
) {
  page.drawRectangle({
    x,
    y: y + 2.2,
    width: 3.2,
    height: 3.2,
    color: bulletColor,
  });
  page.drawText(text, {
    x: x + 8.5,
    y,
    size,
    font,
    color,
  });
}

function drawPageHeaderBanner(
  page: PDFPage,
  pageWidth: number,
  pageHeight: number,
  title: string,
  subtitle: string,
  pageTag: string,
  fonts: { serifBold: PDFFont; sansBold: PDFFont; sansRegular: PDFFont },
  embeddedLogo: Awaited<ReturnType<PDFDocument['embedPng']>> | null,
) {
  const bannerHeight = 76;
  const bannerY = pageHeight - bannerHeight;

  page.drawRectangle({
    x: 0,
    y: bannerY,
    width: pageWidth,
    height: bannerHeight,
    color: COLORS.navy,
  });

  // Crisp champagne-gold lower accent rule
  page.drawRectangle({
    x: 0,
    y: bannerY,
    width: pageWidth,
    height: 2.2,
    color: COLORS.gold,
  });

  let textStartX = 42;
  if (embeddedLogo) {
    const logoSize = 46;
    page.drawImage(embeddedLogo, {
      x: 40,
      y: bannerY + (bannerHeight - logoSize) / 2 + 1,
      width: logoSize,
      height: logoSize,
    });
    textStartX = 98;
  }

  page.drawText(title, {
    x: textStartX,
    y: pageHeight - 36,
    size: 13.5,
    font: fonts.serifBold,
    color: COLORS.white,
  });

  page.drawText(subtitle, {
    x: textStartX,
    y: pageHeight - 54,
    size: 8,
    font: fonts.sansRegular,
    color: COLORS.goldLight,
  });

  const tagWidth = fonts.sansBold.widthOfTextAtSize(pageTag, 8);
  page.drawText(pageTag, {
    x: pageWidth - 40 - tagWidth,
    y: pageHeight - 36,
    size: 8,
    font: fonts.sansBold,
    color: COLORS.gold,
  });
}

function drawPageFooterStrip(
  page: PDFPage,
  pageWidth: number,
  leftText: string,
  rightText: string,
  font: PDFFont,
) {
  const barHeight = 36;
  page.drawRectangle({
    x: 0,
    y: 0,
    width: pageWidth,
    height: barHeight,
    color: COLORS.navy,
  });
  page.drawRectangle({
    x: 0,
    y: barHeight - 1.5,
    width: pageWidth,
    height: 1.5,
    color: COLORS.gold,
  });
  page.drawText(leftText, {
    x: 40,
    y: 14,
    size: 8,
    font,
    color: COLORS.goldLight,
  });
  const rightW = font.widthOfTextAtSize(rightText, 8);
  page.drawText(rightText, {
    x: pageWidth - 40 - rightW,
    y: 14,
    size: 8,
    font,
    color: COLORS.slateLight,
  });
}

/**
 * Generates the official 3-page Midnight Navy & Champagne Gold course brochure PDF.
 * Pure isomorphic pdf-lib implementation usable in both the browser and Node.js.
 */
export async function generateBrochurePdfBytes(
  logoPngBytes?: Uint8Array | null,
): Promise<Uint8Array> {
  const pdfDoc = await PDFDocument.create();
  pdfDoc.setTitle('Ave Maria Aviation Academy - Official Course Brochure');
  pdfDoc.setAuthor('Ave Maria Aviation Academy');
  pdfDoc.setSubject(
    'Ground Staff Management & Cabin Crew Management 6-Month Aviation Programmes',
  );
  pdfDoc.setKeywords([
    'Ave Maria Aviation Academy',
    'Ground Staff Management',
    'Cabin Crew Management',
    'Colachel',
    'Kanyakumari',
    'Aviation Training',
  ]);
  pdfDoc.setCreator('Ave Maria Aviation Academy Prospectus Engine');

  const serifBold = await pdfDoc.embedFont(StandardFonts.TimesRomanBold);
  const serifItalic = await pdfDoc.embedFont(StandardFonts.TimesRomanItalic);
  const sansBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const sansRegular = await pdfDoc.embedFont(StandardFonts.Helvetica);

  const fonts = { serifBold, serifItalic, sansBold, sansRegular };

  let embeddedLogo: Awaited<ReturnType<typeof pdfDoc.embedPng>> | null = null;
  if (logoPngBytes && logoPngBytes.byteLength > 0) {
    try {
      embeddedLogo = await pdfDoc.embedPng(logoPngBytes);
    } catch {
      embeddedLogo = null;
    }
  }

  const pageWidth = 595.28;
  const pageHeight = 841.89;

  // =========================================================================
  // PAGE 1: EXECUTIVE NAVY COVER, OVERVIEW, DIRECTOR MESSAGE & PLACEMENT HUB
  // =========================================================================
  const p1 = pdfDoc.addPage([pageWidth, pageHeight]);
  p1.drawRectangle({ x: 0, y: 0, width: pageWidth, height: pageHeight, color: COLORS.navy });

  // Double gold perimeter architectural frame
  p1.drawRectangle({
    x: 24,
    y: 24,
    width: pageWidth - 48,
    height: pageHeight - 48,
    borderColor: COLORS.gold,
    borderWidth: 1.2,
  });
  p1.drawRectangle({
    x: 30,
    y: 30,
    width: pageWidth - 60,
    height: pageHeight - 60,
    borderColor: COLORS.gold,
    borderWidth: 0.4,
    borderOpacity: 0.55,
  });

  // Top Header Lockup with circular transparent official PNG logo
  const topY = pageHeight - 54;
  if (embeddedLogo) {
    const logoSize = 86;
    p1.drawImage(embeddedLogo, {
      x: 52,
      y: topY - logoSize,
      width: logoSize,
      height: logoSize,
    });
  }

  const headerTextX = embeddedLogo ? 156 : 52;
  p1.drawText('OFFICIAL PROGRAMME PROSPECTUS  |  6-MONTH AVIATION TRAINING', {
    x: headerTextX,
    y: topY - 18,
    size: 8,
    font: sansBold,
    color: COLORS.gold,
  });
  p1.drawText('AVE MARIA AVIATION ACADEMY', {
    x: headerTextX,
    y: topY - 40,
    size: 17.5,
    font: serifBold,
    color: COLORS.white,
  });
  p1.drawText('Training Today, Flying Tomorrow.', {
    x: headerTextX,
    y: topY - 58,
    size: 11.5,
    font: serifItalic,
    color: COLORS.goldLight,
  });
  p1.drawLine({
    start: { x: headerTextX, y: topY - 70 },
    end: { x: headerTextX + 180, y: topY - 70 },
    thickness: 1.1,
    color: COLORS.gold,
  });

  // Hero Headline
  let y1 = topY - 122;
  p1.drawText('YOUR DREAM. YOUR WINGS.', {
    x: 52,
    y: y1,
    size: 26,
    font: serifBold,
    color: COLORS.white,
  });
  y1 -= 32;
  p1.drawText('YOUR FUTURE.', {
    x: 52,
    y: y1,
    size: 26,
    font: serifBold,
    color: COLORS.gold,
  });
  y1 -= 24;

  y1 = drawWrappedText(
    p1,
    'At Ave Maria Aviation Academy in Colachel, Kanyakumari District, we deliver career-focused six-month aviation training uniting airport ground operations, cabin crew hospitality, English & German communication, airline computer proficiency, professional grooming, and live interview mentorship.',
    {
      x: 52,
      y: y1,
      maxWidth: pageWidth - 104,
      font: sansRegular,
      size: 10,
      lineHeight: 15,
      color: COLORS.cloud,
    },
  );

  // Director's Message Executive Box
  y1 -= 16;
  const dirBoxHeight = 186;
  const dirBoxY = y1 - dirBoxHeight;
  p1.drawRectangle({
    x: 52,
    y: dirBoxY,
    width: pageWidth - 104,
    height: dirBoxHeight,
    color: COLORS.navyElevated,
    borderColor: COLORS.gold,
    borderWidth: 0.75,
  });
  // Left gold accent bar
  p1.drawRectangle({
    x: 52,
    y: dirBoxY,
    width: 3.5,
    height: dirBoxHeight,
    color: COLORS.gold,
  });

  let dy = dirBoxY + dirBoxHeight - 20;
  p1.drawText('A MESSAGE FROM OUR FOUNDER', {
    x: 70,
    y: dy,
    size: 8,
    font: sansBold,
    color: COLORS.gold,
  });
  dy -= 18;
  dy = drawWrappedText(
    p1,
    '"Our mission is to unlock international aviation horizons for youth right here from Kanyakumari and across Tamil Nadu and Kerala."',
    {
      x: 70,
      y: dy,
      maxWidth: pageWidth - 140,
      font: serifBold,
      size: 12.2,
      lineHeight: 16.5,
      color: COLORS.white,
    },
  );
  dy -= 6;
  dy = drawWrappedText(
    p1,
    'At Ave Maria Aviation Academy, we believe talent knows no geographical boundary. When provided with uncompromising professional grooming, rigorous aviation knowledge, and multi-language fluency in English and German, our students effortlessly rise to meet leading airline benchmarks.',
    {
      x: 70,
      y: dy,
      maxWidth: pageWidth - 140,
      font: sansRegular,
      size: 9,
      lineHeight: 13.5,
      color: COLORS.cloud,
    },
  );
  dy -= 5;
  dy = drawWrappedText(
    p1,
    'Every cadet who walks through our doors is trained with discipline, passion, and individual mentorship. Our 100% completed batch placement outcome is the fulfillment of our cadets\' dreams taking flight into the skies.',
    {
      x: 70,
      y: dy,
      maxWidth: pageWidth - 140,
      font: sansRegular,
      size: 9,
      lineHeight: 13.5,
      color: COLORS.cloud,
    },
  );
  p1.drawText('SAHAYA RAHUL ROBINSON  |  Founder & Chief Mentor, Ave Maria Aviation Academy', {
    x: 70,
    y: dirBoxY + 13,
    size: 8.2,
    font: sansBold,
    color: COLORS.goldLight,
  });

  // 100% Placement Achievement Milestone Panel
  const placeBoxTop = dirBoxY - 18;
  const placeBoxHeight = 160;
  const placeBoxY = placeBoxTop - placeBoxHeight;
  p1.drawRectangle({
    x: 52,
    y: placeBoxY,
    width: pageWidth - 104,
    height: placeBoxHeight,
    color: COLORS.navyDeep,
    borderColor: COLORS.gold,
    borderWidth: 0.85,
  });

  p1.drawText('100%', {
    x: 70,
    y: placeBoxTop - 38,
    size: 30,
    font: serifBold,
    color: COLORS.gold,
  });
  p1.drawText('COMPLETED BATCH MILESTONE', {
    x: 158,
    y: placeBoxTop - 22,
    size: 7.5,
    font: sansBold,
    color: COLORS.goldLight,
  });
  p1.drawText('PLACEMENT ACHIEVEMENT', {
    x: 158,
    y: placeBoxTop - 37,
    size: 13,
    font: sansBold,
    color: COLORS.white,
  });

  drawWrappedText(
    p1,
    'Every student from our completed batch has successfully secured placement, reflecting our commitment to career-focused training and student development.',
    {
      x: 70,
      y: placeBoxTop - 58,
      maxWidth: pageWidth - 140,
      font: sansRegular,
      size: 9,
      lineHeight: 13,
      color: COLORS.cloud,
    },
  );

  // 3 Pathway Mini-Cards inside Placement Panel
  const pathways = [
    {
      title: 'Ground Staff Roles',
      desc: 'Check-in, boarding gate, and ramp supervision at major airports.',
    },
    {
      title: 'Cabin Crew Services',
      desc: 'Domestic & international flight attendant careers with airline fleets.',
    },
    {
      title: 'Aviation Hospitality',
      desc: 'Customer relationship management and VIP executive lounges.',
    },
  ];
  const cardGap = 10;
  const miniCardW = (pageWidth - 140 - cardGap * 2) / 3;
  const miniCardY = placeBoxY + 26;
  const miniCardH = 52;
  pathways.forEach((item, idx) => {
    const cx = 70 + idx * (miniCardW + cardGap);
    p1.drawRectangle({
      x: cx,
      y: miniCardY,
      width: miniCardW,
      height: miniCardH,
      color: COLORS.navyElevated,
      borderColor: COLORS.gold,
      borderWidth: 0.45,
      borderOpacity: 0.7,
    });
    p1.drawText(item.title, {
      x: cx + 8,
      y: miniCardY + miniCardH - 14,
      size: 8.5,
      font: sansBold,
      color: COLORS.goldLight,
    });
    drawWrappedText(p1, item.desc, {
      x: cx + 8,
      y: miniCardY + miniCardH - 26,
      maxWidth: miniCardW - 16,
      font: sansRegular,
      size: 7.4,
      lineHeight: 10.2,
      color: COLORS.slateLight,
    });
  });

  p1.drawText(
    '*Represents certified outcome of the completed batch. Future recruitment depends on airline and employer eligibility criteria.',
    {
      x: 70,
      y: placeBoxY + 10,
      size: 7,
      font: sansRegular,
      color: COLORS.slateLight,
    },
  );

  // Cover Footer Strip
  p1.drawLine({
    start: { x: 52, y: 112 },
    end: { x: pageWidth - 52, y: 112 },
    thickness: 0.75,
    color: COLORS.gold,
  });

  p1.drawText('ACADEMY LOCATION', {
    x: 52,
    y: 94,
    size: 7.5,
    font: sansBold,
    color: COLORS.gold,
  });
  p1.drawText('Palli Junction, Colachel, Kanyakumari District, Tamil Nadu - 629251', {
    x: 52,
    y: 80,
    size: 8.6,
    font: sansRegular,
    color: COLORS.white,
  });
  p1.drawText('Programme Duration: 6 Months Comprehensive  |  Fees: Enquire for Fees', {
    x: 52,
    y: 65,
    size: 8.5,
    font: sansRegular,
    color: COLORS.slateLight,
  });

  const rightColX = 355;
  p1.drawText('ADMISSIONS & WHATSAPP', {
    x: rightColX,
    y: 94,
    size: 7.5,
    font: sansBold,
    color: COLORS.gold,
  });
  p1.drawText('+91 63740 39328', {
    x: rightColX,
    y: 80,
    size: 10.5,
    font: sansBold,
    color: COLORS.white,
  });
  p1.drawText('avemariaaviationacademy@gmail.com', {
    x: rightColX,
    y: 65,
    size: 8.5,
    font: sansRegular,
    color: COLORS.goldLight,
  });
  p1.drawText('PAGE 01 / 03', {
    x: pageWidth - 102,
    y: 44,
    size: 7.5,
    font: sansBold,
    color: COLORS.gold,
  });

  // =========================================================================
  // PAGE 2: FLAGSHIP SIX-MONTH AVIATION PROGRAMMES (FULL COURSE DETAILS)
  // =========================================================================
  const p2 = pdfDoc.addPage([pageWidth, pageHeight]);
  p2.drawRectangle({ x: 0, y: 0, width: pageWidth, height: pageHeight, color: COLORS.white });

  drawPageHeaderBanner(
    p2,
    pageWidth,
    pageHeight,
    'FLAGSHIP SIX-MONTH AVIATION PROGRAMMES',
    'AVE MARIA AVIATION ACADEMY  |  COMPLETE COURSE DETAILS & SYLLABUS',
    'PAGE 02 / 03',
    fonts,
    embeddedLogo,
  );

  // Helper for rendering each Flagship Course Card
  const drawCourseCard = (config: {
    topY: number;
    height: number;
    badge: string;
    title: string;
    durationFee: string;
    description: string;
    highlights: string;
    curriculumHeading: string;
    curriculum: string[];
    careers: string;
    eligibilityNote?: string;
  }) => {
    const cardX = 40;
    const cardW = pageWidth - 80;
    const cardY = config.topY - config.height;

    // Outer card surface & border
    p2.drawRectangle({
      x: cardX,
      y: cardY,
      width: cardW,
      height: config.height,
      color: COLORS.mistBg,
      borderColor: COLORS.borderLight,
      borderWidth: 0.9,
    });

    // Navy card header band
    const hdrH = 40;
    const hdrY = config.topY - hdrH;
    p2.drawRectangle({
      x: cardX,
      y: hdrY,
      width: cardW,
      height: hdrH,
      color: COLORS.navy,
    });
    p2.drawRectangle({
      x: cardX,
      y: hdrY,
      width: cardW,
      height: 1.8,
      color: COLORS.gold,
    });

    p2.drawText(`${config.badge}   |   ${config.title}`, {
      x: cardX + 16,
      y: hdrY + 15,
      size: 12,
      font: serifBold,
      color: COLORS.white,
    });
    const metaW = sansBold.widthOfTextAtSize(config.durationFee, 7.6);
    p2.drawText(config.durationFee, {
      x: cardX + cardW - 16 - metaW,
      y: hdrY + 16,
      size: 7.6,
      font: sansBold,
      color: COLORS.goldLight,
    });

    // Overview paragraph
    let cy = hdrY - 17;
    cy = drawWrappedText(p2, config.description, {
      x: cardX + 16,
      y: cy,
      maxWidth: cardW - 32,
      font: sansRegular,
      size: 9.1,
      lineHeight: 13.2,
      color: COLORS.charcoal,
    });

    // Highlights strip
    cy -= 4;
    p2.drawRectangle({
      x: cardX + 16,
      y: cy - 16,
      width: cardW - 32,
      height: 20,
      color: COLORS.ivoryTint,
      borderColor: COLORS.goldBorderSoft,
      borderWidth: 0.6,
    });
    p2.drawText(`HIGHLIGHTS:  ${config.highlights}`, {
      x: cardX + 22,
      y: cy - 9,
      size: 7.5,
      font: sansBold,
      color: COLORS.aviationBlue,
    });

    // Curriculum 2-column matrix
    cy -= 31;
    p2.drawText(config.curriculumHeading, {
      x: cardX + 16,
      y: cy,
      size: 8.2,
      font: sansBold,
      color: COLORS.navy,
    });
    cy -= 15;

    const col1X = cardX + 16;
    const col2X = cardX + cardW / 2 + 6;
    const half = Math.ceil(config.curriculum.length / 2);

    for (let i = 0; i < half; i++) {
      const leftItem = config.curriculum[i];
      const rightItem = config.curriculum[i + half];
      if (leftItem) {
        drawBulletItem(p2, leftItem, col1X, cy, sansRegular, 8.6, COLORS.charcoal);
      }
      if (rightItem) {
        drawBulletItem(p2, rightItem, col2X, cy, sansRegular, 8.6, COLORS.charcoal);
      }
      cy -= 15.5;
    }

    // Divider before Career Opportunities
    const careerTop = cardY + (config.eligibilityNote ? 66 : 48);
    p2.drawLine({
      start: { x: cardX + 16, y: careerTop },
      end: { x: cardX + cardW - 16, y: careerTop },
      thickness: 0.6,
      color: COLORS.goldBorderSoft,
    });

    let fy = careerTop - 13;
    p2.drawText('CAREER PATHWAYS:', {
      x: cardX + 16,
      y: fy,
      size: 8,
      font: sansBold,
      color: COLORS.aviationBlue,
    });
    fy = drawWrappedText(p2, config.careers, {
      x: cardX + 106,
      y: fy,
      maxWidth: cardW - 122,
      font: sansRegular,
      size: 8.3,
      lineHeight: 11.8,
      color: COLORS.charcoal,
    });

    if (config.eligibilityNote) {
      drawWrappedText(p2, `Eligibility Note: ${config.eligibilityNote}`, {
        x: cardX + 16,
        y: fy - 4,
        maxWidth: cardW - 32,
        font: sansRegular,
        size: 7.4,
        lineHeight: 10.4,
        color: COLORS.muted,
      });
    }
  };

  // Course 01: Ground Staff Management
  drawCourseCard({
    topY: 744,
    height: 322,
    badge: 'COURSE 01',
    title: 'GROUND STAFF MANAGEMENT',
    durationFee: '6 MONTHS  |  ENQUIRE FOR FEES',
    description:
      'Develop the knowledge and professional skills required for airport ground operations, passenger handling, airline services, and airport customer support. Introduces students to terminal workflows and the core responsibilities of ground-handling professionals.',
    highlights:
      'Airport Operations  |  Passenger Handling  |  Check-in  |  Boarding  |  Baggage  |  Customer Service  |  Safety',
    curriculumHeading: 'COMPLETE 12-MODULE CURRICULUM',
    curriculum: GROUND_STAFF_CURRICULUM,
    careers:
      'Airport Customer Service Executive, Passenger Service Agent, Check-in Agent, Boarding Gate Executive, Airport Ground Staff, and entry-level airport operations roles (subject to employer requirements).',
  });

  // Course 02: Cabin Crew Management
  drawCourseCard({
    topY: 404,
    height: 344,
    badge: 'COURSE 02',
    title: 'CABIN CREW MANAGEMENT',
    durationFee: '6 MONTHS  |  ENQUIRE FOR FEES',
    description:
      'Prepare for the professional responsibilities of airline cabin crew through structured training in in-flight passenger services, communication, professional grooming, safety awareness, first aid awareness, and international aviation service standards.',
    highlights:
      'Cabin Crew Duties  |  In-Flight Services  |  Grooming  |  Interaction  |  Safety  |  First Aid  |  Interviews',
    curriculumHeading: 'COMPLETE 11-MODULE CURRICULUM',
    curriculum: CABIN_CREW_CURRICULUM,
    careers: 'Cabin Crew, Flight Attendants (Domestic & International Airline Fleets).',
    eligibilityNote:
      'Recruitment for cabin crew and flight attendant roles is subject to individual airline criteria, medical fitness, age, educational qualifications, and employer eligibility requirements.',
  });

  drawPageFooterStrip(
    p2,
    pageWidth,
    'Ave Maria Aviation Academy  |  Colachel, Kanyakumari - 629251  |  +91 63740 39328',
    'Enquire for Fees  |  Page 02 of 03',
    sansRegular,
  );

  // =========================================================================
  // PAGE 3: 6-MONTH SUPPORTING MODULES, VERIFIED PLACEMENTS & ADMISSIONS DESK
  // =========================================================================
  const p3 = pdfDoc.addPage([pageWidth, pageHeight]);
  p3.drawRectangle({ x: 0, y: 0, width: pageWidth, height: pageHeight, color: COLORS.white });

  drawPageHeaderBanner(
    p3,
    pageWidth,
    pageHeight,
    'THE 6-MONTH IMMERSIVE CURRICULUM & PLACEMENTS',
    'INCLUDED SUPPORTING MODULES, VERIFIED BATCH 2026 ALUMNI & ADMISSIONS DESK',
    'PAGE 03 / 03',
    fonts,
    embeddedLogo,
  );

  // Section A: 4 Supporting Modules (2x2 Grid)
  p3.drawText('INCLUDED IN BOTH 6-MONTH PROGRAMMES  |  CAREER-FOCUSED SUPPORTING MODULES', {
    x: 40,
    y: 744,
    size: 8.4,
    font: sansBold,
    color: COLORS.aviationBlue,
  });

  const gridGap = 14;
  const modCardW = (pageWidth - 80 - gridGap) / 2;
  const modCardH = 144;
  const row1Top = 732;
  const row2Top = row1Top - modCardH - 12;

  SUPPORTING_MODULES.forEach((mod, index) => {
    const col = index % 2;
    const row = Math.floor(index / 2);
    const mx = 40 + col * (modCardW + gridGap);
    const mTop = row === 0 ? row1Top : row2Top;
    const my = mTop - modCardH;

    p3.drawRectangle({
      x: mx,
      y: my,
      width: modCardW,
      height: modCardH,
      color: COLORS.mistBg,
      borderColor: COLORS.borderLight,
      borderWidth: 0.85,
    });
    // Gold top bar
    p3.drawRectangle({
      x: mx,
      y: mTop - 2.5,
      width: modCardW,
      height: 2.5,
      color: COLORS.gold,
    });

    p3.drawText(mod.number, {
      x: mx + 12,
      y: mTop - 16,
      size: 7.4,
      font: sansBold,
      color: COLORS.gold,
    });
    p3.drawText(mod.title, {
      x: mx + 12,
      y: mTop - 29,
      size: 9.6,
      font: serifBold,
      color: COLORS.navy,
    });

    let itemY = mTop - 45;
    const lineStep = mod.items.length >= 9 ? 11.4 : 12.6;
    for (const item of mod.items) {
      drawBulletItem(p3, item, mx + 12, itemY, sansRegular, 8.1, COLORS.charcoal);
      itemY -= lineStep;
    }
  });

  // Section B: Verified Batch 2026 Placements at Chennai International Airport
  const placementsHeadingY = row2Top - modCardH - 24;
  p3.drawText('THE AVE MARIA EXPERIENCE  |  VERIFIED BATCH 2026 PLACEMENTS', {
    x: 40,
    y: placementsHeadingY,
    size: 9.5,
    font: serifBold,
    color: COLORS.navy,
  });
  p3.drawText('Placed at Chennai International Airport', {
    x: 40,
    y: placementsHeadingY - 12,
    size: 8,
    font: sansRegular,
    color: COLORS.muted,
  });

  const pGap = 11;
  const pCardW = (pageWidth - 80 - pGap * 2) / 3;
  const pCardH = 116;
  const pCardTop = placementsHeadingY - 22;
  const pCardY = pCardTop - pCardH;

  VERIFIED_PLACEMENTS.forEach((student, idx) => {
    const px = 40 + idx * (pCardW + pGap);
    p3.drawRectangle({
      x: px,
      y: pCardY,
      width: pCardW,
      height: pCardH,
      color: COLORS.ivoryTint,
      borderColor: COLORS.goldBorderSoft,
      borderWidth: 0.85,
    });
    // Top subtle navy stripe
    p3.drawRectangle({
      x: px,
      y: pCardTop - 22,
      width: pCardW,
      height: 22,
      color: COLORS.navy,
    });
    p3.drawText(student.name.toUpperCase(), {
      x: px + 9,
      y: pCardTop - 14.5,
      size: 8.4,
      font: sansBold,
      color: COLORS.goldLight,
    });
    const batchW = sansBold.widthOfTextAtSize(student.batch, 6.8);
    p3.drawText(student.batch, {
      x: px + pCardW - 8 - batchW,
      y: pCardTop - 14.5,
      size: 6.8,
      font: sansBold,
      color: COLORS.white,
    });

    p3.drawText(student.role, {
      x: px + 9,
      y: pCardTop - 35,
      size: 8.2,
      font: sansBold,
      color: COLORS.navy,
    });
    p3.drawText(student.airport, {
      x: px + 9,
      y: pCardTop - 46,
      size: 7.4,
      font: sansRegular,
      color: COLORS.aviationBlue,
    });

    drawWrappedText(p3, student.quote, {
      x: px + 9,
      y: pCardTop - 62,
      maxWidth: pCardW - 18,
      font: serifItalic,
      size: 7.8,
      lineHeight: 10.6,
      color: COLORS.charcoal,
    });
  });

  // Section C: Why Ave Maria + Official Admissions & Campus Office Card
  const admTop = pCardY - 16;
  const admY = 50;
  const admH = admTop - admY;

  p3.drawRectangle({
    x: 40,
    y: admY,
    width: pageWidth - 80,
    height: admH,
    color: COLORS.navy,
    borderColor: COLORS.gold,
    borderWidth: 1,
  });

  let ay = admTop - 19;
  p3.drawText('WHY CHOOSE AVE MARIA AVIATION ACADEMY', {
    x: 56,
    y: ay,
    size: 8.4,
    font: sansBold,
    color: COLORS.gold,
  });

  const whyLeft = [
    '6-Month Comprehensive Industry-Focused Training',
    'Experienced Trainers & Individual Mentorship',
    'Dedicated Spoken English & German Language Modules',
  ];
  const whyRight = [
    'Hands-on Computer Applications & Airline Interfaces',
    'Aviation Grooming, Etiquette & Live Mock Interviews',
    'Dedicated Placement Support & 100% Batch Milestone',
  ];

  ay -= 15;
  for (let i = 0; i < 3; i++) {
    drawBulletItem(p3, whyLeft[i], 56, ay, sansRegular, 8.2, COLORS.cloud);
    drawBulletItem(p3, whyRight[i], 304, ay, sansRegular, 8.2, COLORS.cloud);
    ay -= 13.5;
  }

  // Divider before Admissions Desk
  const contactDivY = admY + 86;
  p3.drawLine({
    start: { x: 56, y: contactDivY },
    end: { x: pageWidth - 56, y: contactDivY },
    thickness: 0.7,
    color: COLORS.gold,
  });

  // Left Contact Column: Leadership & Location
  p3.drawText('ACADEMY LEADERSHIP & LOCATION', {
    x: 56,
    y: contactDivY - 16,
    size: 7.6,
    font: sansBold,
    color: COLORS.gold,
  });
  p3.drawText('Sahaya Rahul Robinson - Founder & Chief Mentor', {
    x: 56,
    y: contactDivY - 31,
    size: 9.2,
    font: sansBold,
    color: COLORS.white,
  });
  p3.drawText('Palli Junction, Colachel, Kanyakumari District, Tamil Nadu - 629251', {
    x: 56,
    y: contactDivY - 45,
    size: 8.1,
    font: sansRegular,
    color: COLORS.cloud,
  });
  p3.drawText('Visit our campus or call our admissions desk to schedule a counselling session.', {
    x: 56,
    y: contactDivY - 60,
    size: 7.8,
    font: sansRegular,
    color: COLORS.slateLight,
  });

  // Right Contact Column: Direct Desk
  const rcX = 338;
  p3.drawText('ADMISSIONS DESK & FEES ENQUIRY', {
    x: rcX,
    y: contactDivY - 16,
    size: 7.6,
    font: sansBold,
    color: COLORS.gold,
  });
  p3.drawText('Call / WhatsApp:  +91 63740 39328', {
    x: rcX,
    y: contactDivY - 31,
    size: 9.4,
    font: sansBold,
    color: COLORS.goldLight,
  });
  p3.drawText('Email:  avemariaaviationacademy@gmail.com', {
    x: rcX,
    y: contactDivY - 45,
    size: 8.2,
    font: sansRegular,
    color: COLORS.white,
  });
  p3.drawText('Instagram:  @avemariaaviation   |   Fees: Enquire for Fees', {
    x: rcX,
    y: contactDivY - 60,
    size: 8,
    font: sansRegular,
    color: COLORS.slateLight,
  });

  drawPageFooterStrip(
    p3,
    pageWidth,
    'Ave Maria Aviation Academy  |  Training Today, Flying Tomorrow.',
    'Official Course Brochure  |  Page 03 of 03',
    sansRegular,
  );

  return pdfDoc.save();
}

/**
 * Generates and downloads the official course brochure PDF directly on the client
 * using a Blob URL (avoiding iframe navigation errors), with automatic fallback to
 * the server endpoint if needed.
 */
export async function downloadCourseBrochurePdf(): Promise<void> {
  let pdfBytes: Uint8Array | null = null;

  try {
    let logoBytes: Uint8Array | null = null;
    try {
      const logoRes = await fetch(LOGO_PUBLIC_PATH);
      if (logoRes.ok) {
        const buf = await logoRes.arrayBuffer();
        logoBytes = new Uint8Array(buf);
      }
    } catch {
      logoBytes = null;
    }

    pdfBytes = await generateBrochurePdfBytes(logoBytes);
  } catch {
    // Fallback to server-generated PDF bytes if client-side generation fails
    const res = await fetch('/api/brochure.pdf');
    if (!res.ok) {
      throw new Error('Unable to download brochure PDF.');
    }
    const buf = await res.arrayBuffer();
    pdfBytes = new Uint8Array(buf);
  }

  const blob = new Blob([new Uint8Array(pdfBytes)], { type: 'application/pdf' });
  const blobUrl = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = blobUrl;
  link.download = BROCHURE_FILENAME;
  link.rel = 'noopener';
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  window.setTimeout(() => {
    URL.revokeObjectURL(blobUrl);
  }, 15000);
}
