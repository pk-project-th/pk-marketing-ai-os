"use client";

import React from "react";

interface PKStudioLogoProps {
  size?: number;
  className?: string;
}

/**
 * Architectural Geometric Studio Emblem for PK Studio
 * Inspired by Linear / Runway / Apple Pro Apps:
 * Anodized Obsidian Squircle + Specular Glass Rim + Precision Geometric Prism Monogram
 */
export const PKStudioLogo: React.FC<PKStudioLogoProps> = ({
  size = 36,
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
      aria-label="PK Studio"
    >
      <defs>
        <linearGradient id="pkAtelierBg" x1="16" y1="8" x2="104" y2="114" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#27272A" />
          <stop offset="45%" stopColor="#121215" />
          <stop offset="100%" stopColor="#09090B" />
        </linearGradient>
        <linearGradient id="pkAtelierRim" x1="12" y1="8" x2="108" y2="112" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.34" />
          <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.08" />
          <stop offset="100%" stopColor="#F59E0B" stopOpacity="0.28" />
        </linearGradient>
        <linearGradient id="pkPearlBlade" x1="30" y1="28" x2="72" y2="92" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#D4D4D8" />
        </linearGradient>
        <linearGradient id="pkGoldPrism" x1="54" y1="32" x2="94" y2="88" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FDE68A" />
          <stop offset="55%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#D97706" />
        </linearGradient>
      </defs>

      {/* Precision Anodized Squircle */}
      <rect x="6" y="6" width="108" height="108" rx="28" fill="url(#pkAtelierBg)" />
      <rect x="7" y="7" width="106" height="106" rx="27" stroke="url(#pkAtelierRim)" strokeWidth="2" />

      {/* Subtle Top Specular Glass Sheen */}
      <path
        d="M34 8H86C99.2548 8 110 18.7452 110 32V36C92 26 28 26 10 36V32C10 18.7452 20.7452 8 34 8Z"
        fill="#FFFFFF"
        fillOpacity="0.04"
      />

      {/* Left Architectural Pillar (Abstract 'P' Stem + Frame Edge) */}
      <rect x="33" y="31" width="13" height="58" rx="6.5" fill="url(#pkPearlBlade)" />

      {/* Upper Loop / Lens Arc + Play Prism Wing (Abstract 'P' & 'K' Fusion) */}
      <path
        d="M53 33.5C53 31.567 55.145 30.408 56.779 31.442L87.845 51.105C90.718 52.923 90.718 57.077 87.845 58.895L56.779 78.558C55.145 79.592 53 78.433 53 76.5V33.5Z"
        fill="url(#pkGoldPrism)"
      />

      {/* Lower Kinetic K-Kick Accent */}
      <path
        d="M62 69L83.5 85.2C85.6 86.8 84.45 90 81.8 90H66.5C64.8 90 63.2 89.2 62.2 87.8L54.5 77.2L62 69Z"
        fill="url(#pkPearlBlade)"
        fillOpacity="0.92"
      />
    </svg>
  );
};
