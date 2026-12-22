import React from 'react';

interface NoirxLogoProps {
  size?: number;
  className?: string;
}

export const NoirxLogo: React.FC<NoirxLogoProps> = ({ size = 28, className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-label="NOIRX Crown Emblem"
  >
    <defs>
      <linearGradient id="nxLogoGold" x1="16" y1="22" x2="48" y2="56" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#F6DF96" />
        <stop offset="50%" stopColor="#D4AF37" />
        <stop offset="100%" stopColor="#947221" />
      </linearGradient>
      <linearGradient id="nxLogoSilver" x1="16" y1="8" x2="48" y2="24" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FFFFFF" />
        <stop offset="55%" stopColor="#C8CED6" />
        <stop offset="100%" stopColor="#757C87" />
      </linearGradient>
    </defs>
    {/* Crown */}
    <path
      d="M19 20L16 11L25 16L32 7L39 16L48 11L45 20H19Z"
      fill="url(#nxLogoSilver)"
    />
    <circle cx="16" cy="10" r="1.6" fill="#E8ECF2" />
    <circle cx="32" cy="6.2" r="2" fill="#FFFFFF" />
    <circle cx="48" cy="10" r="1.6" fill="#E8ECF2" />
    <rect x="19" y="21.5" width="26" height="2.2" rx="0.5" fill="url(#nxLogoSilver)" />
    {/* Architectural N */}
    <path
      d="M19 26H25.2L38.8 47.4V26H45V57H38.8L25.2 35.6V57H19V26Z"
      fill="url(#nxLogoGold)"
    />
  </svg>
);
