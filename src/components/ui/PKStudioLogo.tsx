"use client";

import React from "react";

interface PKStudioLogoProps {
  size?: number;
  className?: string;
}

/**
 * Bespoke Luxury Vector Emblem for PK Studio
 * Deep Obsidian Squircle + Champagne Gold "PK" Monogram + Electric Cyan Cinema Play Prism
 */
export const PKStudioLogo: React.FC<PKStudioLogoProps> = ({
  size = 40,
  className = ""
}) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 select-none ${className}`}
      aria-label="PK Studio Logo"
    >
      <defs>
        <linearGradient id="pkBgGrad" x1="0" y1="0" x2="120" y2="120" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#141B29" />
          <stop offset="55%" stopColor="#0B0F17" />
          <stop offset="100%" stopColor="#06080D" />
        </linearGradient>
        <linearGradient id="pkRimGrad" x1="8" y1="8" x2="112" y2="112" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FDE68A" stopOpacity="0.85" />
          <stop offset="50%" stopColor="#F59E0B" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#38BDF8" stopOpacity="0.75" />
        </linearGradient>
        <linearGradient id="pkGoldGrad" x1="22" y1="24" x2="96" y2="96" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FEF08A" />
          <stop offset="45%" stopColor="#FBBF24" />
          <stop offset="100%" stopColor="#D97706" />
        </linearGradient>
        <linearGradient id="pkCyanPlay" x1="68" y1="30" x2="104" y2="88" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#67E8F9" />
          <stop offset="100%" stopColor="#0284C7" />
        </linearGradient>
      </defs>

      {/* Outer Luxury Obsidian Squircle */}
      <rect x="4" y="4" width="112" height="112" rx="28" fill="url(#pkBgGrad)" />
      <rect x="5.5" y="5.5" width="109" height="109" rx="26.5" stroke="url(#pkRimGrad)" strokeWidth="2.5" />

      {/* Subtle Top Studio Lens Glow */}
      <ellipse cx="60" cy="22" rx="38" ry="14" fill="#FBBF24" fillOpacity="0.08" />

      {/* Bold Architectural "P" */}
      <path
        d="M24 31H47C57.5 31 64 37.2 64 46.5C64 55.8 57.5 62 47 62H36.5V89H24V31ZM36.5 41.5V51.5H45.8C50.2 51.5 52.5 49.5 52.5 46.5C52.5 43.5 50.2 41.5 45.8 41.5H36.5Z"
        fill="url(#pkGoldGrad)"
      />

      {/* Bold Architectural "K" Stem + Lower Leg in Gold, Upper Prism Wing as Cyan Play Triangle */}
      <path
        d="M68 31H80.5V56.5L97 89H83.2L71.5 65.5L80.5 56.5V89H68V31Z"
        fill="url(#pkGoldGrad)"
      />

      {/* Iconic Cinema Play Prism Forming Upper-Right Wing of K */}
      <path
        d="M78 53.5L98.5 32.5C100.2 30.8 103 32 103 34.4V51.5L78 53.5Z"
        fill="url(#pkCyanPlay)"
      />

      {/* Star Spark Accent */}
      <circle cx="96" cy="24" r="3" fill="#FEF08A" />
    </svg>
  );
};
