import React from 'react';

interface IconProps {
  className?: string;
}

export const TelegramLogo: React.FC<IconProps> = ({ className = 'w-6 h-6' }) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
    <circle cx="12" cy="12" r="12" fill="#26A5E4" />
    <path
      fill="#FFFFFF"
      d="M17.46 7.43c.19-.74-.28-1.03-.85-.82l-11.2 4.32c-.76.3-.75.73-.13.92l2.87.9 6.65-4.19c.31-.19.6-.09.36.12l-5.39 4.86-.21 3.04c.31 0 .45-.14.62-.31l1.49-1.45 3.1 2.29c.57.31.98.15 1.12-.53l2.01-9.48v.33Z"
    />
  </svg>
);

export const WhatsAppLogo: React.FC<IconProps> = ({ className = 'w-6 h-6' }) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
    <circle cx="12" cy="12" r="12" fill="#25D366" />
    <path
      fill="#FFFFFF"
      d="M12.04 5.5a6.48 6.48 0 0 0-5.58 9.79l-.72 2.63 2.7-.71a6.48 6.48 0 0 0 3.6 1.09h.01a6.49 6.49 0 0 0 6.48-6.48 6.48 6.48 0 0 0-6.49-6.32Zm3.8 9.21c-.16.45-.94.86-1.31.91-.34.05-.77.07-1.24-.08-.29-.09-.66-.22-1.13-.42-1.99-.86-3.29-2.86-3.39-2.99-.1-.13-.81-1.08-.81-2.06 0-.98.51-1.46.7-1.66.18-.2.4-.25.53-.25h.38c.12 0 .29-.05.45.34.16.4.56 1.38.61 1.48.05.1.08.22.02.35-.07.13-.1.22-.2.33-.1.12-.21.26-.3.35-.1.1-.2.2-.09.4.12.2.52.86 1.12 1.4.77.69 1.42.9 1.62 1 .2.1.32.08.43-.05.12-.13.5-.58.63-.78.13-.2.27-.17.45-.1.18.07 1.17.55 1.37.65.2.1.34.15.39.23.05.08.05.48-.11.93Z"
    />
  </svg>
);

export const InstagramLogo: React.FC<IconProps> = ({ className = 'w-6 h-6' }) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="ig-brand-grad" x1="0" y1="24" x2="24" y2="0" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FD5949" />
        <stop offset="50%" stopColor="#D6249F" />
        <stop offset="100%" stopColor="#285AEB" />
      </linearGradient>
    </defs>
    <rect x="0" y="0" width="24" height="24" rx="6.5" fill="url(#ig-brand-grad)" />
    <rect x="5.2" y="5.2" width="13.6" height="13.6" rx="4" fill="none" stroke="#FFFFFF" strokeWidth="1.6" />
    <circle cx="12" cy="12" r="3.2" fill="none" stroke="#FFFFFF" strokeWidth="1.6" />
    <circle cx="16.1" cy="7.9" r="0.95" fill="#FFFFFF" />
  </svg>
);

export const YouTubeLogo: React.FC<IconProps> = ({ className = 'w-6 h-6' }) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
    <rect x="0" y="3" width="24" height="18" rx="5.5" fill="#FF0000" />
    <polygon points="10,8.5 16.5,12 10,15.5" fill="#FFFFFF" />
  </svg>
);

export const GmailLogo: React.FC<IconProps> = ({ className = 'w-6 h-6' }) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
    <rect x="0" y="2" width="24" height="20" rx="5" fill="#FFFFFF" />
    <path fill="#4285F4" d="M3.5 18.5V8.7l3.7 2.8v7H4.8a1.3 1.3 0 0 1-1.3-1.3Z" />
    <path fill="#34A853" d="M20.5 18.5V8.7l-3.7 2.8v7h2.4a1.3 1.3 0 0 0 1.3-1.3Z" />
    <path fill="#FBBC04" d="M16.8 11.5V6.6l3.7-2.6v4.7l-3.7 2.8Z" />
    <path fill="#EA4335" d="M7.2 11.5V6.6L12 10.2l4.8-3.6v4.9L12 15.1l-4.8-3.6Z" />
    <path fill="#C5221F" d="M3.5 8.7V6.6l3.7 2.8V11.5L3.5 8.7Z" />
  </svg>
);

export const FacebookLogo: React.FC<IconProps> = ({ className = 'w-6 h-6' }) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
    <circle cx="12" cy="12" r="12" fill="#1877F2" />
    <path
      fill="#FFFFFF"
      d="M13.5 19.5v-6.7h2.25l.34-2.6H13.5V8.54c0-.75.21-1.27 1.29-1.27h1.38V4.94c-.24-.03-1.06-.1-2.01-.1-1.99 0-3.36 1.22-3.36 3.45v1.91H8.55v2.6h2.25v6.7h2.7Z"
    />
  </svg>
);

export const DiscordLogo: React.FC<IconProps> = ({ className = 'w-6 h-6' }) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
    <rect x="0" y="0" width="24" height="24" rx="6.5" fill="#5865F2" />
    <path
      fill="#FFFFFF"
      d="M17.3 7.6a10.4 10.4 0 0 0-2.6-.8l-.3.6a9.6 9.6 0 0 0-4.8 0l-.3-.6c-.9.15-1.8.43-2.6.8C5.1 10.1 4.6 12.6 4.8 15c1.1.82 2.2 1.3 3.2 1.6l.68-1.1c-.38-.14-.74-.32-1.08-.53l.26-.2c2.1.98 4.4.98 6.48 0l.26.2c-.34.21-.7.39-1.08.53l.68 1.1c1-.3 2.1-.78 3.2-1.6.26-2.8-.44-5.2-1.7-7.4Zm-7.6 5.9c-.6 0-1.1-.55-1.1-1.22 0-.67.48-1.22 1.1-1.22.62 0 1.11.55 1.1 1.22 0 .67-.48 1.22-1.1 1.22Zm4.6 0c-.6 0-1.1-.55-1.1-1.22 0-.67.48-1.22 1.1-1.22.62 0 1.11.55 1.1 1.22 0 .67-.48 1.22-1.1 1.22Z"
    />
  </svg>
);
