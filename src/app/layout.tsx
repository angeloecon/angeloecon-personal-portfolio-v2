import type { Metadata } from 'next';
import {
  Bricolage_Grotesque,
  JetBrains_Mono,
  Plus_Jakarta_Sans,
} from 'next/font/google';
import 'locomotive-scroll/locomotive-scroll.css';
import { THEME_STORAGE_KEY } from '@/constants/navigation';
import './globals.css';

const bricolageGrotesque = Bricolage_Grotesque({
  variable: '--font-bricolage-grotesque',
  subsets: ['latin'],
  weight: ['500', '600', '700'],
});

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: '--font-plus-jakarta-sans',
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
});

const jetbrainsMono = JetBrains_Mono({
  variable: '--font-jetbrains-mono',
  subsets: ['latin'],
  weight: ['400', '500'],
});

const SITE_TITLE = 'Angelo F. E | Personal Portfolio';
const SITE_DESCRIPTION =
  'My personal portfolio showcasing my projects, skills, and experiences in web development and design. Explore my work and learn more about me.';

const THEME_INIT_SCRIPT = `
  try {
    if (window.localStorage.getItem('${THEME_STORAGE_KEY}') === 'dark') {
      document.documentElement.classList.add('dark');
    }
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
      className={`${bricolageGrotesque.variable} ${plusJakartaSans.variable} ${jetbrainsMono.variable}`}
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
