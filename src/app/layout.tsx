import type { Metadata } from 'next';
import {
  Cinzel,
  Cinzel_Decorative,
  IBM_Plex_Mono,
  Plus_Jakarta_Sans,
} from 'next/font/google';
import 'locomotive-scroll/locomotive-scroll.css';
import { THEME_STORAGE_KEY } from '@/constants/navigation';
import './globals.css';

const cinzel = Cinzel({
  variable: '--font-cinzel',
  subsets: ['latin'],
  weight: ['500', '600', '700'],
});

const cinzelDecorative = Cinzel_Decorative({
  variable: '--font-cinzel-decorative',
  subsets: ['latin'],
  weight: ['400', '700', '900'],
});

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: '--font-plus-jakarta-sans',
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
});

const ibmPlexMono = IBM_Plex_Mono({
  variable: '--font-ibm-plex-mono',
  subsets: ['latin'],
  weight: ['400', '500', '600'],
});

const SITE_TITLE = 'Angelo F. E | Personal Portfolio';
const SITE_DESCRIPTION =
  'Personal portfolio of Angelo Econ, a full-stack web developer from Davao. Tech stack, certifications, industry visits, and contact.';

const THEME_INIT_SCRIPT = `
  try {
    if (window.localStorage.getItem('${THEME_STORAGE_KEY}') === 'dark') {
      document.documentElement.classList.add('dark');
    }
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
    window.scrollTo(0, 0);
  } catch {}
`;

export const metadata: Metadata = {
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
  openGraph: {
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
  },
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${cinzel.variable} ${cinzelDecorative.variable} ${plusJakartaSans.variable} ${ibmPlexMono.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
        <noscript>
          <style>{`[data-testid="ocean-preloader"]{display:none!important}`}</style>
        </noscript>
      </head>
      <body className="bg-[#030814] text-slate-900 antialiased selection:bg-cyan-300/30">
        {children}
      </body>
    </html>
  );
}
