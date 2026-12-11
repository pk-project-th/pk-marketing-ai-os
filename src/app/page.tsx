"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Sparkles,
  ShoppingBag,
  Film,
  Music,
  Scissors,
  Download,
  Video,
  ArrowRight,
  Wand2,
  HardDrive,
  Eye,
  Heart,
  Play,
  Zap,
  Send,
  Wrench,
  FolderOpen,
  CheckCircle2,
  Layers
} from "lucide-react";
import { useHub, VaultProjectItem } from "@/context/HubContext";
import { PKStudioLogo } from "@/components/ui/PKStudioLogo";
import { CapabilityBadge } from "@/components/ui/CapabilityBadge";
import {
  loadStudioState,
  listEmbeddedFiles
} from "@/lib/storage/persistent-media";

interface StudioCardConfig {
  id: string;
  studioKey: string;
  brandName: string;
  thaiTitle: string;
  href: string;
  workflowHint: string;
  description: string;
  highlights: string[];
  icon: React.ComponentType<{ className?: string }>;
  accentBg: string;
  accentText: string;
  borderHover: string;
  btnBg: string;
}

// 4 Main Creative Studios
const MAIN_CREATIVE_STUDIOS: StudioCardConfig[] = [
  {
    id: "affiliate",
    studioKey: "affiliate",
    brandName: "ShopClip Studio",
    thaiTitle: "1. สตูดิโอคลิปสั้นขายของ & ปักตะกร้า",
    href: "/affiliate",
    workflowHint: "คิดบทขายของ ➔ ตัดคลิปในเว็บ หรือก๊อปลง Flow ➔ โพสต์ปักตะกร้า",
    description: "วางสตอรี่บอร์ดขายของ 9:16 และเซ็ตภาพสินค้า 4:5 (รองรับ 4–50 ช็อต) ล็อกคำลงท้าย ครับ/ค่ะ ฝังรูปสินค้า+นางแบบ พร้อมตัดคลิปในเว็บทันที",
    highlights: ["Dual-Mode 9:16 & ภาพ 4:5", "รองรับสูงสุด 50 ช็อต", "ตัดคลิปในเว็บ + โพสต์อัตโนมัติ"],
    icon: ShoppingBag,
    accentBg: "bg-orange-500/10",
    accentText: "text-orange-600 dark:text-orange-400",
    borderHover: "hover:border-orange-500",
    btnBg: "bg-orange-600 hover:bg-orange-700"
  },
  {
    id: "short-film",
    studioKey: "short-film",
    brandName: "CineSeries Studio",
    thaiTitle: "2. สตูดิโอสร้างหนังสั้น & ซีรีส์หลายตอน",
    href: "/short-film",
    workflowHint: "ล็อกนักแสดง/สถานที่ ➔ สร้างบท 1-10 EP ➔ พากย์เสียง/ตัดคลิปในเว็บ",
    description: "กำกับหนังสั้นและละครสั้น 1–10 ตอนจบ ล็อกหน้าตานักแสดง/สถานที่ (DNA ไทยแท้ vs ตะวันตก) ล็อกเสียงพากย์ประจำตัวละคร และเรนเดอร์คลิป",
    highlights: ["สร้างซีรีส์ 1–10 ตอนต่อเนื่อง", "ล็อกนักแสดง + เสียงประจำตัว", "จอมอนิเตอร์ตัดคลิปในเว็บ"],
    icon: Film,
    accentBg: "bg-amber-500/10",
    accentText: "text-amber-600 dark:text-amber-400",
    borderHover: "hover:border-amber-500",
    btnBg: "bg-amber-500 hover:bg-amber-600 text-slate-950"
  },
  {
    id: "mv-studio",
    studioKey: "mv-studio",
    brandName: "BeatVerse Studio",
    thaiTitle: "3. สตูดิโอสร้าง MV เพลง & คาราโอเกะ",
    href: "/mv-studio",
    workflowHint: "แนบไฟล์เพลง + เนื้อร้อง ➔ ครอปตัวละคร 4 มุม ➔ เรนเดอร์ MV",
    description: "อัปโหลดเพลง MP3/WAV + เนื้อเพลง + ครอป Character Sheet 4 มุมอัจฉริยะ สลับฉากร้อง Lip-Sync กับฉากเนื้อเรื่อง ออโต้ความยาว 2s/5s/8s",
    highlights: ["ครอป Character Sheet 4 มุม", "สลับฉากร้อง / ฉากเนื้อเรื่อง", "เลือกซับคาราโอเกะ หรือ No-Sub"],
    icon: Music,
    accentBg: "bg-pink-500/10",
    accentText: "text-pink-600 dark:text-pink-400",
    borderHover: "hover:border-pink-500",
    btnBg: "bg-pink-600 hover:bg-pink-700"
  },
  {
    id: "commercial",
    studioKey: "commercial",
    brandName: "AdMaster Studio",
    thaiTitle: "4. สตูดิโอโฆษณาแบรนด์พรีเมียม",
    href: "/commercial",
    workflowHint: "แนบ 3 รูปอ้างอิง ➔ ล็อกหัวข้อ 100% ➔ พากย์เสียง & รวมคลิป MP4",
    description: "สร้างโฆษณาแบรนด์พร้อมระบบล็อกหัวข้อ 100% แนบรูปอ้างอิง 3 ช่อง (สินค้า/พรีเซนเตอร์/สถานที่) พากย์เสียงไทย ElevenLabs และรวมคลิป MP4 ในเว็บ",
    highlights: ["ล็อกหัวข้อสินค้า 100%", "แนบรูป 3 ช่อง + พากย์เสียงไทย", "รวมคลิป MP4 จบในหน้าเว็บ"],
    icon: Video,
    accentBg: "bg-emerald-500/10",
    accentText: "text-emerald-600 dark:text-emerald-400",
    borderHover: "hover:border-emerald-500",
    btnBg: "bg-emerald-600 hover:bg-emerald-700"
  }
];

// Bottom Category: Tools & Utilities (Placed at bottom as requested!)
const BOTTOM_TOOLS_APPS: StudioCardConfig[] = [
  {
    id: "subtitles",
    studioKey: "subtitles",
    brandName: "AutoCut & Sub Tool",
    thaiTitle: "เครื่องมือที่ 1: ตัดช่วงเงียบ & ทำซับไตเติลอัตโนมัติ",
    href: "/subtitles",
    workflowHint: "อัปโหลดคลิป ➔ ตัดช่วงเงียบ + ถอดซับไทย ➔ แก้ซับ ➔ เรนเดอร์ฝังซับลง MP4",
    description: "สตูดิโอ 3 คอลัมน์ ตัดเดดแอร์อัตโนมัติ ถอดซับไทย ElevenLabs Scribe / Whisper แก้ไขคำ/แบ่งครึ่ง/รวมบรรทัด เรนเดอร์ฝังซับลง MP4 และส่งเข้า CapCut",
    highlights: ["ตัดช่วงเงียบอัตโนมัติ", "ถอดซับไทย + คาราโอเกะเด้งคำ", "บันทึกไฟล์ MP4 / SRT / CapCut จริง"],
    icon: Scissors,
    accentBg: "bg-indigo-500/10",
    accentText: "text-indigo-600 dark:text-indigo-400",
    borderHover: "hover:border-indigo-500",
    btnBg: "bg-indigo-600 hover:bg-indigo-700"
  },
  {
    id: "downloader",
    studioKey: "downloader",
    brandName: "MediaFetch & Convert Tool",
    thaiTitle: "เครื่องมือที่ 2: โหลดคลิปโซเชียล & แปลงไฟล์มีเดีย",
    href: "/downloader",
    workflowHint: "วางลิงก์ TikTok/YouTube/FB ➔ โหลดเป็น MP4/MP3 ➔ ส่งไปตัดซับต่อได้ทันที",
    description: "โหลดคลิปจากลิงก์โซเชียล (รองรับหลายลิงก์พร้อมกัน + เช็คเพลย์ลิสต์ + ฝัง cookies.txt ถาวร) และเครื่องมือแปลงไฟล์/ตัดช่วงเวลาด้วย FFmpeg",
    highlights: ["โหลดหลายลิงก์ + เพลย์ลิสต์", "แปลงไฟล์ MP4/MP3 + ตัดเวลา", "ส่งไฟล์เข้าทำซับ/MV ในคลิกเดียว"],
    icon: Download,
    accentBg: "bg-teal-500/10",
    accentText: "text-teal-600 dark:text-teal-400",
    borderHover: "hover:border-teal-500",
    btnBg: "bg-teal-600 hover:bg-teal-700"
  },
  {
    id: "publisher",
    studioKey: "publisher",
    brandName: "Social AutoPilot (MCP)",
    thaiTitle: "เครื่องมือที่ 3: ระบบโพสต์โซเชียลอัตโนมัติ & ตารางคอนเทนต์",
    href: "/publisher",
    workflowHint: "เลือกคลิปที่ตัดเสร็จ ➔ ตั้งเวลาหรือเชื่อม MCP Webhook ➔ โพสต์ทุกช่องทาง",
    description: "ศูนย์รวมการโพสต์คลิปขึ้น TikTok, Facebook Reels, Instagram, YouTube Shorts และเชื่อมต่อ MCP / n8n / Make.com Webhook อัตโนมัติ",
    highlights: ["โพสต์หลายโซเชียลพร้อมกัน", "รองรับ MCP / n8n Webhook", "ปฏิทินตั้งเวลาโพสต์ล่วงหน้า"],
    icon: Send,
    accentBg: "bg-rose-500/10",
    accentText: "text-rose-600 dark:text-rose-400",
    borderHover: "hover:border-rose-500",
    btnBg: "bg-rose-600 hover:bg-rose-700"
  }
];

export default function PKStudioOverviewDashboardPage() {
  const { vaultProjects } = useHub();

  const [activeAppBadges, setActiveAppBadges] = useState<Record<string, string>>({});
  const [socialPostedCount, setSocialPostedCount] = useState<number>(0);
  const [socialPosts, setSocialPosts] = useState<Array<{ id: string; title: string; platforms: string[]; createdAt?: string }>>([]);
  const [selectedClipDetail, setSelectedClipDetail] = useState<VaultProjectItem | null>(null);
  const [platformViews, setPlatformViews] = useState<Record<string, { views: string; delta: string }>>({
    facebook: { views: "0", delta: "+0" },
    tiktok: { views: "0", delta: "+0" },
    youtube: { views: "0", delta: "+0" }
  });
  const [editingViewsPlat, setEditingViewsPlat] = useState<string | null>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("pk_studio_platform_views_v1");
      if (saved) setPlatformViews(JSON.parse(saved));
    } catch {}
  }, []);

  const savePlatformViews = (next: Record<string, { views: string; delta: string }>) => {
    setPlatformViews(next);
    try {
      localStorage.setItem("pk_studio_platform_views_v1", JSON.stringify(next));
    } catch {}
  };

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const badgeMap: Record<string, string> = {};
        const allFiles = await listEmbeddedFiles();
        for (const f of allFiles) {
          badgeMap[f.studio] = `ฝังไฟล์: ${f.name}`;
        }
        const allApps = [...MAIN_CREATIVE_STUDIOS, ...BOTTOM_TOOLS_APPS];
        for (const app of allApps) {
          if (!badgeMap[app.studioKey]) {
            const st = await loadStudioState<any>(app.studioKey);
            if (st) {
              if (app.studioKey === "subtitles" && st.segments?.length > 0) {
                badgeMap[app.studioKey] = `มีซับค้างไว้ ${st.segments.length} บรรทัด`;
              } else if (app.studioKey === "short-film" && st.episodes?.length > 0) {
                badgeMap[app.studioKey] = `มีหนังสั้น ${st.episodes.length} EP`;
              } else if (app.studioKey === "mv-studio" && st.scenes?.length > 0) {
                badgeMap[app.studioKey] = `มีโปรเจกต์ MV ${st.scenes.length} ฉาก`;
              } else if (app.studioKey === "affiliate" && st.payload?.scenes?.length > 0) {
                badgeMap[app.studioKey] = `มีสตอรี่บอร์ด ${st.payload.scenes.length} ช็อต`;
              } else if (app.studioKey === "downloader" && st.urlsInput) {
                badgeMap[app.studioKey] = `มีรายการลิงก์ค้างไว้`;
              }
            }
          }
        }
        if (mounted) setActiveAppBadges(badgeMap);

        const res = await fetch("/api/social/autopost");
        const data = await res.json();
        if (mounted && res.ok) {
          if (typeof data.totalPosted === "number") setSocialPostedCount(data.totalPosted);
          if (Array.isArray(data.posts)) setSocialPosts(data.posts);
        }
      } catch {}
    })();
    return () => {
      mounted = false;
    };
  }, []);

  // Count how many clips belong to each studio
  const getStudioClips = (studioKey: string): VaultProjectItem[] => {
    return vaultProjects.filter((p) => {
      const d = (p.department || "").toLowerCase();
      if (studioKey === "affiliate") return d.includes("affiliate") || d.includes("shop");
      if (studioKey === "short-film") return d.includes("film") || d.includes("short");
      if (studioKey === "mv-studio") return d.includes("mv") || d.includes("song");
      if (studioKey === "commercial") return d.includes("commercial") || d.includes("ad");
      if (studioKey === "subtitles") return d.includes("sub") || d.includes("viral");
      return d === studioKey;
    });
  };

  const activeEmbeddedCount = Object.keys(activeAppBadges).length;

  return (
    <div className="space-y-8 pb-14">
      {/* =====================================================================
          HERO BANNER & ARCHITECTURAL METRIC CARDS
      ===================================================================== */}
      <section className="pk-glass-card rounded-2xl bg-white dark:bg-[#121215] text-zinc-900 dark:text-white border border-zinc-950/[0.065] dark:border-white/[0.08] p-6 sm:p-7 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="flex items-start sm:items-center gap-4">
            <PKStudioLogo size={48} className="hidden sm:block" />
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-zinc-950/[0.05] dark:bg-white/[0.08] text-zinc-700 dark:text-zinc-300 text-[11px] font-mono font-semibold uppercase tracking-wider">
                  <span>PK Studio · Pro Production Hub</span>
                </span>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 text-[11px] font-medium">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  <span>Auto-Save · In-Web Render · MCP AutoPilot</span>
                </span>
              </div>
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-zinc-950 dark:text-white">
                ศูนย์กลางบริหารคอนเทนต์และสตูดิโอผลิตสื่อครบวงจร
              </h1>
              <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 max-w-2xl leading-relaxed">
                ติดตามจำนวนคลิป เนื้อหาแต่ละโปรเจกต์ สถานะการตัดต่อ และเข้าใช้งาน 4 สตูดิโอสร้างคลิปหลัก หรือเครื่องมือเสริมด้านล่างได้ในคลิกเดียว
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 self-start shrink-0">
            <Link
              href="/brain"
              className="h-10 px-5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white dark:bg-white dark:hover:bg-zinc-200 dark:text-zinc-950 text-xs sm:text-sm font-semibold inline-flex items-center gap-2 shadow-[0_1px_2px_rgba(0,0,0,0.16),inset_0_1px_0_rgba(255,255,255,0.15)] transition-all active:scale-[0.98]"
            >
              <Sparkles className="w-4 h-4 text-amber-400 dark:text-amber-600" />
              <span>เปิด PK Brain คิดคอนเทนต์</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        {/* 4 Architectural Frosted Glass Metric Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
          {[
            {
              label: "สคริปต์ & คลิปในคลัง",
              value: vaultProjects.length,
              unit: "คลิป",
              sub: "บันทึกเนื้อหาครบทุกสตูดิโอ",
              icon: Eye
            },
            {
              label: "กำลังทำงาน / ฝังไฟล์",
              value: activeEmbeddedCount,
              unit: "สตูดิโอ",
              sub: "สลับหน้าหรือรีเฟรชงานไม่หาย",
              icon: HardDrive
            },
            {
              label: "โพสต์โซเชียลแล้ว (MCP)",
              value: socialPostedCount,
              unit: "คลิป",
              sub: "TikTok · FB · IG · YouTube",
              icon: Send
            },
            {
              label: "โครงสร้าง Hook 3 วินาที",
              value: "100%",
              unit: "",
              sub: "ล็อกสูตรเปิดคลิปหยุดนิ้วทุกบท",
              icon: Zap
            }
          ].map((stat, idx) => {
            const StatIcon = stat.icon;
            return (
              <div
                key={idx}
                className="rounded-xl p-4 bg-zinc-50/80 dark:bg-white/[0.03] border border-zinc-950/[0.065] dark:border-white/[0.08] flex flex-col justify-between gap-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                    {stat.label}
                  </span>
                  <StatIcon className="w-4 h-4 text-zinc-400 dark:text-zinc-500" />
                </div>
                <div>
                  <div className="text-2xl font-bold tracking-tight text-zinc-950 dark:text-white">
                    {stat.value}{" "}
                    {stat.unit && (
                      <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                        {stat.unit}
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] text-zinc-400 dark:text-zinc-500 mt-0.5">
                    {stat.sub}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        {/* Executive Platform Tracker: Facebook · TikTok · YouTube (Clips + Views + Growth) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-1">
          {[
            { id: "facebook", label: "Facebook Reels / Page", color: "text-blue-600 dark:text-blue-400" },
            { id: "tiktok", label: "TikTok Shop / ช่องหลัก", color: "text-zinc-900 dark:text-white" },
            { id: "youtube", label: "YouTube Shorts", color: "text-red-600 dark:text-red-400" }
          ].map((plat) => {
            const platPosts = socialPosts.filter((p) =>
              Array.isArray(p.platforms) && p.platforms.some((x) => x.toLowerCase().includes(plat.id))
            );
            const latest = platPosts[0];
            const stat = platformViews[plat.id] || { views: "0", delta: "+0" };
            const isEditing = editingViewsPlat === plat.id;
            return (
              <div
                key={plat.id}
                className="p-3.5 rounded-xl bg-zinc-50/80 dark:bg-white/[0.03] border border-zinc-950/[0.06] dark:border-white/[0.08] flex flex-col justify-between gap-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className={`text-xs font-bold ${plat.color}`}>{plat.label}</span>
                  <span className="text-[11px] font-mono font-semibold px-2 py-0.5 rounded bg-white dark:bg-white/[0.06] border border-zinc-200/80 dark:border-white/[0.08]">
                    ลงแล้ว {platPosts.length} คลิป
                  </span>
                </div>

                {isEditing ? (
                  <div className="grid grid-cols-2 gap-1.5">
                    <input
                      type="text"
                      value={stat.views}
                      onChange={(e) =>
                        savePlatformViews({
                          ...platformViews,
                          [plat.id]: { ...stat, views: e.target.value }
                        })
                      }
                      placeholder="ยอดวิว เช่น 125K"
                      className="px-2 py-1 rounded text-xs"
                    />
                    <div className="flex gap-1">
                      <input
                        type="text"
                        value={stat.delta}
                        onChange={(e) =>
                          savePlatformViews({
                            ...platformViews,
                            [plat.id]: { ...stat, delta: e.target.value }
                          })
                        }
                        placeholder="+12%"
                        className="w-full px-2 py-1 rounded text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => setEditingViewsPlat(null)}
                        className="px-2 py-1 rounded bg-zinc-900 text-white dark:bg-white dark:text-zinc-950 text-[10px] font-semibold cursor-pointer"
                      >
                        ✓
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-baseline justify-between gap-2">
                    <div className="flex items-baseline gap-2">
                      <span className="text-lg font-bold tracking-tight text-zinc-950 dark:text-white">
                        {stat.views} <span className="text-[11px] font-normal text-zinc-500">วิว</span>
                      </span>
                      <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                        {stat.delta}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setEditingViewsPlat(plat.id)}
                      className="text-[10.5px] font-medium text-zinc-500 hover:text-zinc-900 dark:hover:text-white underline cursor-pointer"
                    >
                      อัปเดตยอดวิว
                    </button>
                  </div>
                )}

                <div className="text-[11px] text-zinc-500 dark:text-zinc-400 truncate">
                  {latest ? `ล่าสุด: ${latest.title}` : "ยังไม่มีรายการโพสต์ล่าสุด"}
                </div>
              </div>
            );
          })}
        </div>

        {/* Universal Capability Symbol Legend Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 rounded-xl bg-zinc-50/85 dark:bg-white/[0.03] border border-zinc-950/[0.06] dark:border-white/[0.07] text-xs">
          <span className="font-semibold text-zinc-700 dark:text-zinc-200">
            สัญลักษณ์กำกับแต่ละสตูดิโอ:
          </span>
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-2 text-zinc-600 dark:text-zinc-300">
              <CapabilityBadge variant="web" size="compact" />
              <span>สร้างจบในเว็บ 100% (บท · รูป AI · พากย์เสียง · ตัดซับ · รวม MP4)</span>
            </span>
            <span className="hidden sm:inline text-zinc-300 dark:text-zinc-700">|</span>
            <span className="inline-flex items-center gap-2 text-zinc-600 dark:text-zinc-300">
              <CapabilityBadge variant="flow" size="compact" />
              <span>มีเฉพาะ <strong>3 Tools ที่คุณสร้างใน Google Flow</strong> (MV, Commercial, Pro Film)</span>
            </span>
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 1: 4 สตูดิโอสร้างคลิปหลัก (MAIN CREATIVE STUDIOS)
      ===================================================================== */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <span className="text-[11px] font-mono font-semibold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
              01 · Creative Studios
            </span>
            <h2 className="text-lg sm:text-xl font-bold text-zinc-950 dark:text-white tracking-tight">
              4 สตูดิโอสร้างคลิปหลัก
            </h2>
          </div>
          <Link
            href="/command-center"
            className="h-9 px-3.5 rounded-lg bg-white hover:bg-zinc-50 dark:bg-white/[0.05] dark:hover:bg-white/[0.09] border border-zinc-950/[0.08] dark:border-white/[0.08] text-zinc-800 dark:text-zinc-200 text-xs font-medium inline-flex items-center gap-1.5 self-start transition-all"
          >
            <Layers className="w-3.5 h-3.5 text-zinc-500" />
            <span>เปิดศูนย์บัญชาการ</span>
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {MAIN_CREATIVE_STUDIOS.map((app) => {
            const Icon = app.icon;
            const liveBadge = activeAppBadges[app.studioKey];
            const clipsInStudio = getStudioClips(app.studioKey);
            const latestClip = clipsInStudio[0];

            return (
              <div
                key={app.id}
                className="pk-glass-card rounded-2xl bg-white dark:bg-[#121215] border border-zinc-950/[0.065] dark:border-white/[0.08] hover:border-zinc-950/20 dark:hover:border-white/20 p-5 sm:p-6 flex flex-col justify-between gap-4 transition-all"
              >
                <div className="space-y-3.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-zinc-950/[0.05] dark:bg-white/[0.06] text-zinc-800 dark:text-zinc-200 flex items-center justify-center shrink-0">
                        <Icon className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="text-[10.5px] font-mono font-semibold uppercase tracking-wider text-zinc-400">
                          {app.brandName}
                        </div>
                        <h3 className="text-sm sm:text-base font-bold text-zinc-950 dark:text-white">
                          {app.thaiTitle}
                        </h3>
                      </div>
                    </div>

                    <div className="flex flex-col items-end gap-1 shrink-0">
                      <span className="px-2.5 py-0.5 rounded-md bg-zinc-950/[0.045] dark:bg-white/[0.06] text-zinc-700 dark:text-zinc-300 font-medium text-[11px]">
                        {clipsInStudio.length} คลิป
                      </span>
                      {liveBadge && (
                        <span className="inline-flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-700 dark:text-emerald-400">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                          {liveBadge}
                        </span>
                      )}
                    </div>
                  </div>

                  <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
                    {app.description}
                  </p>

                  {/* Explicit Capability Symbol Chips per Studio (Strictly 3 Flow Tools vs In-Web) */}
                  <div className="flex flex-wrap items-center gap-1.5">
                    {app.id === "affiliate" ? (
                      <CapabilityBadge
                        variant="web"
                        size="detail"
                        customLabel="สร้างจบในเว็บ 100% · บท / รูป / เสียง / ตัด MP4 (ไม่มี Flow Tool แยก)"
                      />
                    ) : (
                      <>
                        <CapabilityBadge
                          variant="web"
                          size="detail"
                          customLabel="ในเว็บ: บท · เสียง · รวม MP4"
                        />
                        <CapabilityBadge
                          variant="flow"
                          size="detail"
                          customLabel="เชื่อม Flow Tool ที่คุณสร้างไว้"
                        />
                      </>
                    )}
                  </div>

                  {latestClip ? (
                    <div className="p-3 rounded-xl bg-zinc-50/80 dark:bg-white/[0.03] border border-zinc-950/[0.06] dark:border-white/[0.07] space-y-1">
                      <div className="flex items-center justify-between text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                        <span>คลิปล่าสุด ({latestClip.payload?.scenes?.length || 0} ช็อต)</span>
                        <button
                          type="button"
                          onClick={() => setSelectedClipDetail(latestClip)}
                          className="text-zinc-800 dark:text-zinc-200 underline cursor-pointer"
                        >
                          ดูเนื้อหา
                        </button>
                      </div>
                      <div className="text-xs font-semibold text-zinc-900 dark:text-white truncate">
                        {latestClip.title}
                      </div>
                    </div>
                  ) : (
                    <div className="px-3 py-2 rounded-lg bg-zinc-50/60 dark:bg-white/[0.02] border border-dashed border-zinc-200 dark:border-white/[0.07] text-[11px] text-zinc-400">
                      พร้อมเริ่มสร้างโปรเจกต์ใหม่ในสตูดิโอนี้
                    </div>
                  )}
                </div>

                <div className="pt-2 border-t border-zinc-950/[0.05] dark:border-white/[0.06]">
                <Link
                  href={app.href}
                  className="w-full h-10 px-4 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white dark:bg-white dark:hover:bg-zinc-200 dark:text-zinc-950 text-xs font-semibold inline-flex items-center justify-center gap-2 transition-all active:scale-[0.98]"
                >
                  <span>เข้าใช้งาน {app.brandName}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* =====================================================================
          SECTION 2: 📊 คลังคลิปเด่น & รายละเอียดเนื้อหาคลิปทั้งหมดของช่อง (Lative Screenshot 2 Style)
      ===================================================================== */}
      {/* =====================================================================
          SECTION 2: คลังคลิปทั้งหมด & รายละเอียดเนื้อหาคลิปของช่อง
      ===================================================================== */}
      <section className="pk-glass-card rounded-2xl bg-white dark:bg-[#121215] border border-zinc-950/[0.065] dark:border-white/[0.08] p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-zinc-950/[0.06] dark:border-white/[0.07] pb-4">
          <div>
            <span className="text-[11px] font-mono font-semibold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
              02 · Channel Clip Library
            </span>
            <h2 className="text-base sm:text-lg font-bold text-zinc-950 dark:text-white mt-0.5">
              รายการคลิปและสคริปต์ที่สร้างแล้ว ({vaultProjects.length} คลิป)
            </h2>
          </div>
          <Link
            href="/brain"
            className="h-9 px-3.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white dark:bg-white dark:text-zinc-950 text-xs font-semibold inline-flex items-center gap-1.5 self-start transition-all"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-400 dark:text-amber-600" />
            <span>คิดสคริปต์ใหม่ด้วย PK Brain</span>
          </Link>
        </div>

        {vaultProjects.length === 0 ? (
          <div className="p-8 rounded-xl bg-zinc-50/70 dark:bg-white/[0.02] border border-dashed border-zinc-200 dark:border-white/[0.08] text-center space-y-2">
            <FolderOpen className="w-7 h-7 text-zinc-400 mx-auto" />
            <div className="text-xs sm:text-sm font-semibold text-zinc-800 dark:text-zinc-200">
              พื้นที่คลังคลิปของคุณยังว่างอยู่
            </div>
            <p className="text-xs text-zinc-500 max-w-md mx-auto">
              เมื่อสร้างสคริปต์หรือเรนเดอร์คลิปในสตูดิโอใดก็ตาม ระบบจะรวบรวมจำนวนช็อตและสรุปเนื้อหาไว้ที่นี่โดยอัตโนมัติ
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {vaultProjects.slice(0, 9).map((clip, idx) => {
              const shotCount = clip.payload?.scenes?.length || 0;
              const contentSummary =
                clip.payload?.hook3Sec ||
                clip.payload?.fullScriptThai ||
                clip.payload?.concept ||
                "ไม่มีรายละเอียดเพิ่มเติม";
              return (
                <div
                  key={clip.id}
                  className="p-4 rounded-xl bg-zinc-50/75 dark:bg-white/[0.03] border border-zinc-950/[0.065] dark:border-white/[0.08] hover:border-zinc-950/20 dark:hover:border-white/20 flex flex-col justify-between gap-3.5 transition-all"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="px-2 py-0.5 rounded bg-zinc-950/[0.05] dark:bg-white/[0.08] text-zinc-700 dark:text-zinc-300 font-mono text-[10px] font-medium">
                        #{vaultProjects.length - idx} · {clip.departmentLabel}
                      </span>
                      <span className="text-[10px] font-mono text-zinc-400">
                        {shotCount} ช็อต · {clip.aspectRatio}
                      </span>
                    </div>
                    <h3 className="text-xs sm:text-sm font-semibold text-zinc-950 dark:text-white line-clamp-1">
                      {clip.title}
                    </h3>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400 line-clamp-2 leading-relaxed">
                      {contentSummary}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-zinc-950/[0.05] dark:border-white/[0.06]">
                    <button
                      type="button"
                      onClick={() => setSelectedClipDetail(clip)}
                      className="h-8 px-3 rounded-lg bg-zinc-900 text-white dark:bg-white dark:text-zinc-950 text-xs font-semibold cursor-pointer"
                    >
                      ดูเนื้อหารายช็อต
                    </button>
                    <Link
                      href="/publisher"
                      className="h-8 px-3 rounded-lg bg-white hover:bg-zinc-100 dark:bg-white/[0.06] dark:hover:bg-white/[0.10] border border-zinc-200 dark:border-white/[0.1] text-zinc-800 dark:text-zinc-200 text-xs font-medium inline-flex items-center gap-1"
                    >
                      <Send className="w-3 h-3" />
                      <span>โพสต์</span>
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {selectedClipDetail && (
          <div className="p-5 rounded-xl bg-zinc-50 dark:bg-white/[0.04] border border-zinc-200 dark:border-white/[0.1] space-y-4">
            <div className="flex items-start justify-between gap-3 border-b border-zinc-200/80 dark:border-white/[0.08] pb-3">
              <div>
                <span className="text-[10.5px] font-mono font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                  {selectedClipDetail.departmentLabel}
                </span>
                <h3 className="text-base font-bold text-zinc-950 dark:text-white mt-0.5">
                  {selectedClipDetail.title}
                </h3>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                  Hook 3 วิแรก: &ldquo;{selectedClipDetail.payload?.hook3Sec}&rdquo;
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedClipDetail(null)}
                className="px-2.5 py-1 rounded-lg bg-white dark:bg-white/[0.08] border border-zinc-200 dark:border-white/[0.1] text-xs font-medium cursor-pointer"
              >
                ปิด
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 max-h-64 overflow-y-auto pr-1 custom-scrollbar">
              {(selectedClipDetail.payload?.scenes || []).map((sc) => (
                <div
                  key={sc.sceneNumber}
                  className="p-3 rounded-lg bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-white/[0.08] space-y-1"
                >
                  <div className="flex items-center justify-between text-[11px] font-semibold text-zinc-700 dark:text-zinc-300">
                    <span>ช็อตที่ {sc.sceneNumber}: {sc.title}</span>
                    <span className="font-mono text-zinc-400">{sc.durationSec}s</span>
                  </div>
                  <p className="text-xs text-zinc-600 dark:text-zinc-300">
                    &ldquo;{sc.voiceoverThai}&rdquo;
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* =====================================================================
          SECTION 3: หมวดหมู่เครื่องมือเสริม (TOOLS & UTILITIES)
      ===================================================================== */}
      <section className="space-y-4">
        <div>
          <span className="text-[11px] font-mono font-semibold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
            03 · Tools & Automation
          </span>
          <h2 className="text-lg sm:text-xl font-bold text-zinc-950 dark:text-white tracking-tight">
            หมวดเครื่องมือเสริม: ตัดเงียบ/ซับไทย · โหลดคลิป · โพสต์โซเชียลอัตโนมัติ
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {BOTTOM_TOOLS_APPS.map((tool) => {
            const Icon = tool.icon;
            const liveBadge = activeAppBadges[tool.studioKey];
            return (
              <div
                key={tool.id}
                className="pk-glass-card rounded-2xl bg-white dark:bg-[#121215] border border-zinc-950/[0.065] dark:border-white/[0.08] hover:border-zinc-950/20 dark:hover:border-white/20 p-5 flex flex-col justify-between gap-4 transition-all"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="w-10 h-10 rounded-xl bg-zinc-950/[0.05] dark:bg-white/[0.06] text-zinc-800 dark:text-zinc-200 flex items-center justify-center shrink-0">
                      <Icon className="w-5 h-5" />
                    </div>
                    {liveBadge ? (
                      <span className="inline-flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-700 dark:text-emerald-400">
                        <CheckCircle2 className="w-3 h-3" />
                        {liveBadge}
                      </span>
                    ) : (
                      <CapabilityBadge variant="web" size="detail" customLabel="ทำจบในเว็บ 100%" />
                    )}
                  </div>

                  <div>
                    <div className="text-[10.5px] font-mono font-semibold uppercase tracking-wider text-zinc-400">
                      {tool.brandName}
                    </div>
                    <h3 className="text-sm font-bold text-zinc-950 dark:text-white mt-0.5">
                      {tool.thaiTitle}
                    </h3>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1.5 leading-relaxed">
                      {tool.description}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {tool.highlights.map((hl) => (
                      <span
                        key={hl}
                        className="text-[10px] font-medium px-2 py-0.5 rounded bg-zinc-50 dark:bg-white/[0.04] text-zinc-600 dark:text-zinc-400 border border-zinc-950/[0.06] dark:border-white/[0.07]"
                      >
                        {hl}
                      </span>
                    ))}
                  </div>
                </div>

                <Link
                  href={tool.href}
                  className="h-9 px-4 rounded-xl bg-white hover:bg-zinc-900 hover:text-white dark:bg-white/[0.06] dark:hover:bg-white dark:hover:text-zinc-950 border border-zinc-200/90 dark:border-white/[0.1] text-zinc-900 dark:text-zinc-100 text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-all active:scale-[0.98]"
                >
                  <span>เปิดใช้งาน {tool.brandName}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
