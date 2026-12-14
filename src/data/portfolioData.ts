import type {
  CertificateItem,
  GalleryAlbum,
  GalleryCategory,
  JourneyMilestone,
  PortfolioProfile,
  TechBubbleItem,
} from '@/types/GlobalTypes';

export const PORTFOLIO_PROFILE: PortfolioProfile = {
  name: 'Angelo Econ',
  role: 'Full-Stack Web Developer',
  heroIntro:
    "I'm Angelo, a full-stack web developer based in Davao. I build web applications with TypeScript, Next.js, Express, and SQL, focusing on clean interfaces and reliable backends.",
  location: 'Davao, Philippines',
  email: 'econ7341@gmail.com',
  socials: [
    { label: 'GitHub', href: 'https://github.com/angeloecon' },
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/angelo-econ-193973315/' },
  ],
};

export const TECH_STACK_BUBBLES: TechBubbleItem[] = [
  {
    id: 'typescript',
    name: 'TypeScript',
    size: 'lg',
    floatAmp: 8,
    floatDuration: 2.9,
    floatDelay: 0,
    desktopOffsetY: 0,
  },
  {
    id: 'javascript',
    name: 'JavaScript',
    size: 'md',
    floatAmp: 9,
    floatDuration: 3.3,
    floatDelay: 0.4,
    desktopOffsetY: 26,
  },
  {
    id: 'css',
    name: 'CSS',
    size: 'lg',
    floatAmp: 10,
    floatDuration: 3.0,
    floatDelay: 0.8,
    desktopOffsetY: 8,
  },
  {
    id: 'sql',
    name: 'SQL',
    size: 'sm',
    floatAmp: 7,
    floatDuration: 2.6,
    floatDelay: 0.9,
    desktopOffsetY: 6,
  },
  {
    id: 'java',
    name: 'Java',
    size: 'lg',
    floatAmp: 10,
    floatDuration: 3.5,
    floatDelay: 0.25,
    desktopOffsetY: 32,
  },
  {
    id: 'expressjs',
    name: 'Express.js',
    size: 'md',
    floatAmp: 7,
    floatDuration: 2.8,
    floatDelay: 0.7,
    desktopOffsetY: 12,
  },
  {
    id: 'nextjs',
    name: 'Next.js',
    size: 'lg',
    floatAmp: 8,
    floatDuration: 3.1,
    floatDelay: 1.1,
    desktopOffsetY: 18,
  },
  {
    id: 'postman',
    name: 'Postman',
    size: 'sm',
    floatAmp: 9,
    floatDuration: 2.7,
    floatDelay: 0.55,
    desktopOffsetY: 0,
  },
  {
    id: 'tailwind',
    name: 'Tailwind CSS',
    size: 'md',
    floatAmp: 8,
    floatDuration: 3.4,
    floatDelay: 1.3,
    desktopOffsetY: 28,
  },
  {
    id: 'firebase',
    name: 'Firebase',
    size: 'md',
    floatAmp: 9,
    floatDuration: 3.2,
    floatDelay: 0.35,
    desktopOffsetY: 18,
  },
  {
    id: 'figma',
    name: 'Figma',
    size: 'sm',
    floatAmp: 7,
    floatDuration: 2.85,
    floatDelay: 1.05,
    desktopOffsetY: 0,
  },
  {
    id: 'git',
    name: 'Git',
    size: 'md',
    floatAmp: 8,
    floatDuration: 3.45,
    floatDelay: 0.6,
    desktopOffsetY: 26,
  },
  {
    id: 'dbeaver',
    name: 'DBeaver',
    size: 'sm',
    floatAmp: 9,
    floatDuration: 3.15,
    floatDelay: 1.25,
    desktopOffsetY: 12,
  },
];

export const CERTIFICATES: CertificateItem[] = [
  {
    id: 'cert-networking-basics',
    title: 'Networking Basics',
    issuer: 'CISCO Networking Academy',
    date: 'May 2026',
    credentialId: 'b86745df-f171-4dc2-86a0-502b299ba24a',
    summary:
      'Covered core computer networking concepts, including IP addressing, protocols, routing, and how devices communicate across networks.',
    accentHex: '#38bdf8',
    imageUrl: '/images/certificates/certificate_CISCO_Econ.webp',
  },
  {
    id: 'cert-cybersec-foundation',
    title: 'Foundations of Cybersecurity',
    issuer: 'Google Career Certificates',
    date: 'May 2026',
    credentialId: 'CR98IIOIUHA2',
    summary:
      'Covered core cybersecurity concepts, common threats and vulnerabilities, security frameworks, and everyday tools used to protect systems and data.',
    accentHex: '#2dd4bf',
    imageUrl: '/images/certificates/certificate_coursera_foundation_cybersec_econ.webp',
  },
  {
    id: 'cert-tech-supp',
    title: 'Technical Support Fundamentals',
    issuer: 'Google Career Certificates',
    date: 'May 2026',
    credentialId: 'GR5OL3VWIRNZ',
    summary:
      'Covered foundational IT support skills, including hardware and OS troubleshooting, networking basics, system administration, and security practices.',
    accentHex: '#60a5fa',
    imageUrl: '/images/certificates/certificate_coursera_tech_supp_econ.webp',
  },
  {
    id: 'cert-of-completion',
    title: 'Educational Trip Completion',
    issuer: 'WATT',
    date: 'Nov 2026',
    summary:
      'Completed an educational industry tour across Jairosoft Inc., ActiveSystem Software Inc., Davao City Central 911, and PSSO, observing real-world software workflows and public safety systems.',
    accentHex: '#60a5fa',
    imageUrl: '/images/certificates/certificate_of_completion_image_educational_trip.webp',
  },
];

export const JOURNEY_MILESTONES: JourneyMilestone[] = [
  {
    id: 'journey-1-2026',
    date: '2026',
    depthTag: '2,000m · Midnight Zone',
    company: 'JAIROSOFT INC.',
    location: 'Buhangin, Davao City, Davao del Sur, PH',
    description:
      'Saw how Jairosoft integrates AI tools into day-to-day software delivery and business operations.',
    keylearnings: [
      'Agile Workflow',
      'Communication Skill',
      'AI Harnessing',
      'Team Collaboration',
    ],
  },
  {
    id: 'journey-2-2026',
    date: '2026',
    depthTag: '2,250m · Bathypelagic',
    company: 'ACTIVESYSTEM SOFTWARE INC',
    location: '4F, Landco Building, J.P. Laurel Ave, Poblacion District, Davao City, Davao del Sur, PH',
    description:
      'Observed how ActiveSystem handles POS system integrations and database migrations in production environments.',
    keylearnings: [
      'Component-Driven Design',
      'POS System Integration',
      'Database Migration',
    ],
  },
  {
    id: 'journey-3-2026',
    date: '2026',
    depthTag: '2,500m · Deep Shelf',
    company: 'DAVAO CITY CENTRAL COMMUNICATION & EMERGENCY RESPONSE CENTER',
    location: 'Central 911, Bldg Daang Patnubay, Talomo, Davao City, Davao del Sur, PH',
    description:
      'Toured Davao City Central 911 to see how dispatch communication, search and rescue, and emergency response units coordinate in real time.',
    keylearnings: [
      'Communication',
      'Search & Rescue Systems',
      'Emergency Utility Vehicles',
    ],
  },
  {
    id: 'journey-4-2026',
    date: '2026',
    depthTag: '2,750m · Lower Midnight',
    company: 'PUBLIC SAFETY & SECURITY OFFICE (PSSO)',
    location: 'Daang Patnubay, Talomo, Davao City, Davao del Sur, PH',
    description:
      'Visited PSSO to learn how city-wide safety protocols, monitoring, and rapid-response coordination are managed.',
    keylearnings: [
      'Emergency Response Systems',
      'Emergency Communication Protocols',
      'Prevention & Safety Measures',
    ],
  },
];

export const GALLERY_CATEGORIES: GalleryCategory[] = ['All', 'Educational Trip', 'Journal'];

export const Gallery_Groups_alt: GalleryAlbum[] = [
  {
    name: 'Jairosoft Inc. (2026)',
    thumbnailUrl: '/images/gallery/jairosoft_image_4.webp',
    category: 'Educational Trip',
    items: [
      {
        id: 'jairosoft_image_1',
        imageUrl: '/images/gallery/jairosoft_image_1.webp',
        imageAlt: 'Jairosoft Inc. Image 1',
      },
      {
        id: 'jairosoft_image_2',
        imageUrl: '/images/gallery/jairosoft_image_2.webp',
        imageAlt: 'Jairosoft Inc. Image 2',
      },
      {
        id: 'jairosoft_image_3',
        imageUrl: '/images/gallery/jairosoft_image_3.webp',
        imageAlt: 'Jairosoft Inc. Image 3',
      },
      {
        id: 'jairosoft_image_4',
        imageUrl: '/images/gallery/jairosoft_image_4.webp',
        imageAlt: 'Jairosoft Inc. Image 4',
      },
    ],
  },
  {
    name: 'ActiveSystem Software Inc (2026)',
    thumbnailUrl: '/images/gallery/active_system_image_2.webp',
    category: 'Educational Trip',
    items: [
      {
        id: 'active_system_image_1',
        imageUrl: '/images/gallery/active_system_image_1.webp',
        imageAlt: 'ActiveSystem Inc. Image 1',
      },
      {
        id: 'active_system_image_2',
        imageUrl: '/images/gallery/active_system_image_2.webp',
        imageAlt: 'ActiveSystem Inc. Image 2',
      },
      {
        id: 'active_system_image_3',
        imageUrl: '/images/gallery/active_system_image_3.webp',
        imageAlt: 'ActiveSystem Inc. Image 3',
      },
    ],
  },
  {
    name: 'Davao City Central Communication & Emergency Response Center (2026)',
    thumbnailUrl: '/images/gallery/dccc_image_3.webp',
    category: 'Educational Trip',
    items: [
      {
        id: 'dccc_image_1',
        imageUrl: '/images/gallery/dccc_image_1.webp',
        imageAlt: 'Davao City Central Communication & Emergency Response Center Image 1',
      },
      {
        id: 'dccc_image_2',
        imageUrl: '/images/gallery/dccc_image_2.webp',
        imageAlt: 'Davao City Central Communication & Emergency Response Center Image 2',
      },
      {
        id: 'dccc_image_3',
        imageUrl: '/images/gallery/dccc_image_3.webp',
        imageAlt: 'Davao City Central Communication & Emergency Response Center Image 3',
      },
    ],
  },
  {
    name: 'Public Safety & Security Office (2026)',
    thumbnailUrl: '/images/gallery/psso_image_4.webp',
    category: 'Educational Trip',
    items: [
      {
        id: 'psso_image_1',
        imageUrl: '/images/gallery/psso_image_1.webp',
        imageAlt: 'Public Safety & Security Office Inc. Image 1',
      },
      {
        id: 'psso_image_2',
        imageUrl: '/images/gallery/psso_image_2.webp',
        imageAlt: 'Public Safety & Security Office Inc. Image 2',
      },
      {
        id: 'psso_image_3',
        imageUrl: '/images/gallery/psso_image_3.webp',
        imageAlt: 'Public Safety & Security Office Inc. Image 3',
      },
      {
        id: 'psso_image_4',
        imageUrl: '/images/gallery/psso_image_4.webp',
        imageAlt: 'Public Safety & Security Office Inc. Image 4',
      },
    ],
  },
  {
    name: 'Learning Journal',
    thumbnailUrl: '/images/gallery/learning_journal_image_1.webp',
    category: 'Journal',
    items: [
      {
        id: 'journal_image_1',
        imageUrl: '/images/gallery/learning_journal_image_1.webp',
        imageAlt: 'Learning Journal Image 1',
      },
      {
        id: 'journal_image_2',
        imageUrl: '/images/gallery/learning_journal_image_2.webp',
        imageAlt: 'Learning Journal Image 2',
      },
      {
        id: 'journal_image_3',
        imageUrl: '/images/gallery/learning_journal_image_3.webp',
        imageAlt: 'Learning Journal Image 3',
      },
      {
        id: 'journal_image_4',
        imageUrl: '/images/gallery/learning_journal_image_4.webp',
        imageAlt: 'Learning Journal Image 4',
      },
    ],
  },
  {
    name: 'Davao Trip Extra (2026)',
    thumbnailUrl: '/images/gallery/davao_trip_extra_image_1.webp',
    category: 'Educational Trip',
    items: [
      {
        id: 'davao_trip_image_1',
        imageUrl: '/images/gallery/davao_trip_extra_image_1.webp',
        imageAlt: 'Davao Trip Extra Image 1',
      },
      {
        id: 'davao_trip_image_2',
        imageUrl: '/images/gallery/davao_trip_extra_image_2.webp',
        imageAlt: 'Davao Trip Extra Image 2',
      },
      {
        id: 'davao_trip_image_3',
        imageUrl: '/images/gallery/davao_trip_extra_image_3.webp',
        imageAlt: 'Davao Trip Extra Image 3',
      },
    ],
  },
];
