/**
  * @file portfolioData.ts
  * @description
  * This file contains centralized data.
 */

export interface TechBubbleItem {
  id: string;
  name: string;
  category: string;
  size: 'sm' | 'md' | 'lg';
  speedFactor: number; // Controls GSAP ScrollTrigger parallax rise speed
  wobbleAmp: number; // Horizontal drift amplitude in px
  offsetY: number; // Initial vertical stagger offset
  shortCode: string;
}

export interface CertificateItem {
  id: string;
  title: string;
  issuer: string;
  date: string;
  credentialId: string;
  summary: string;
  accentHex: string;
  imageUrl?: string;
}

export interface JourneyMilestone {
  id: string;
  date: string;
  depthTag: string;
  company: string;
  location: string;
  description: string;
  keylearnings: string[];
}

export type GalleryCategory = 'All' | 'Journey 1' | 'Journey 2';

export interface GalleryItem {
  id: string;
  title: string;
  category: Exclude<GalleryCategory, 'All'>;
  year: string;
  discipline: string;
  summary: string;
  imageUrl: string;
  imageAlt: string;
}

export const PORTFOLIO_PROFILE = {
  name: 'Angelo Econ',
  role: 'Aspiring Web Developer & Creative Technologist',
  heroIntro:
    'Crafting expressive web experiences, tactile 3D worlds, and resilient frontend architecture — from sunlit interfaces at the surface to intricate systems in the deep.',
  location: 'Davao, Philippines',
  email: 'econ7341@gmail.com',
  socials: [
    { label: 'GitHub', href: 'https://github.com/angeloecon' },
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/angelo-econ-193973315/' },
    { label: 'Dribbble', href: 'https://dribbble.com' },
    { label: 'X / Twitter', href: 'https://x.com' },
  ],
};

export const TECH_STACK_BUBBLES: TechBubbleItem[] = [
  {
    id: 'react',
    name: 'React',
    category: 'UI Architecture',
    size: 'lg',
    speedFactor: 1.25,
    wobbleAmp: 18,
    offsetY: 20,
    shortCode: 'Re',
  },
  {
    id: 'typescript',
    name: 'TypeScript',
    category: 'Type Systems',
    size: 'lg',
    speedFactor: 0.9,
    wobbleAmp: -16,
    offsetY: 64,
    shortCode: 'TS',
  },
  {
    id: 'threejs',
    name: 'Three.js',
    category: '3D & WebGL',
    size: 'lg',
    speedFactor: 1.4,
    wobbleAmp: 22,
    offsetY: 10,
    shortCode: '3D',
  },
  {
    id: 'gsap',
    name: 'GSAP',
    category: 'Motion Choreography',
    size: 'md',
    speedFactor: 1.15,
    wobbleAmp: -20,
    offsetY: 48,
    shortCode: 'GS',
  },
  {
    id: 'tailwind',
    name: 'Tailwind CSS',
    category: 'Design Systems',
    size: 'md',
    speedFactor: 0.85,
    wobbleAmp: 15,
    offsetY: 82,
    shortCode: 'TW',
  },
  {
    id: 'java',
    name: 'Java',
    category: 'Programming Language',
    size: 'md',
    speedFactor: 1.35,
    wobbleAmp: -14,
    offsetY: 28,
    shortCode: 'GL',
  },
  {
    id: 'nextjs',
    name: 'Next.js',
    category: 'Full-Stack Web',
    size: 'md',
    speedFactor: 1.0,
    wobbleAmp: 19,
    offsetY: 56,
    shortCode: 'Nx',
  },
  {
    id: 'nodejs',
    name: 'Node.js',
    category: 'Runtime & APIs',
    size: 'sm',
    speedFactor: 1.2,
    wobbleAmp: -12,
    offsetY: 16,
    shortCode: 'Nd',
  },
  {
    id: 'figma',
    name: 'Figma',
    category: 'Visual Design',
    size: 'sm',
    speedFactor: 0.95,
    wobbleAmp: 14,
    offsetY: 74,
    shortCode: 'Fg',
  },
  {
    id: 'postgresql',
    name: 'PostgreSQL',
    category: 'Database Management',
    size: 'sm',
    speedFactor: 1.3,
    wobbleAmp: -17,
    offsetY: 38,
    shortCode: 'Vt',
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
      'Completed Networking Basics covering  the basics of computer networking and discover how networks operate.',
    accentHex: '#38bdf8',
    imageUrl: '/images/certificate_CISCO_Econ.webp'
  },
  {
    id: 'cert-cybersec-foundation',
    title: 'Foundations of Cybersecurity',
    issuer: 'Google Career Certificates',
    date: 'May 2026',
    credentialId: 'CR98IIOIUHA2',
    summary:
      'Completed Web Accessibility & Inclusive Interaction covering the basics of web accessibility, including accessibility principles, inclusive design, and assistive technologies.',
    accentHex: '#2dd4bf',
    imageUrl: '/images/certificate_coursera_foundation_cybersec_econ.webp'
  },
  {
    id: 'cert-tech-supp',
    title: 'Technical Support Fundamentals',
    issuer: 'Google Career Certificates',
    date: 'May 2026',
    credentialId: 'GR5OL3VWIRNZ',
    summary:
      'Completed Technical Support Fundamentals covering the basics of IT support, including troubleshooting, customer service, networking, operating systems, system administration, and security.',
    accentHex: '#60a5fa',
    imageUrl: '/images/certificate_coursera_tech_supp_econ.webp'
  },
  {
    id: 'cert-cloud-native',
    title: 'Full-Stack TypeScript & Cloud Application Design',
    issuer: 'Open Web Architecture Board',
    date: 'August 2024',
    credentialId: 'OWB-2024-7724',
    summary:
      'End-to-end engineering covering strict TypeScript architecture, RESTful API design, automated testing suites, and resilient deployment workflows.',
    accentHex: '#818cf8',
    // imageUrl: '[Certificate Image]'
  },
];

//  {
//     id: 'journey-1-2026',
//     period: '2026',
//     depthTag: '1,200m · Midnight Zone',
//     role: 'Lead Creative Frontend Engineer',
//     organization: 'Pelagic Interactive Studio',
//     location: 'San Francisco, CA',
//     description:
//       'Directing interactive product launches, bespoke Three.js spatial storytelling, and design system engineering for climate-tech and cultural institutions.',
//     highlights: [
//       'Shipped 60fps WebGL hero narratives for 14 global product launches',
//       'Reduced core bundle payload by 42% through modular geometry instancing',
//     ],
//   },
//   {
//     id: 'journey-2-2025',
//     period: '2023 — 2025',
//     depthTag: '1,650m · Bathypelagic',
//     role: 'Senior UI Engineer & Motion Specialist',
//     organization: 'Northstar Digital Craft',
//     location: 'Seattle, WA',
//     description:
//       'Architected scroll-driven editorial platforms and component libraries uniting editorial typography with responsive GSAP choreography.',
//     highlights: [
//       'Built an accessible 64-component React + TypeScript library adopted by 4 product teams',
//       'Led motion ergonomics review achieving 99 Lighthouse performance & accessibility scores',
//     ],
//   },


export const JOURNEY_MILESTONES: JourneyMilestone[] = [
  {
    id: 'journey-1-2026',
    date: '2026',
    depthTag: '1,200m · Midnight Zone',
    company: 'JAIROSOFT INC.',
    location: 'Davao, Philippines',
    description:
      'Learned how passion drives meaningful software solutions.',
    keylearnings: [
      'Agile Workflow',
      'Communication Skill',
      'AI Harnessing',
    ],
  },
  {
    id: 'journey-2-2025',
    date: '2025',
    depthTag: '1,650m · Bathypelagic',
    company: 'CORALWAVE DIGITAL LABS',
    location: 'Cebu, Philippines',
    description:
      'Explored collaborative product engineering and modern frontend architecture in fast-paced web projects.',
    keylearnings: [
      'Component-Driven Design',
      'Version Control & Code Reviews',
      'Responsive UI Craft',
    ],
  },
  {
    id: 'journey-3-2024',
    date: '2024',
    depthTag: '2,100m · Deep Shelf',
    company: 'PACIFIC TECH COLLECTIVE',
    location: 'Davao, Philippines',
    description:
      'Built full-stack academic and community web applications while strengthening problem-solving and debugging habits.',
    keylearnings: [
      'REST API Integration',
      'Database Modeling',
      'Team Collaboration',
    ],
  },
  {
    id: 'journey-4-2023',
    date: '2023',
    depthTag: '2,600m · Foundation',
    company: 'DAVAO TECH ACADEMY',
    location: 'Davao, Philippines',
    description:
      'Established core computer science fundamentals, web development principles, and interactive interface design.',
    keylearnings: [
      'Core Programming Fundamentals',
      'Web Standards & Accessibility',
      'Creative Problem Solving',
    ],
  },
];

export const GALLERY_CATEGORIES: GalleryCategory[] = ['All', 'Journey 1', 'Journey 2'];

export const GALLERY_ITEMS: GalleryItem[] = [
  {
    id: 'gal-coastal-studio',
    title: 'Coastal Studio Monograph',
    category: 'Journey 1',
    year: '2025',
    discipline: 'Editorial Web · Art Direction',
    summary:
      'A sunlit architectural portfolio balancing generous linen whitespace, custom serif display scales, and responsive image choreography.',
    imageUrl: '/images/gallery_coastal_architecture_1796178517756.jpg',
    imageAlt: 'Sunlit coastal design studio overlooking turquoise waves with laptop on travertine desk',
  },
  {
    id: 'gal-tidal-system',
    title: 'Tidal Design Token Atlas',
    category: 'Journey 1',
    year: '2025',
    discipline: 'Design System · Brand Identity',
    summary:
      'A modular oceanic color and material language translating frosted sea-glass translucency and limestone warmth into reusable UI primitives.',
    imageUrl: '/images/gallery_tidal_design_system_1796178517789.jpg',
    imageAlt: 'Curated oceanic color swatches, frosted sea-glass prisms, and brass dividers on limestone',
  },
  {
    id: 'gal-reef-cartography',
    title: 'Reef Topographic Visualizer',
    category: 'Journey 1',
    year: '2024',
    discipline: 'Data Storytelling · Cartography',
    summary:
      'Interactive aerial reef exploration pairing shallow tidal elevation maps with fluid pan-and-zoom storytelling.',
    imageUrl: '/images/gallery_reef_cartography_1796178519670.jpg',
    imageAlt: 'Overhead aerial view of sunlit coral reef sandbars and turquoise tidal channels',
  },
  {
    id: 'gal-webgl-waves',
    title: 'Pelagic Glass Wave Study',
    category: 'Journey 2',
    year: '2025',
    discipline: 'Three.js · Procedural Shaders',
    summary:
      'Sculptural WebGL experiment modeling caustic refractions and translucent glass ribbons suspended in twilight indigo space.',
    imageUrl: '/images/gallery_webgl_wave_study_1796178521212.jpg',
    imageAlt: 'Sculptural translucent glass ocean wave ribbons suspended in deep twilight navy space',
  },
  {
    id: 'gal-abyssal-acoustics',
    title: 'Abyssal Acoustics Archive',
    category: 'Journey 2',
    year: '2024',
    discipline: 'Interactive Audio · Deep Sea UI',
    summary:
      'Atmospheric nocturnal showcase capturing deep-sea bioluminescent rhythms with restrained dark-mode typography and micro-interactions.',
    imageUrl: '/images/gallery_abyssal_acoustics_1796178522464.jpg',
    imageAlt: 'Translucent deep-sea jellyfish drifting in midnight indigo water with soft cyan filaments',
  },
  {
    id: 'gal-bathymetry-atlas',
    title: 'Bathymetry Relief Exhibition',
    category: 'Journey 2',
    year: '2024',
    discipline: 'Spatial Installation · Digital Twin',
    summary:
      'Digital companion to a layered slate and brushed-brass ocean trench relief sculpture, translating depth contours into tactile scroll choreography.',
    imageUrl: '/images/gallery_bathymetry_atlas_1796178516260.jpg',
    imageAlt: 'Illuminated dark indigo bathymetric ocean contour relief sculpture in slate and brass',
  },
];
