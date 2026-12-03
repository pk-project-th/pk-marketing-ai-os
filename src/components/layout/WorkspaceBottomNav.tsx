"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Sparkles,
  Subtitles,
  Download,
  Film,
  ShoppingBag
} from "lucide-react";

export const WorkspaceBottomNav: React.FC = () => {
  const pathname = usePathname();

  const NAV_ITEMS = [
    { label: "หน้ารวม", href: "/", icon: Sparkles, highlight: true },
    { label: "คิดบท AI", href: "/brain", icon: Sparkles },
    { label: "ปักตะกร้า", href: "/affiliate", matchPrefixes: ["/affiliate", "/commercial"], icon: ShoppingBag },
    { label: "หนังสั้น/MV", href: "/short-film", matchPrefixes: ["/short-film", "/mv-studio"], icon: Film },
    { label: "Tools เสริม", href: "/subtitles", matchPrefixes: ["/subtitles", "/downloader", "/publisher"], icon: Subtitles }
  ];

  return (
    <nav
      aria-label="เมนูหลักบนมือถือ"
      className="fixed bottom-0 left-0 right-0 z-40 bg-white/74 dark:bg-[#0D0F14]/92 backdrop-blur-2xl backdrop-saturate-180 border-t border-white/95 dark:border-zinc-800 lg:hidden px-2 pt-1.5 pb-[max(env(safe-area-inset-bottom),0.5rem)] shadow-[0_-8px_28px_-8px_rgba(15,23,42,0.08),inset_0_1px_0_rgba(255,255,255,0.95)] dark:shadow-none"
    >
      <div className="grid grid-cols-5 items-center gap-1 max-w-md mx-auto">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = item.matchPrefixes
            ? item.matchPrefixes.some((p) => pathname.startsWith(p))
            : pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center justify-center min-h-[52px] rounded-xl transition-all select-none active:scale-95 ${
                isActive
                  ? "text-slate-950 dark:text-white font-extrabold"
                  : "text-slate-500 dark:text-zinc-400"
              }`}
            >
              {item.highlight ? (
                <div
                  className={`w-10 h-7 rounded-xl mb-1 flex items-center justify-center ${
                    isActive
                      ? "bg-amber-400 text-slate-950 shadow-xs"
                      : "bg-amber-100/80 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300 border border-amber-300/80 dark:border-amber-800"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                </div>
              ) : (
                <div className="w-7 h-7 flex items-center justify-center mb-0.5">
                  <Icon className={`w-5 h-5 ${isActive ? "text-amber-600 dark:text-amber-400" : "text-slate-400"}`} />
                </div>
              )}
              <span className="text-[10px] leading-none font-semibold tracking-tight whitespace-nowrap">
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
};
