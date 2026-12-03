import type { TechIconProps } from '@/types/GlobalTypes';

export function TechIcon({ icon, className = 'h-9 w-9 sm:h-10 sm:w-10' }: TechIconProps) {
  switch (icon) {
    case 'typescript':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <rect x="4" y="4" width="40" height="40" rx="8" fill="#3178C6" />
          <path
            d="M12.5 22.8H25.2V26.2H20.8V38.2H16.9V26.2H12.5V22.8Z"
            fill="#FFFFFF"
          />
          <path
            d="M27 34.4C28.3 35.3 30 35.9 31.7 35.9C33.4 35.9 34.3 35.2 34.3 34.1C34.3 33.1 33.6 32.5 31.5 31.8C28.3 30.8 26.5 29.2 26.5 26.6C26.5 23.8 28.9 22 32.4 22C34.4 22 36 22.5 37.2 23.2L36 26.3C35 25.7 33.7 25.2 32.3 25.2C30.8 25.2 30.1 25.9 30.1 26.7C30.1 27.7 30.9 28.2 33 29C36.4 30.1 38 31.6 38 34.2C38 37.1 35.7 39 31.7 39C29.5 39 27.3 38.3 26.1 37.4L27 34.4Z"
            fill="#FFFFFF"
          />
        </svg>
      );

    case 'javascript':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <rect x="4" y="4" width="40" height="40" rx="8" fill="#F7DF1E" />
          <path
            d="M22.8 22.5V33.6C22.8 36.9 20.9 38.8 17.6 38.8C15.5 38.8 14 38 13.1 36.8L15.8 34.7C16.3 35.4 16.9 35.9 17.8 35.9C18.9 35.9 19.4 35.2 19.4 33.6V22.5H22.8Z"
            fill="#14181F"
          />
          <path
            d="M27.3 34.5C28.5 35.4 30.1 36 31.8 36C33.4 36 34.3 35.3 34.3 34.2C34.3 33.2 33.6 32.6 31.5 31.9C28.4 30.9 26.7 29.3 26.7 26.8C26.7 24 29 22.2 32.4 22.2C34.4 22.2 36 22.7 37.1 23.5L35.8 26.5C34.9 25.9 33.7 25.4 32.3 25.4C30.8 25.4 30.1 26.1 30.1 26.9C30.1 27.9 31 28.4 33.1 29.2C36.4 30.3 37.9 31.8 37.9 34.3C37.9 37.2 35.6 39 31.7 39C29.5 39 27.4 38.3 26.2 37.4L27.3 34.5Z"
            fill="#14181F"
          />
        </svg>
      );

    case 'sql':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <ellipse cx="24" cy="12" rx="14" ry="5.5" fill="#38BDF8" fillOpacity="0.28" stroke="#7DD3FC" strokeWidth="2.4" />
          <path
            d="M10 12V22C10 25 16.3 27.5 24 27.5C31.7 27.5 38 25 38 22V12"
            stroke="#7DD3FC"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <path
            d="M10 22V32C10 35 16.3 37.5 24 37.5C31.7 37.5 38 35 38 32V22"
            stroke="#38BDF8"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <rect x="13" y="25" width="22" height="10.5" rx="3.5" fill="#07223B" stroke="#7DD3FC" strokeWidth="1.4" />
          <text
            x="24"
            y="32.6"
            textAnchor="middle"
            fill="#E0F7FF"
            fontSize="7.4"
            fontWeight="700"
            fontFamily="ui-monospace, SFMono-Regular, monospace"
            letterSpacing="0.6"
          >
            SQL
          </text>
        </svg>
      );

    case 'java':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <path
            d="M21 20C18.5 17 24.5 14 21.5 9.5"
            stroke="#FB923C"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <path
            d="M27.5 19.5C25.5 16.8 30.5 14.5 27.8 11"
            stroke="#F97316"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <path
            d="M14 23H31V30.5C31 34.4 27.9 37 22.5 37C17.1 37 14 34.4 14 30.5V23Z"
            fill="#E2F4FF"
            fillOpacity="0.16"
            stroke="#E0F2FE"
            strokeWidth="2.3"
            strokeLinejoin="round"
          />
          <path
            d="M31 25H34.2C36 25 37.4 26.4 37.4 28.2C37.4 30 36 31.4 34.2 31.4H31"
            stroke="#E0F2FE"
            strokeWidth="2.3"
            strokeLinecap="round"
          />
          <path
            d="M11 40.5C15.5 42.2 29.5 42.2 35.5 40.2"
            stroke="#60A5FA"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'expressjs':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <circle cx="24" cy="24" r="19" fill="#0B1F38" fillOpacity="0.55" stroke="#BAE6FD" strokeOpacity="0.45" strokeWidth="1.6" />
          <path
            d="M11.5 24.5H23.2C23.2 20.4 20.8 17.8 17.5 17.8C14 17.8 11.4 20.5 11.4 24.4C11.4 28.4 14 31 17.7 31C20.2 31 22 29.9 22.9 28.3"
            stroke="#F8FDFF"
            strokeWidth="2.3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M27.2 18.4L36.2 30.6M36.2 18.4L27.2 30.6"
            stroke="#7EE8FA"
            strokeWidth="2.3"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'nextjs':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <circle cx="24" cy="24" r="19" fill="#0B1220" stroke="#F1F5F9" strokeWidth="2.2" />
          <path
            d="M17.5 32.5V16.5L32.8 36.2"
            stroke="#FFFFFF"
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M30.5 16.5V27.2"
            stroke="#FFFFFF"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'postman':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <circle cx="24" cy="24" r="19" fill="#FF6C37" />
          <path
            d="M26.5 15.5L32.5 21.5L21 33L15 27L26.5 15.5Z"
            fill="#FFFFFF"
          />
          <path
            d="M29.8 18.2L35.2 12.8"
            stroke="#FFFFFF"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          <circle cx="24.5" cy="23.5" r="3" fill="#FF6C37" />
          <path
            d="M14.5 28.5L13 35L19.5 33.5"
            stroke="#FFFFFF"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'tailwind':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <path
            d="M15.5 20.5C17 14.8 20.5 12 26 12C33 12 34.4 17.2 38 18.1C40.4 18.7 42.5 17.8 44.3 15.5C42.8 21.2 39.3 24 33.8 24C26.8 24 25.4 18.8 21.8 17.9C19.4 17.3 17.3 18.2 15.5 20.5ZM4.3 33.5C5.8 27.8 9.3 25 14.8 25C21.8 25 23.2 30.2 26.8 31.1C29.2 31.7 31.3 30.8 33.1 28.5C31.6 34.2 28.1 37 22.6 37C15.6 37 14.2 31.8 10.6 30.9C8.2 30.3 6.1 31.2 4.3 33.5Z"
            fill="#38BDF8"
          />
        </svg>
      );

    case 'firebase':
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <path
            d="M13 34.5L17.4 10.8C17.6 9.6 19.2 9.4 19.8 10.5L24.5 19.2L13 34.5Z"
            fill="#FFA000"
          />
          <path
            d="M13 34.5L24.5 19.2L29.6 14.2C30.5 13.3 32 13.8 32.2 15L35.4 34.5L24.2 40.8L13 34.5Z"
            fill="#FFCA28"
          />
          <path
            d="M13 34.5L24.2 40.8L35.4 34.5L24.5 23.5L13 34.5Z"
            fill="#F57C00"
            fillOpacity="0.88"
          />
        </svg>
      );
  }
}
