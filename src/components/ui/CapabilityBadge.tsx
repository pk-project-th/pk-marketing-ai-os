"use client";

import React from "react";

/**
 * Bespoke Precision Vector Icon 1: In-Web Studio Engine
 * Clean Studio Monitor Frame + Embedded Play/Spark Core (Zero Windows Emoji Clipart)
 */
export const InWebVectorIcon: React.FC<{ className?: string }> = ({
  className = "w-3.5 h-3.5"
}) => (
  <svg
    viewBox="0 0 16 16"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={`shrink-0 ${className}`}
    aria-hidden="true"
  >
    <rect
      x="1.5"
      y="2.25"
      width="13"
      height="9"
      rx="2.25"
      stroke="currentColor"
      strokeWidth="1.45"
    />
    <path
      d="M6.75 5.15L9.85 6.75L6.75 8.35V5.15Z"
      fill="currentColor"
    />
    <path
      d="M5.25 13.75H10.75"
      stroke="currentColor"
      strokeWidth="1.45"
      strokeLinecap="round"
    />
    <path
      d="M8 11.25V13.75"
      stroke="currentColor"
      strokeWidth="1.45"
      strokeLinecap="round"
    />
  </svg>
);

/**
 * Bespoke Precision Vector Icon 2: Google Flow Cinema Wave & Film Prism
 * Flowing S-Wave + Cinema Frame Prism representing external Google Flow Veo Tools
 */
export const FlowToolVectorIcon: React.FC<{ className?: string }> = ({
  className = "w-3.5 h-3.5"
}) => (
  <svg
    viewBox="0 0 16 16"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={`shrink-0 ${className}`}
    aria-hidden="true"
  >
    <rect
      x="1.5"
      y="2"
      width="13"
      height="12"
      rx="3"
      stroke="currentColor"
      strokeWidth="1.4"
    />
    <path
      d="M4 9.75C5.4 9.75 5.9 6.25 7.6 6.25C9.3 6.25 9.6 9.5 11.5 9.5"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
    />
    <circle cx="11.6" cy="5.2" r="1.2" fill="currentColor" />
  </svg>
);

interface CapabilityBadgeProps {
  /**
   * - "web": Runs 100% inside PK Studio web app
   * - "flow": One of the user's 3 dedicated Google Flow Tools (MV, Commercial, PKFLOW Pro Film) + In-Web prep
   */
  variant: "web" | "flow";
  /**
   * - "compact": Used inside Sidebar navigation items
   * - "detail": Used inside Studio headers & Overview cards
   */
  size?: "compact" | "detail";
  isActiveNav?: boolean;
  customLabel?: string;
  tooltip?: string;
}

export const CapabilityBadge: React.FC<CapabilityBadgeProps> = ({
  variant,
  size = "compact",
  isActiveNav = false,
  customLabel,
  tooltip
}) => {
  if (variant === "web") {
    const label = customLabel || (size === "compact" ? "ในเว็บ" : "ทำจบในเว็บ 100%");
    return (
      <span
        title={
          tooltip ||
          "ทำงานและสร้างไฟล์จบในเว็บแอปนี้ได้ทันที (ไม่ต้องออกไปรันใน Google Flow)"
        }
        className={`inline-flex items-center gap-1 rounded-md font-medium select-none shrink-0 transition-colors ${
          size === "compact" ? "px-1.5 py-0.5 text-[10px]" : "px-2.5 py-1 text-[11px]"
        } ${
          isActiveNav
            ? "bg-emerald-400/20 text-emerald-200 ring-1 ring-inset ring-emerald-400/35"
            : "bg-emerald-500/[0.10] text-emerald-700 dark:bg-emerald-400/[0.12] dark:text-emerald-300 ring-1 ring-inset ring-emerald-600/20 dark:ring-emerald-400/25"
        }`}
      >
        <InWebVectorIcon className={size === "compact" ? "w-3 h-3" : "w-3.5 h-3.5"} />
        <span className="leading-none tracking-tight">{label}</span>
      </span>
    );
  }

  const flowLabel =
    customLabel || (size === "compact" ? "Flow" : "ในเว็บ + เชื่อม Flow Tool");
  return (
    <span
      title={
        tooltip ||
        "คิดบท/พากย์เสียง/ตัด MP4 ในเว็บได้ และมี Google Flow Tool เฉพาะสำหรับเจนวิดีโอเคลื่อนไหว (Veo)"
      }
      className={`inline-flex items-center gap-1 rounded-md font-semibold select-none shrink-0 transition-colors ${
        size === "compact" ? "px-1.5 py-0.5 text-[10px]" : "px-2.5 py-1 text-[11px]"
      } ${
        isActiveNav
          ? "bg-amber-400/25 text-amber-200 ring-1 ring-inset ring-amber-300/45"
          : "bg-amber-500/[0.12] text-amber-800 dark:bg-amber-400/[0.14] dark:text-amber-300 ring-1 ring-inset ring-amber-600/25 dark:ring-amber-400/30"
      }`}
    >
      <FlowToolVectorIcon className={size === "compact" ? "w-3 h-3" : "w-3.5 h-3.5"} />
      <span className="leading-none tracking-tight">{flowLabel}</span>
    </span>
  );
};
