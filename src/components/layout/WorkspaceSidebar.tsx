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
  Settings,
  Save,
  FolderOpen,
  CloudUpload,
  CloudDownload,
  X,
  Layers,
  Send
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

  const CORE_OS_MENU = [
    {
      id: "overview",
      label: "ภาพรวมสตูดิโอ",
      mode: "WEB_ONLY" as const,
      tooltip: "ดูภาพรวมและจัดการคลังคลิปในเว็บ 100%",
      href: "/",
      icon: LayoutDashboard
    },
    {
      id: "brain",
      label: "สมองกลคิดบท AI",
      mode: "WEB_ONLY" as const,
      tooltip: "คิดไอเดีย เขียนบทพากย์ไทย เจนภาพนิ่ง และเรนเดอร์คลิปซูมกล้องในเว็บได้เลย",
      href: "/brain",
      icon: Sparkles
    }
  ];

  const CREATIVE_STUDIOS_MENU = [
    {
      id: "affiliate",
      label: "คลิปขายของ · ปักตะกร้า",
      mode: "HYBRID" as const,
      tooltip: "● ในเว็บ: คิดบท + เจนภาพนิ่ง + พากย์เสียง + ตัด MP4 ซูมกล้อง | ↗ Flow: เจนวิดีโอคนขยับตัว (Veo)",
      href: "/affiliate",
      icon: ShoppingBag
    },
    {
      id: "short-film",
      label: "หนังสั้น & ซีรีส์",
      mode: "HYBRID" as const,
      tooltip: "● ในเว็บ: วางบท EP + ล็อกหน้า/เสียงพากย์ + ตัด MP4 | ↗ Flow: เจนวิดีโอนักแสดงขยับตัว (Veo)",
      href: "/short-film",
      icon: Film
    },
    {
      id: "mv-studio",
      label: "สร้าง MV เพลง",
      mode: "HYBRID" as const,
      tooltip: "● ในเว็บ: แนบเพลง + ครอปตัวละคร 4 มุม + เจนภาพฉาก | ↗ Flow: เจนวิดีโอนักร้องขยับปาก (Veo)",
      href: "/mv-studio",
      icon: Music
    },
    {
      id: "commercial",
      label: "โฆษณาแบรนด์พรีเมียม",
      mode: "HYBRID" as const,
      tooltip: "● ในเว็บ: บรีฟบท + พากย์เสียง ElevenLabs + รวมไฟล์ MP4 | ↗ Flow: เจนวิดีโอเคลื่อนไหว (Veo)",
      href: "/commercial",
      icon: Video
    },
    {
      id: "skills-hub",
      label: "สกิลผู้กำกับพิเศษ",
      mode: "HYBRID" as const,
      tooltip: "● ในเว็บ: คิดบทส่งมอบรถ/โชว์รูม + เจนภาพ | ↗ Flow: ส่งพรอมต์เจนวิดีโอ Veo",
      href: "/skills-hub",
      icon: Wand2
    }
  ];

  const TOOLS_MENU = [
    {
      id: "subtitles",
      label: "ตัดช่วงเงียบ & ซับไทย",
      mode: "WEB_ONLY" as const,
      tooltip: "● ทำจบในเว็บ 100%: ตัดช่วงเงียบ ถอดซับไทย และเรนเดอร์ฝังซับลง MP4",
      href: "/subtitles",
      icon: Subtitles
    },
    {
      id: "downloader",
      label: "โหลดคลิป & แปลงไฟล์",
      mode: "WEB_ONLY" as const,
      tooltip: "● ทำจบในเว็บ 100%: โหลดคลิปจากลิงก์โซเชียลและแปลงไฟล์ MP4/MP3",
      href: "/downloader",
      icon: Download
    },
    {
      id: "publisher",
      label: "โพสต์โซเชียลอัตโนมัติ",
      mode: "WEB_ONLY" as const,
      tooltip: "● ทำจบในเว็บ 100%: ตั้งเวลาโพสต์และส่งผ่าน MCP Webhook",
      href: "/publisher",
      icon: Send
    }
  ];

  const handleFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const res = importVaultJson(String(reader.result || ""));
      if (res.success) {
        showToast(`กู้คืนโปรเจกต์สำเร็จ (${res.count} รายการ)`, "success");
      } else {
        showToast(`ไฟล์ไม่ถูกต้อง: ${res.error}`, "error");
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  const renderNavItem = (item: {
    id: string;
    label: string;
    mode: "WEB_ONLY" | "HYBRID";
    tooltip: string;
    href: string;
    icon: React.ComponentType<{ className?: string }>;
  }) => {
    const Icon = item.icon;
    const isActive = pathname === item.href;

    return (
      <Link
        key={item.id}
        href={item.href}
        onClick={onCloseMobile}
        title={item.tooltip}
        className={`group flex items-center justify-between px-3 py-2 rounded-lg text-[13px] transition-all duration-150 active:scale-[0.99] ${
          isActive
            ? "bg-zinc-900 text-white font-semibold shadow-[0_1px_3px_rgba(0,0,0,0.14),inset_0_1px_0_rgba(255,255,255,0.16)] dark:bg-white/[0.10] dark:text-white dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]"
            : "text-zinc-600 hover:text-zinc-950 hover:bg-zinc-950/[0.045] dark:text-zinc-400 dark:hover:text-zinc-100 dark:hover:bg-white/[0.05] font-medium"
        }`}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <Icon
            className={`w-[17px] h-[17px] shrink-0 transition-colors ${
              isActive
                ? "text-amber-400"
                : "text-zinc-400 group-hover:text-zinc-700 dark:text-zinc-500 dark:group-hover:text-zinc-300"
            }`}
          />
          <span className="truncate">{item.label}</span>
        </div>

        {/* Clean Capability Symbol Indicator: ● (In-Web) vs ● + ↗ (In-Web + Flow Veo) */}
        <span className="inline-flex items-center gap-1 shrink-0 ml-1.5 font-mono text-[10px]">
          <span
            className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0"
            aria-label="ทำในเว็บได้"
          />
          {item.mode === "HYBRID" && (
            <span
              className={`font-semibold ${
                isActive ? "text-amber-300" : "text-amber-600 dark:text-amber-400"
              }`}
              aria-label="ส่งเจนวิดีโอ Veo ใน Flow"
            >
              ↗
            </span>
          )}
        </span>
      </Link>
    );
  };

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-zinc-950/30 dark:bg-black/65 backdrop-blur-xs md:hidden"
          onClick={onCloseMobile}
        />
      )}

      <aside
        aria-label="เมนูหลัก PK Studio"
        className={`fixed top-0 bottom-0 left-0 z-50 w-64 bg-white/78 dark:bg-[#0D0D10]/94 backdrop-blur-2xl backdrop-saturate-150 border-r border-zinc-950/[0.065] dark:border-white/[0.07] flex flex-col transition-transform duration-200 ease-out md:translate-x-0 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Minimalist Atelier Brand Header */}
        <div className="h-14 px-4 border-b border-zinc-950/[0.06] dark:border-white/[0.06] flex items-center justify-between shrink-0">
          <Link href="/" onClick={onCloseMobile} className="flex items-center gap-2.5 group">
            <PKStudioLogo size={32} className="transition-transform duration-150 group-hover:scale-[1.03]" />
            <div className="leading-none">
              <div className="flex items-center gap-1.5">
                <span className="text-[14px] font-bold tracking-tight text-zinc-950 dark:text-white">
                  PK Studio
                </span>
                <span className="text-[9px] font-mono font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded bg-zinc-900/[0.06] text-zinc-600 dark:bg-white/[0.08] dark:text-zinc-300">
                  Pro
                </span>
              </div>
              <div className="text-[10.5px] text-zinc-500 dark:text-zinc-400 flex items-center gap-1.5 mt-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                <span>Auto-Save · {vaultProjects.length} คลิป</span>
              </div>
            </div>
          </Link>

          {onCloseMobile && (
            <button
              type="button"
              onClick={onCloseMobile}
              className="md:hidden w-8 h-8 flex items-center justify-center text-zinc-400 hover:text-zinc-900 dark:hover:text-white rounded-lg"
              aria-label="ปิดเมนู"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Clean Architectural Navigation Groups */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5 custom-scrollbar">
          <div className="space-y-1">
            <div className="px-3 pb-1 text-[10.5px] font-semibold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
              Workspace
            </div>
            <div className="space-y-0.5">{CORE_OS_MENU.map(renderNavItem)}</div>
          </div>

          <div className="space-y-1">
            <div className="px-3 pb-1 text-[10.5px] font-semibold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
              Studios สร้างคลิปหลัก
            </div>
            <div className="space-y-0.5">{CREATIVE_STUDIOS_MENU.map(renderNavItem)}</div>

            {customDepartments.map((cDept) => (
              <Link
                key={cDept.id}
                href={`/skills-hub?dept=${encodeURIComponent(cDept.id)}`}
                onClick={onCloseMobile}
                className="group flex items-center justify-between px-3 py-2 rounded-lg text-[13px] font-medium text-zinc-600 hover:text-zinc-950 hover:bg-zinc-950/[0.045] dark:text-zinc-400 dark:hover:text-zinc-100 dark:hover:bg-white/[0.05] transition-all"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <Layers className="w-[17px] h-[17px] text-zinc-400 shrink-0" />
                  <span className="truncate">{cDept.name}</span>
                </div>
                <span className="text-[10px] font-mono text-zinc-400">{cDept.badge}</span>
              </Link>
            ))}
          </div>

          <div className="space-y-1">
            <div className="px-3 pb-1 text-[10.5px] font-semibold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
              Tools เครื่องมือเสริม
            </div>
            <div className="space-y-0.5">{TOOLS_MENU.map(renderNavItem)}</div>
          </div>

          <div className="pt-2 border-t border-zinc-950/[0.06] dark:border-white/[0.06]">
            <Link
              href="/settings"
              onClick={onCloseMobile}
              className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13px] font-medium transition-all ${
                pathname === "/settings"
                  ? "bg-zinc-900 text-white dark:bg-white/[0.10] dark:text-white font-semibold"
                  : "text-zinc-500 hover:text-zinc-900 hover:bg-zinc-950/[0.045] dark:text-zinc-400 dark:hover:text-zinc-100 dark:hover:bg-white/[0.05]"
              }`}
            >
              <Settings className="w-[17px] h-[17px]" />
              <span>ตั้งค่าระบบ & API Keys</span>
            </Link>
          </div>
        </nav>

        {/* Quiet Tactile Footer Utility Bar + Symbol Legend */}
        <div className="p-3 border-t border-zinc-950/[0.06] dark:border-white/[0.06] bg-white/40 dark:bg-white/[0.02] space-y-2 shrink-0">
          <div className="flex items-center justify-between px-1 text-[10px] text-zinc-500 dark:text-zinc-400">
            <span className="inline-flex items-center gap-1" title="สร้างบท ภาพนิ่ง เสียงพากย์ ตัดซับ และรวม MP4 ในเว็บได้เลย">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              <span>ทำในเว็บได้</span>
            </span>
            <span className="inline-flex items-center gap-1" title="เฉพาะวิดีโอ AI แบบคนเดิน/ขยับปากพูดสมจริง ส่งไปเจนใน Google Flow">
              <span className="font-mono font-bold text-amber-600 dark:text-amber-400">↗</span>
              <span>วิดีโอขยับตัว (Flow)</span>
            </span>
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => {
                exportVaultJson();
                showToast("บันทึกไฟล์สำรอง (.pkstudio.json) ลงเครื่องแล้ว", "success");
              }}
              className="h-8 px-2.5 rounded-lg bg-white/85 hover:bg-white border border-zinc-950/[0.08] text-zinc-700 hover:text-zinc-950 shadow-2xs dark:shadow-none dark:bg-white/[0.05] dark:hover:bg-white/[0.09] dark:border-white/[0.08] dark:text-zinc-300 text-[11.5px] font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer active:scale-[0.98] transition-all"
              title="บันทึกโปรเจกต์ทั้งหมดเป็นไฟล์ .JSON เก็บลงเครื่อง"
            >
              <Save className="w-3.5 h-3.5 text-zinc-500 dark:text-zinc-400" />
              <span>เซฟไฟล์</span>
            </button>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="h-8 px-2.5 rounded-lg bg-white/85 hover:bg-white border border-zinc-950/[0.08] text-zinc-700 hover:text-zinc-950 shadow-2xs dark:shadow-none dark:bg-white/[0.05] dark:hover:bg-white/[0.09] dark:border-white/[0.08] dark:text-zinc-300 text-[11.5px] font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer active:scale-[0.98] transition-all"
              title="โหลดไฟล์โปรเจกต์ .JSON เข้าสู่ระบบ"
            >
              <FolderOpen className="w-3.5 h-3.5 text-zinc-500 dark:text-zinc-400" />
              <span>โหลดไฟล์</span>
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
              className="h-8 px-2.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white dark:bg-white/[0.10] dark:hover:bg-white/[0.15] dark:text-zinc-100 text-[11.5px] font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer active:scale-[0.98] transition-all disabled:opacity-50"
            >
              <CloudUpload className="w-3.5 h-3.5" />
              <span>{syncing ? "กำลังซิงค์..." : "ซิงค์ Cloud"}</span>
            </button>

            <button
              type="button"
              onClick={async () => {
                const r = await pullFromCloud();
                showToast(r.message, r.success ? "success" : "info");
              }}
              className="h-8 px-2.5 rounded-lg bg-white/85 hover:bg-white border border-zinc-950/[0.08] text-zinc-700 hover:text-zinc-950 shadow-2xs dark:shadow-none dark:bg-white/[0.05] dark:hover:bg-white/[0.09] dark:border-white/[0.08] dark:text-zinc-300 text-[11.5px] font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer active:scale-[0.98] transition-all"
            >
              <CloudDownload className="w-3.5 h-3.5 text-zinc-500 dark:text-zinc-400" />
              <span>ดึงเข้ามือถือ</span>
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};
