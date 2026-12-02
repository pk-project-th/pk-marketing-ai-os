"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Sparkles,
  Subtitles,
  Download,
  Film,
  Music,
  ShoppingBag,
  Video,
  Wand2,
  PlusCircle,
  Settings,
  Save,
  FolderOpen,
  Cloud,
  ShieldCheck,
  X,
  Layers,
  Send,
  Wrench
} from "lucide-react";
import { useHub } from "@/context/HubContext";
import { useToast } from "@/components/ui/ToastProvider";
import { PKStudioLogo } from "@/components/ui/PKStudioLogo";

interface WorkspaceSidebarProps {
  mobileOpen?: boolean;
  onCloseMobile?: () => void;
}

export const WorkspaceSidebar: React.FC<WorkspaceSidebarProps> = ({
  mobileOpen,
  onCloseMobile
}) => {
  const pathname = usePathname();
  const {
    exportVaultJson,
    importVaultJson,
    syncToCloud,
    pullFromCloud,
    customDepartments,
    vaultProjects
  } = useHub();
  const { showToast } = useToast();
  const [syncing, setSyncing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Category 1: Core Overview & AI Content Brain (Separated cleanly)
  const CORE_OS_MENU = [
    {
      id: "overview",
      badge: "HUB",
      label: "PK Overview (หน้ารวม)",
      sublabel: "ภาพรวมช่อง · สถิติคลิป · ติดตามงาน",
      href: "/",
      icon: LayoutDashboard,
      activeBg: "bg-amber-400 text-slate-950 border-amber-300 shadow-md shadow-amber-500/20",
      iconColor: "text-amber-400"
    },
    {
      id: "brain",
      badge: "AI",
      label: "PK Brain (คิดคอนเทนต์)",
      sublabel: "คิดไอเดีย · เขียนบท · ส่งเข้าสตูดิโอ",
      href: "/brain",
      icon: Sparkles,
      activeBg: "bg-cyan-500 text-slate-950 border-cyan-400 shadow-md shadow-cyan-500/20",
      iconColor: "text-cyan-400"
    }
  ];

  // Category 2: 4 Main Creative Studios + Director Skills
  const CREATIVE_STUDIOS_MENU = [
    {
      id: "affiliate",
      badge: "01",
      label: "ShopClip Studio (ปักตะกร้า)",
      sublabel: "คลิปสั้นขายของ 9:16 · เซ็ตภาพ 4:5",
      href: "/affiliate",
      icon: ShoppingBag,
      activeBg: "bg-[#F71C25] text-white border-red-500 shadow-md shadow-red-600/20",
      iconColor: "text-orange-400"
    },
    {
      id: "short-film",
      badge: "02",
      label: "CineSeries Studio (หนังสั้น)",
      sublabel: "ซีรีส์ 1-10 ตอน · ล็อกหน้า & เสียงพากย์",
      href: "/short-film",
      icon: Film,
      activeBg: "bg-amber-500 text-slate-950 border-amber-400 shadow-md shadow-amber-500/20",
      iconColor: "text-amber-400"
    },
    {
      id: "mv-studio",
      badge: "03",
      label: "BeatVerse Studio (ทำ MV เพลง)",
      sublabel: "แนบเพลง · ครอป 4 มุม · ร้องสลับเนื้อเรื่อง",
      href: "/mv-studio",
      icon: Music,
      activeBg: "bg-purple-600 text-white border-purple-500 shadow-md shadow-purple-600/20",
      iconColor: "text-purple-400"
    },
    {
      id: "commercial",
      badge: "04",
      label: "AdMaster Studio (โฆษณาแบรนด์)",
      sublabel: "แนบ 3 รูปอ้างอิง · ล็อกหัวข้อ · พากย์ไทย",
      href: "/commercial",
      icon: Video,
      activeBg: "bg-emerald-700 text-white border-emerald-600 shadow-md shadow-emerald-700/20",
      iconColor: "text-emerald-400"
    },
    {
      id: "skills-hub",
      badge: "05",
      label: "Director Skills (สกิลผู้กำกับ)",
      sublabel: "ส่งมอบรถ · โชว์รูม · เพิ่มสตูดิโอใหม่",
      href: "/skills-hub",
      icon: Wand2,
      activeBg: "bg-indigo-600 text-white border-indigo-500 shadow-md shadow-indigo-600/20",
      iconColor: "text-indigo-400"
    }
  ];

  // Category 3: Tools & Utilities (Placed at bottom as requested!)
  const TOOLS_MENU = [
    {
      id: "subtitles",
      badge: "TOOL 1",
      label: "AutoCut & Sub (ตัดเงียบ/ทำซับ)",
      sublabel: "ตัดเดดแอร์ · ซับคาราโอเกะ · เรนเดอร์ MP4",
      href: "/subtitles",
      icon: Subtitles,
      activeBg: "bg-blue-600 text-white border-blue-500 shadow-md shadow-blue-600/20",
      iconColor: "text-blue-400"
    },
    {
      id: "downloader",
      badge: "TOOL 2",
      label: "MediaFetch (โหลดคลิป/แปลงไฟล์)",
      sublabel: "โหลด TikTok/YT/FB · แปลงไฟล์ FFmpeg",
      href: "/downloader",
      icon: Download,
      activeBg: "bg-teal-600 text-white border-teal-500 shadow-md shadow-teal-600/20",
      iconColor: "text-teal-400"
    },
    {
      id: "publisher",
      badge: "MCP",
      label: "Social AutoPilot (โพสต์อัตโนมัติ)",
      sublabel: "ตั้งเวลาโพสต์ · เชื่อม MCP / Webhook",
      href: "/publisher",
      icon: Send,
      activeBg: "bg-rose-600 text-white border-rose-500 shadow-md shadow-rose-600/20",
      iconColor: "text-rose-400"
    }
  ];

  const handleFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const res = importVaultJson(String(reader.result || ""));
      if (res.success) {
        showToast(`กู้คืนโปรเจกต์สำเร็จ (${res.count} รายการ)!`, "success");
      } else {
        showToast(`ไฟล์ไม่ถูกต้อง: ${res.error}`, "error");
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  const renderMenuItem = (item: any) => {
    const Icon = item.icon;
    const isActive = pathname === item.href;
    const isDarkTextActive =
      isActive && (item.id === "short-film" || item.id === "overview" || item.id === "brain");
    return (
      <Link
        key={item.id}
        href={item.href}
        onClick={onCloseMobile}
        className={`flex items-center justify-between px-3 py-2 rounded-xl border transition-all ${
          isActive
            ? item.activeBg
            : "border-slate-800/70 bg-[#111622] hover:bg-[#192132] text-white"
        }`}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <div
            className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
              isActive
                ? isDarkTextActive
                  ? "bg-slate-950/15 text-slate-950"
                  : "bg-black/25 text-white"
                : "bg-slate-900 border border-slate-800 " + item.iconColor
            }`}
          >
            <Icon className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div
              className={`text-xs font-extrabold leading-tight truncate ${
                isDarkTextActive ? "text-slate-950" : "text-white"
              }`}
            >
              {item.label}
            </div>
            <div
              className={`text-[10px] leading-tight mt-0.5 truncate ${
                isActive
                  ? isDarkTextActive
                    ? "text-slate-900 font-semibold"
                    : "text-white/90"
                  : "text-slate-300"
              }`}
            >
              {item.sublabel}
            </div>
          </div>
        </div>
        <span
          className={`text-[9px] font-mono font-bold px-1.5 py-0.5 rounded shrink-0 ml-1.5 ${
            isActive
              ? isDarkTextActive
                ? "bg-slate-950 text-amber-300"
                : "bg-black/30 text-white"
              : "bg-slate-900 text-slate-300 border border-slate-800"
          }`}
        >
          {item.badge}
        </span>
      </Link>
    );
  };

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/70 backdrop-blur-xs lg:hidden"
          onClick={onCloseMobile}
        />
      )}

      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 w-72 bg-[#070A10] text-white border-r border-slate-800 flex flex-col transition-transform duration-200 ease-out lg:translate-x-0 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Bespoke Luxury Brand Header — PK STUDIO */}
        <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-[#0B0F18]">
          <Link href="/" onClick={onCloseMobile} className="flex items-center gap-3">
            <PKStudioLogo size={42} className="drop-shadow-md" />
            <div>
              <div className="font-black text-base text-white tracking-tight flex items-center gap-1.5">
                <span className="bg-gradient-to-r from-amber-200 via-amber-400 to-cyan-300 bg-clip-text text-transparent">
                  PK STUDIO
                </span>
                <span className="text-[10px] font-mono font-extrabold px-1.5 py-0.5 rounded bg-amber-400/20 text-amber-300 border border-amber-400/40">
                  PRO
                </span>
              </div>
              <div className="text-[11px] text-slate-200 font-semibold flex items-center gap-1.5 mt-0.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                <span>ฝังไฟล์อัตโนมัติ · ตัดคลิปในเว็บ</span>
              </div>
            </div>
          </Link>
          {onCloseMobile && (
            <button
              onClick={onCloseMobile}
              className="lg:hidden p-1.5 text-slate-400 hover:text-white rounded-lg"
              aria-label="ปิดเมนู"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-2 space-y-3 custom-scrollbar">
          {/* Group 1: Core Overview & AI Brain */}
          <div className="space-y-1">
            <div className="px-2 flex items-center justify-between">
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-cyan-400">
                1. ภาพรวม & สมองกลคิดคอนเทนต์
              </span>
            </div>
            <div className="space-y-1">{CORE_OS_MENU.map(renderMenuItem)}</div>
          </div>

          {/* Group 2: Creative Studios */}
          <div className="space-y-1">
            <div className="px-2 flex items-center justify-between">
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-amber-400">
                2. สตูดิโอสร้างคลิปหลัก (Studios)
              </span>
            </div>
            <div className="space-y-1">{CREATIVE_STUDIOS_MENU.map(renderMenuItem)}</div>

            {customDepartments.map((cDept) => (
              <Link
                key={cDept.id}
                href={`/skills-hub?dept=${encodeURIComponent(cDept.id)}`}
                onClick={onCloseMobile}
                className="flex items-center justify-between px-3 py-2 rounded-xl border border-violet-500/30 bg-violet-950/30 hover:bg-violet-900/40 text-violet-100 transition-all"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-8 h-8 rounded-lg bg-violet-600/30 text-violet-300 flex items-center justify-center shrink-0">
                    <Layers className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-bold truncate">{cDept.name}</div>
                    <div className="text-[10px] text-violet-300 truncate">{cDept.sublabel}</div>
                  </div>
                </div>
                <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-violet-500/30 text-violet-200 font-bold">
                  {cDept.badge}
                </span>
              </Link>
            ))}
          </div>

          {/* Group 3: Tools & Utilities (At Bottom as Requested) */}
          <div className="space-y-1 pt-1 border-t border-slate-800/80">
            <div className="px-2 flex items-center justify-between">
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-teal-400 flex items-center gap-1">
                <Wrench className="w-3 h-3" />
                <span>3. หมวดหมู่เครื่องมือเสริม (Tools)</span>
              </span>
            </div>
            <div className="space-y-1">{TOOLS_MENU.map(renderMenuItem)}</div>
          </div>

          {/* Settings */}
          <div className="pt-1 border-t border-slate-800/80 space-y-1">
            <Link
              href="/settings"
              onClick={onCloseMobile}
              className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition-colors ${
                pathname === "/settings"
                  ? "bg-slate-800 text-white"
                  : "text-slate-400 hover:text-white hover:bg-slate-800/50"
              }`}
            >
              <Settings className="w-4 h-4" />
              <span>ตั้งค่าระบบ & ตรวจสอบ API Keys</span>
            </Link>
          </div>
        </nav>

        {/* Bottom Persistent File & Project Box */}
        <div className="p-3 border-t border-slate-800 bg-[#0A0C10] space-y-2">
          <div className="flex items-center justify-between text-[10px] text-slate-400 px-1">
            <span className="font-bold flex items-center gap-1 text-emerald-400">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>สร้างแล้วทั้งหมด</span>
            </span>
            <span className="font-mono font-bold text-cyan-300">{vaultProjects.length} คลิป</span>
          </div>

          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => {
                exportVaultJson();
                showToast("บันทึกไฟล์โปรเจกต์ทั้งหมด (.pkstudio.json) ลงเครื่องแล้ว!", "success");
              }}
              className="min-h-[34px] px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-[11px] font-bold text-white flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Save className="w-3.5 h-3.5 text-emerald-400" />
              <span>เซฟโปรเจกต์</span>
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="min-h-[34px] px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-[11px] font-bold text-white flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <FolderOpen className="w-3.5 h-3.5 text-amber-400" />
              <span>โหลดโปรเจกต์</span>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json"
              onChange={handleFileImport}
              className="hidden"
            />
          </div>

          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              disabled={syncing}
              onClick={async () => {
                setSyncing(true);
                const r = await syncToCloud();
                setSyncing(false);
                showToast(r.message, r.success ? "success" : "info");
              }}
              className="min-h-[32px] px-2 py-1 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-[10px] font-extrabold flex items-center justify-center gap-1 cursor-pointer"
            >
              <Cloud className="w-3 h-3" />
              <span>{syncing ? "กำลังซิงค์..." : "ซิงค์ขึ้น Cloud"}</span>
            </button>
            <button
              type="button"
              onClick={async () => {
                const r = await pullFromCloud();
                showToast(r.message, r.success ? "success" : "info");
              }}
              className="min-h-[32px] px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-cyan-300 text-[10px] font-bold flex items-center justify-center gap-1 cursor-pointer"
            >
              <Cloud className="w-3 h-3" />
              <span>ดึงงานเข้ามือถือ</span>
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};
