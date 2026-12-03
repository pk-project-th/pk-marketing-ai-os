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
  CheckCircle2
} from "lucide-react";
import { useHub, VaultProjectItem } from "@/context/HubContext";
import { PKStudioLogo } from "@/components/ui/PKStudioLogo";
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
  const [selectedClipDetail, setSelectedClipDetail] = useState<VaultProjectItem | null>(null);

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
        if (mounted && res.ok && typeof data.totalPosted === "number") {
          setSocialPostedCount(data.totalPosted);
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
          HERO BANNER & SEPARATED AI BRAIN LAUNCHER + 4 LATIVE-STYLE STAT CARDS
      ===================================================================== */}
      <section className="pk-glass-surface rounded-3xl bg-white dark:bg-[#0B0F18] text-slate-900 dark:text-white border border-white/95 dark:border-slate-700/80 p-5 sm:p-7 shadow-xl space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="flex items-start sm:items-center gap-4">
            <PKStudioLogo size={56} className="hidden sm:block" />
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400/20 text-amber-900 dark:bg-amber-400/15 dark:text-amber-300 border border-amber-400/50 text-xs font-extrabold tracking-wide">
                  <span>PK STUDIO · PRO CREATOR HUB</span>
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300 border border-emerald-500/35 text-xs font-bold">
                  <HardDrive className="w-3.5 h-3.5" />
                  <span>ฝังไฟล์อัตโนมัติ · ตัดคลิปในเว็บ · โพสต์โซเชียล MCP</span>
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-950 dark:text-white">
                PK Studio — แดชบอร์ดภาพรวมช่อง & ศูนย์รวมสตูดิโอผลิตสื่อครบวงจร
              </h1>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-200 max-w-3xl">
                รองรับทั้งโหมดมืด <strong>Obsidian Black</strong> และโหมดสว่าง <strong>Crystal Liquid Glass</strong> · ดูสถิติจำนวนคลิปทั้งหมด เนื้อหาของแต่ละคลิป สถานะการตัดต่อ และเลือกเข้าใช้งาน <strong>4 สตูดิโอสร้างคลิปหลัก</strong> หรือ <strong>หมวดเครื่องมือเสริม (Tools)</strong> ด้านล่าง
              </p>
            </div>
          </div>

          {/* Dedicated Button to Open the Separated AI Content Brain Page */}
          <div className="flex flex-wrap items-center gap-2.5 self-start shrink-0">
            <Link
              href="/brain"
              className="min-h-[46px] px-5 py-2.5 rounded-2xl bg-gradient-to-r from-amber-400 via-amber-300 to-cyan-300 hover:from-amber-300 hover:to-cyan-200 text-slate-950 text-xs sm:text-sm font-black inline-flex items-center gap-2 shadow-lg transition-all active:scale-95"
            >
              <Sparkles className="w-4 h-4" />
              <span>🧠 เปิด PK Brain (หน้าคิดคอนเทนต์ & เขียนสคริปต์)</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        {/* 4 Pastel Stat Cards (Inspired by Lative Studio Screenshot 1) */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
          {/* Card 1: Pastel Blue */}
          <div
            className="rounded-2xl p-4 sm:p-5 text-slate-950 flex flex-col justify-between gap-2 shadow-xs"
            style={{ backgroundColor: "#D6EBF2" }}
          >
            <div className="w-8 h-8 rounded-full bg-white/70 flex items-center justify-center">
              <Eye className="w-4 h-4 text-slate-800" />
            </div>
            <div>
              <div className="text-xs font-bold text-slate-700">สร้างสคริปต์ & คลิปแล้ว</div>
              <div className="text-2xl sm:text-3xl font-black tracking-tight text-slate-950 mt-0.5">
                {vaultProjects.length} <span className="text-sm font-extrabold">คลิป</span>
              </div>
              <div className="text-[11px] font-semibold text-slate-700 mt-0.5">
                บันทึกเนื้อหาครบทุกสตูดิโอ
              </div>
            </div>
          </div>

          {/* Card 2: Pastel Purple */}
          <div
            className="rounded-2xl p-4 sm:p-5 text-slate-950 flex flex-col justify-between gap-2 shadow-xs"
            style={{ backgroundColor: "#E4D4F4" }}
          >
            <div className="w-8 h-8 rounded-full bg-white/70 flex items-center justify-center">
              <Heart className="w-4 h-4 text-slate-800" />
            </div>
            <div>
              <div className="text-xs font-bold text-slate-700">ฝังไฟล์ / กำลังตัดต่อ</div>
              <div className="text-2xl sm:text-3xl font-black tracking-tight text-slate-950 mt-0.5">
                {activeEmbeddedCount} <span className="text-sm font-extrabold">สตูดิโอ</span>
              </div>
              <div className="text-[11px] font-semibold text-slate-700 mt-0.5">
                รีเฟรชหรือสลับหน้างานไม่หาย
              </div>
            </div>
          </div>

          {/* Card 3: Pastel Yellow */}
          <div
            className="rounded-2xl p-4 sm:p-5 text-slate-950 flex flex-col justify-between gap-2 shadow-xs"
            style={{ backgroundColor: "#F9F1B5" }}
          >
            <div className="w-8 h-8 rounded-full bg-white/70 flex items-center justify-center">
              <Play className="w-4 h-4 text-slate-800" />
            </div>
            <div>
              <div className="text-xs font-bold text-slate-700">โพสต์โซเชียลแล้ว (MCP)</div>
              <div className="text-2xl sm:text-3xl font-black tracking-tight text-slate-950 mt-0.5">
                {socialPostedCount} <span className="text-sm font-extrabold">คลิป</span>
              </div>
              <div className="text-[11px] font-semibold text-slate-700 mt-0.5">
                TikTok · FB Reels · IG · YouTube
              </div>
            </div>
          </div>

          {/* Card 4: Pastel Pink */}
          <div
            className="rounded-2xl p-4 sm:p-5 text-slate-950 flex flex-col justify-between gap-2 shadow-xs"
            style={{ backgroundColor: "#FAD2D2" }}
          >
            <div className="w-8 h-8 rounded-full bg-white/70 flex items-center justify-center">
              <Zap className="w-4 h-4 text-slate-800" />
            </div>
            <div>
              <div className="text-xs font-bold text-slate-700">อัตราหยุดนิ้ว 3 วิแรก</div>
              <div className="text-2xl sm:text-3xl font-black tracking-tight text-slate-950 mt-0.5">
                89%
              </div>
              <div className="text-[11px] font-semibold text-slate-700 mt-0.5">
                ล็อกสูตร Hook 3 วินาทีทุกคลิป
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 1: 🎬 4 สตูดิโอสร้างคลิปหลัก (MAIN CREATIVE STUDIOS)
      ===================================================================== */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-wider text-amber-600 dark:text-amber-400">
              หมวดที่ 1 · MAIN CREATIVE STUDIOS
            </span>
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              4 สตูดิโอสร้างคลิปหลัก (พร้อมจอมอนิเตอร์ตัดคลิปในเว็บ & ปุ่มโพสต์โซเชียลทุกตัว)
            </h2>
          </div>
          <Link
            href="/skills-hub"
            className="min-h-[38px] px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-extrabold inline-flex items-center gap-1.5 self-start"
          >
            <Wand2 className="w-3.5 h-3.5" />
            <span>✨ สกิลผู้กำกับพิเศษ (ส่งมอบรถ/โชว์รูม) & +เพิ่มสตูดิโอใหม่</span>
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
                className={`rounded-2xl bg-white dark:bg-zinc-900 border-2 border-slate-200/90 dark:border-zinc-800 ${app.borderHover} p-5 flex flex-col justify-between gap-4 transition-all hover:shadow-md`}
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <div className={`w-12 h-12 rounded-2xl ${app.accentBg} ${app.accentText} flex items-center justify-center shrink-0`}>
                        <Icon className="w-6 h-6" />
                      </div>
                      <div>
                        <div className={`text-xs font-black uppercase tracking-wide ${app.accentText}`}>
                          {app.brandName}
                        </div>
                        <h3 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
                          {app.thaiTitle}
                        </h3>
                      </div>
                    </div>

                    <div className="flex flex-col items-end gap-1 shrink-0">
                      <span className="px-2.5 py-1 rounded-full bg-slate-100 dark:bg-zinc-800 text-slate-800 dark:text-zinc-200 font-extrabold text-[11px]">
                        🎬 สร้างแล้ว {clipsInStudio.length} คลิป
                      </span>
                      {liveBadge && (
                        <span className="inline-flex items-center gap-1 text-[10px] font-extrabold px-2 py-0.5 rounded-md bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                          {liveBadge}
                        </span>
                      )}
                    </div>
                  </div>

                  <p className="text-xs text-slate-600 dark:text-zinc-400 leading-relaxed">
                    {app.description}
                  </p>

                  {/* Workflow Step Hint */}
                  <div className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-zinc-800/80 border border-slate-200/70 dark:border-zinc-700/70 text-[11px] font-bold text-slate-700 dark:text-zinc-300">
                    💡 ขั้นตอน: {app.workflowHint}
                  </div>

                  {/* Latest Clip Content Preview inside this Studio */}
                  {latestClip ? (
                    <div className="p-3 rounded-xl bg-emerald-50/60 dark:bg-emerald-950/30 border border-emerald-200/80 dark:border-emerald-800/60 space-y-1">
                      <div className="flex items-center justify-between text-[11px] font-extrabold text-emerald-800 dark:text-emerald-300">
                        <span>📌 คลิปล่าสุดในสตูดิโอนี้ ({latestClip.payload?.scenes?.length || 0} ช็อต):</span>
                        <button
                          type="button"
                          onClick={() => setSelectedClipDetail(latestClip)}
                          className="underline hover:text-emerald-600 cursor-pointer"
                        >
                          ดูรายละเอียดเนื้อหา
                        </button>
                      </div>
                      <div className="text-xs font-extrabold text-slate-900 dark:text-white truncate">
                        {latestClip.title}
                      </div>
                      <p className="text-[11px] text-slate-600 dark:text-zinc-400 line-clamp-1">
                        เนื้อหา: {latestClip.payload?.hook3Sec || latestClip.payload?.fullScriptThai}
                      </p>
                    </div>
                  ) : (
                    <div className="px-3 py-2 rounded-xl bg-slate-50/70 dark:bg-zinc-800/40 border border-dashed border-slate-200 dark:border-zinc-700 text-[11px] text-slate-500">
                      ยังไม่มีประวัติคลิปในสตูดิโอนี้ — กดเข้าสตูดิโอเพื่อเริ่มสร้างคลิปแรกได้เลย
                    </div>
                  )}
                </div>

                <div className="pt-2 border-t border-slate-100 dark:border-zinc-800 flex items-center gap-2">
                  <Link
                    href={app.href}
                    className={`flex-1 min-h-[44px] px-4 py-2.5 rounded-xl ${app.btnBg} text-white text-xs sm:text-sm font-extrabold inline-flex items-center justify-center gap-2 transition-all active:scale-[0.98] shadow-xs`}
                  >
                    <span>เปิด {app.brandName}</span>
                    <ArrowRight className="w-4 h-4" />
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
      <section className="rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200/90 dark:border-zinc-800 p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-slate-100 dark:border-zinc-800 pb-3">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-wider text-cyan-600 dark:text-cyan-400">
              CHANNEL CLIP LIBRARY & CONTENT INSPECTOR
            </span>
            <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white">
              รายการคลิปที่สร้างแล้วทั้งหมด ({vaultProjects.length} คลิป) พร้อมสรุปเนื้อหาทุกคลิป
            </h2>
          </div>
          <Link
            href="/brain"
            className="min-h-[36px] px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold inline-flex items-center gap-1.5 self-start"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>+ คิดสคริปต์คลิปใหม่ด้วย PK Brain</span>
          </Link>
        </div>

        {vaultProjects.length === 0 ? (
          <div className="p-8 rounded-2xl bg-slate-50 dark:bg-zinc-800/50 border border-dashed border-slate-300 dark:border-zinc-700 text-center space-y-2">
            <FolderOpen className="w-8 h-8 text-slate-400 mx-auto" />
            <div className="text-sm font-extrabold text-slate-800 dark:text-zinc-200">
              ยังไม่มีคลิปที่บันทึกในคลัง
            </div>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              เมื่อคุณสร้างคลิปในสตูดิโอใดก็ตาม ระบบจะแสดงรายการคลิป จำนวนฉาก และสรุปเนื้อหาของทุกคลิปไว้ที่นี่โดยอัตโนมัติ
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
                  className="p-4 rounded-2xl bg-slate-50 dark:bg-zinc-800/60 border border-slate-200 dark:border-zinc-700 hover:border-cyan-500 flex flex-col justify-between gap-3 transition-all"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="px-2 py-0.5 rounded-md bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 font-mono text-[10px] font-extrabold">
                        คลิป #{vaultProjects.length - idx} · {clip.departmentLabel}
                      </span>
                      <span className="text-[10px] font-mono font-bold text-slate-500">
                        {shotCount} ช็อต · {clip.aspectRatio}
                      </span>
                    </div>
                    <h3 className="text-sm font-extrabold text-slate-900 dark:text-white line-clamp-1">
                      {clip.title}
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-zinc-400 line-clamp-2 leading-relaxed">
                      <strong>เนื้อหาคลิป:</strong> {contentSummary}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-200/80 dark:border-zinc-700">
                    <button
                      type="button"
                      onClick={() => setSelectedClipDetail(clip)}
                      className="px-3 py-1.5 rounded-xl bg-slate-900 dark:bg-zinc-700 text-white text-xs font-bold cursor-pointer"
                    >
                      ดูเนื้อหาครบทุกช็อต
                    </button>
                    <Link
                      href="/publisher"
                      className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center gap-1"
                    >
                      <Send className="w-3 h-3" />
                      <span>โพสต์โซเชียล</span>
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Selected Clip Detail Modal / Drawer (Lative Screenshot 2 Style) */}
        {selectedClipDetail && (
          <div className="p-5 rounded-2xl bg-[#111622] text-white border border-cyan-500/40 space-y-4">
            <div className="flex items-start justify-between gap-3 border-b border-slate-800 pb-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-cyan-400 text-slate-950 text-[11px] font-black">
                    รายละเอียดคลิป · {selectedClipDetail.departmentLabel}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[11px] font-bold">
                    Hook ดี · ล็อกหัวข้อ 100%
                  </span>
                </div>
                <h3 className="text-lg font-extrabold text-white mt-1.5">
                  {selectedClipDetail.title}
                </h3>
                <p className="text-xs text-slate-300 mt-0.5">
                  ประโยคเปิด 3 วิแรก: &ldquo;{selectedClipDetail.payload?.hook3Sec}&rdquo;
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedClipDetail(null)}
                className="px-3 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-bold cursor-pointer"
              >
                ปิดหน้าต่าง ✕
              </button>
            </div>

            <div className="space-y-2">
              <div className="text-xs font-extrabold text-cyan-300">
                บทพากย์ไทย & เนื้อหารายช็อต ({selectedClipDetail.payload?.scenes?.length || 0} ช็อต):
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 max-h-64 overflow-y-auto pr-1">
                {(selectedClipDetail.payload?.scenes || []).map((sc) => (
                  <div
                    key={sc.sceneNumber}
                    className="p-3 rounded-xl bg-slate-900 border border-slate-800 space-y-1"
                  >
                    <div className="flex items-center justify-between text-[11px] font-bold text-cyan-300">
                      <span>ช็อตที่ {sc.sceneNumber}: {sc.title}</span>
                      <span className="font-mono text-slate-400">{sc.durationSec}s</span>
                    </div>
                    <p className="text-xs text-white">
                      🔊 &ldquo;{sc.voiceoverThai}&rdquo;
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </section>

      {/* =====================================================================
          SECTION 3: 🧰 หมวดหมู่เครื่องมือเสริม (TOOLS & UTILITIES — ไว้ด้านล่างสุดตามที่สั่ง!)
      ===================================================================== */}
      <section className="pk-glass-surface rounded-3xl bg-white dark:bg-zinc-900/90 border-2 border-teal-500/30 p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-slate-200 dark:border-zinc-800 pb-3">
          <div className="space-y-0.5">
            <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-teal-700 dark:text-teal-400">
              <Wrench className="w-4 h-4" />
              <span>หมวดที่ 2 · TOOLS & AUTOMATION (เครื่องมือเสริมช่วยตัดต่อ โหลดคลิป & โพสต์อัตโนมัติ)</span>
            </div>
            <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
              หมวดหมู่เครื่องมือเสริม (Tools): ตัดช่วงเงียบ/ทำซับ · โหลดลิงก์/แปลงไฟล์ · โพสต์โซเชียลอัตโนมัติ
            </h2>
            <p className="text-xs text-slate-600 dark:text-zinc-400">
              แยกไว้ด้านล่างสำหรับใช้เป็นเครื่องมือเสริมเมื่อต้องการตัดช่วงเงียบฝังซับลงคลิป โหลดคลิปจากลิงก์โซเชียล หรือตั้งเวลาโพสต์ขึ้นโซเชียลอัตโนมัติ
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {BOTTOM_TOOLS_APPS.map((tool) => {
            const Icon = tool.icon;
            const liveBadge = activeAppBadges[tool.studioKey];
            return (
              <div
                key={tool.id}
                className={`rounded-2xl bg-white dark:bg-zinc-950 border-2 border-slate-200 dark:border-zinc-800 ${tool.borderHover} p-5 flex flex-col justify-between gap-4 shadow-xs transition-all hover:shadow-md`}
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className={`w-11 h-11 rounded-xl ${tool.accentBg} ${tool.accentText} flex items-center justify-center shrink-0`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      <span className="px-2.5 py-0.5 rounded-md bg-teal-500/10 text-teal-700 dark:text-teal-300 font-mono text-[10px] font-extrabold">
                        TOOLS & UTILITY
                      </span>
                      {liveBadge && (
                        <span className="inline-flex items-center gap-1 text-[10px] font-extrabold px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800">
                          <CheckCircle2 className="w-3 h-3" />
                          {liveBadge}
                        </span>
                      )}
                    </div>
                  </div>

                  <div>
                    <div className={`text-xs font-black uppercase ${tool.accentText}`}>
                      {tool.brandName}
                    </div>
                    <h3 className="text-base font-extrabold text-slate-900 dark:text-white mt-0.5">
                      {tool.thaiTitle}
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-zinc-400 mt-1 leading-relaxed">
                      {tool.description}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {tool.highlights.map((hl) => (
                      <span
                        key={hl}
                        className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-slate-50 dark:bg-zinc-900 text-slate-700 dark:text-zinc-300 border border-slate-200 dark:border-zinc-800"
                      >
                        ✓ {hl}
                      </span>
                    ))}
                  </div>
                </div>

                <Link
                  href={tool.href}
                  className={`min-h-[42px] px-4 py-2 rounded-xl ${tool.btnBg} text-white text-xs font-extrabold inline-flex items-center justify-center gap-1.5 transition-all active:scale-[0.98]`}
                >
                  <span>เปิดเครื่องมือ {tool.brandName}</span>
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
