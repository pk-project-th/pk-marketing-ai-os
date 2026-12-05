"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Sparkles,
  Subtitles,
  Film,
  ShoppingBag
} from "lucide-react";

export const WorkspaceBottomNav: React.FC = () => {
  const pathname = usePathname();

  const NAV_ITEMS = [
    { label: "หน้ารวม", href: "/", icon: LayoutDashboard },
    { label: "คิดบท AI", href: "/brain", icon: Sparkles },
    { label: "ปักตะกร้า", href: "/affiliate", matchPrefixes: ["/affiliate", "/commercial"], icon: ShoppingBag },
    { label: "หนังสั้น/MV", href: "/short-film", matchPrefixes: ["/short-film", "/mv-studio"], icon: Film },
    { label: "เครื่องมือ", href: "/subtitles", matchPrefixes: ["/subtitles", "/downloader", "/publisher"], icon: Subtitles }
  ];

  return (
    <nav
      aria-label="เมนูหลักบนสมาร์ตโฟน"
      className="fixed bottom-0 left-0 right-0 z-40 bg-white/82 dark:bg-[#0D0D10]/92 backdrop-blur-2xl backdrop-saturate-150 border-t border-zinc-950/[0.065] dark:border-white/[0.08] md:hidden px-2 pt-1.5 pb-[max(env(safe-area-inset-bottom),0.5rem)]"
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
              className={`flex flex-col items-center justify-center min-h-[48px] rounded-lg transition-all select-none active:scale-95 ${
                isActive
                  ? "text-zinc-950 dark:text-white font-semibold"
                  : "text-zinc-400 dark:text-zinc-500"
              }`}
            >
              <div
                className={`w-8 h-6 rounded-md flex items-center justify-center mb-0.5 transition-colors ${
                  isActive
                    ? "bg-zinc-900 text-white dark:bg-white/[0.12] dark:text-amber-400"
                    : ""
                }`}
              >
                <Icon className="w-4 h-4" />
              </div>
              <span className="text-[10px] leading-none tracking-tight whitespace-nowrap">
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
};
