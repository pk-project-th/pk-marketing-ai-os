"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Menu,
  Cloud,
  Sun,
  Moon,
  ExternalLink,
  Trash2,
  FolderOpen,
  X,
  Smartphone,
  Copy,
  Search,
  ChevronRight,
  Layers
} from "lucide-react";
import { useHub } from "@/context/HubContext";
import { useToast } from "@/components/ui/ToastProvider";
import { AICommandBar } from "@/components/ui/AICommandBar";
import { copyToClipboardSafe } from "@/lib/flow-bridge";
import { PKStudioLogo } from "@/components/ui/PKStudioLogo";
import { FlowToolVectorIcon } from "@/components/ui/CapabilityBadge";

interface WorkspaceHeaderProps {
  onOpenMobile?: () => void;
}

const ROUTE_TITLES: Record<string, { section: string; title: string }> = {
  "/": { section: "Workspace", title: "ภาพรวมสตูดิโอ" },
  "/command-center": { section: "Workspace", title: "ศูนย์บัญชาการรวม (งาน · ธุรกิจ · การเงิน)" },
  "/brain": { section: "Workspace", title: "สมองกลคิดบท AI (PK Brain)" },
  "/affiliate": { section: "Studios", title: "ShopClip · คลิปขายของ & ปักตะกร้า" },
  "/short-film": { section: "Studios", title: "CineSeries · หนังสั้น & ซีรีส์" },
  "/mv-studio": { section: "Studios", title: "BeatVerse · สร้าง MV เพลง" },
  "/commercial": { section: "Studios", title: "AdMaster · โฆษณาแบรนด์พรีเมียม" },
  "/skills-hub": { section: "Studios", title: "Director Skills · สกิลผู้กำกับ" },
  "/subtitles": { section: "Tools", title: "AutoCut & Sub · ตัดเงียบ & ซับไทย" },
  "/downloader": { section: "Tools", title: "MediaFetch · โหลดคลิป & แปลงไฟล์" },
  "/publisher": { section: "Tools", title: "Social AutoPilot · โพสต์อัตโนมัติ (MCP)" },
  "/settings": { section: "System", title: "ตั้งค่าระบบ & API Keys" }
};

export const WorkspaceHeader: React.FC<WorkspaceHeaderProps> = ({ onOpenMobile }) => {
  const pathname = usePathname();
  const {
    vaultProjects,
    loadFromVault,
    deleteFromVault,
    syncCode,
    setSyncCode,
    syncToCloud,
    pullFromCloud,
    darkMode,
    setDarkMode
  } = useHub();
  const { showToast } = useToast();

  const [commandBarOpen, setCommandBarOpen] = useState(false);
  const [vaultModalOpen, setVaultModalOpen] = useState(false);
  const [iphoneModalOpen, setIphoneModalOpen] = useState(false);
  const [flowMenuOpen, setFlowMenuOpen] = useState(false);
  const [lanUrl, setLanUrl] = useState<string>("http://localhost:3000");
  const [syncBusy, setSyncBusy] = useState(false);

  const currentMeta = ROUTE_TITLES[pathname] || {
    section: "PK Studio",
    title: "สตูดิโอทำงาน"
  };

  useEffect(() => {
    fetch("/api/system/network")
      .then((r) => r.json())
      .then((data) => {
        if (data?.primaryMobileUrl) {
          setLanUrl(data.primaryMobileUrl);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCommandBarOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", handleGlobalKeyDown);
    return () => window.removeEventListener("keydown", handleGlobalKeyDown);
  }, []);

  return (
    <>
      <header className="sticky top-0 z-30 w-full bg-white/74 dark:bg-[#09090B]/84 backdrop-blur-2xl backdrop-saturate-150 border-b border-zinc-950/[0.06] dark:border-white/[0.07] pt-[env(safe-area-inset-top)] transition-colors duration-200">
        <div className="h-14 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto flex items-center justify-between gap-3">
          {/* Left: Mobile Menu + Breadcrumb Navigation */}
          <div className="flex items-center gap-2.5 min-w-0">
            {onOpenMobile && (
              <button
                type="button"
                onClick={onOpenMobile}
                className="md:hidden w-9 h-9 flex items-center justify-center text-zinc-700 dark:text-zinc-200 rounded-lg bg-white/80 dark:bg-white/[0.06] border border-zinc-950/[0.08] dark:border-white/[0.08] shrink-0 cursor-pointer active:scale-[0.97]"
                aria-label="เปิดเมนู"
              >
                <Menu className="w-4 h-4" />
              </button>
            )}

            <Link href="/" className="md:hidden flex items-center shrink-0">
              <PKStudioLogo size={28} />
            </Link>

            <nav aria-label="ตำแหน่งหน้าปัจจุบัน" className="flex items-center gap-1.5 min-w-0 text-[13px]">
              <span className="hidden sm:inline text-zinc-400 dark:text-zinc-500 font-medium">
                {currentMeta.section}
              </span>
              <ChevronRight className="hidden sm:inline w-3.5 h-3.5 text-zinc-300 dark:text-zinc-600 shrink-0" />
              <span className="font-semibold text-zinc-900 dark:text-zinc-100 truncate">
                {currentMeta.title}
              </span>
            </nav>
          </div>

          {/* Right: Quiet Unified Frosted Glass Controls */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Quick Command Search (Cmd+K) */}
            <button
              type="button"
              onClick={() => setCommandBarOpen(true)}
              className="hidden lg:inline-flex h-8 items-center gap-2 px-2.5 rounded-lg bg-zinc-950/[0.04] hover:bg-zinc-950/[0.07] dark:bg-white/[0.05] dark:hover:bg-white/[0.09] border border-zinc-950/[0.06] dark:border-white/[0.07] text-zinc-500 dark:text-zinc-400 text-xs cursor-pointer transition-all"
              title="ค้นหาเมนูและสั่งงานด่วน (Ctrl+K)"
            >
              <Search className="w-3.5 h-3.5" />
              <span>ค้นหา...</span>
              <kbd className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-white/80 dark:bg-zinc-900 text-zinc-500 dark:text-zinc-400 border border-zinc-950/[0.06] dark:border-white/[0.08]">
                ⌘K
              </kbd>
            </button>

            {/* iPhone 17 QR Connect */}
            <button
              type="button"
              onClick={() => setIphoneModalOpen(true)}
              className="h-8 px-2.5 rounded-lg bg-white/80 hover:bg-white dark:bg-white/[0.05] dark:hover:bg-white/[0.09] border border-zinc-950/[0.08] dark:border-white/[0.08] text-zinc-700 dark:text-zinc-200 shadow-2xs dark:shadow-none text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer active:scale-[0.98] transition-all"
              title="สแกน QR Code เปิดบน iPhone 17"
            >
              <Smartphone className="w-3.5 h-3.5 text-zinc-500 dark:text-zinc-400 shrink-0" />
              <span className="hidden sm:inline">iPhone 17</span>
            </button>

            {/* Project Vault */}
            <button
              type="button"
              onClick={() => setVaultModalOpen(true)}
              className="h-8 px-2.5 rounded-lg bg-white/80 hover:bg-white dark:bg-white/[0.05] dark:hover:bg-white/[0.09] border border-zinc-950/[0.08] dark:border-white/[0.08] text-zinc-700 dark:text-zinc-200 shadow-2xs dark:shadow-none text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer active:scale-[0.98] transition-all"
              title="คลังโปรเจกต์ที่บันทึกไว้ & ซิงค์ข้ามเครื่อง"
            >
              <Cloud className="w-3.5 h-3.5 text-zinc-500 dark:text-zinc-400 shrink-0" />
              <span className="hidden sm:inline">คลังงาน</span>
              <span className="text-[11px] font-mono px-1.5 py-0.2 rounded bg-zinc-950/[0.06] dark:bg-white/[0.10] text-zinc-700 dark:text-zinc-200">
                {vaultProjects.length}
              </span>
            </button>

            {/* Segmented Light Glass / Dark Obsidian Switcher */}
            <div
              role="group"
              aria-label="สลับโหมดสีหน้าจอ"
              className="h-8 p-0.5 rounded-lg bg-zinc-950/[0.055] dark:bg-white/[0.06] border border-zinc-950/[0.06] dark:border-white/[0.08] inline-flex items-center"
            >
              <button
                type="button"
                onClick={() => setDarkMode(false)}
                className={`h-7 px-2 rounded-md text-[11.5px] font-medium inline-flex items-center gap-1 cursor-pointer transition-all ${
                  !darkMode
                    ? "bg-white text-zinc-950 shadow-2xs font-semibold"
                    : "text-zinc-400 hover:text-zinc-200"
                }`}
                title="โหมดสว่าง Liquid Glass"
              >
                <Sun className="w-3.5 h-3.5" />
                <span className="hidden xl:inline">สว่าง</span>
              </button>
              <button
                type="button"
                onClick={() => setDarkMode(true)}
                className={`h-7 px-2 rounded-md text-[11.5px] font-medium inline-flex items-center gap-1 cursor-pointer transition-all ${
                  darkMode
                    ? "bg-zinc-900 text-white shadow-2xs font-semibold border border-white/[0.1]"
                    : "text-zinc-500 hover:text-zinc-900"
                }`}
                title="โหมดมืด Obsidian"
              >
                <Moon className="w-3.5 h-3.5" />
                <span className="hidden xl:inline">มืด</span>
              </button>
            </div>

            {/* Verified 3 Flow Tools Launcher */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setFlowMenuOpen((prev) => !prev)}
                className="hidden sm:inline-flex h-8 items-center gap-1.5 px-3 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white dark:bg-white dark:hover:bg-zinc-200 dark:text-zinc-950 text-xs font-semibold cursor-pointer shadow-2xs active:scale-[0.98] transition-all"
              >
                <FlowToolVectorIcon className="w-3.5 h-3.5 text-amber-400 dark:text-amber-600" />
                <span>3 Flow Tools</span>
              </button>

              {flowMenuOpen && (
                <div
                  onMouseLeave={() => setFlowMenuOpen(false)}
                  className="absolute right-0 mt-2 w-72 rounded-xl bg-white/95 dark:bg-[#141418]/95 backdrop-blur-2xl text-zinc-900 dark:text-zinc-100 border border-zinc-950/[0.08] dark:border-white/[0.10] shadow-[0_16px_40px_-8px_rgba(0,0,0,0.18)] p-1.5 z-50 space-y-0.5"
                >
                  <div className="px-2.5 py-1.5 text-[10.5px] font-semibold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">
                    3 Flow Tools ที่คุณสร้างไว้ใน Google Flow
                  </div>
                  <a
                    href="https://flow.google.com/shared/tool/e287b612-e1d2-4024-9221-468fcea13966"
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setFlowMenuOpen(false)}
                    className="flex items-center justify-between px-2.5 py-2 rounded-lg hover:bg-zinc-950/[0.05] dark:hover:bg-white/[0.06] text-xs font-medium text-zinc-800 dark:text-zinc-200 transition-colors"
                  >
                    <span>1. Commercial Studio (โฆษณาแบรนด์)</span>
                    <ExternalLink className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                  </a>
                  <a
                    href="https://flow.google.com/shared/tool/3cbb96ad-8d63-405b-96c4-3d40040f8a8a"
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setFlowMenuOpen(false)}
                    className="flex items-center justify-between px-2.5 py-2 rounded-lg hover:bg-zinc-950/[0.05] dark:hover:bg-white/[0.06] text-xs font-medium text-zinc-800 dark:text-zinc-200 transition-colors"
                  >
                    <span>2. PKFLOW Pro Film (หนังสั้น & ซีรีส์)</span>
                    <ExternalLink className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                  </a>
                  <a
                    href="https://flow.google.com/shared/tool/d6ef1022-b025-462c-98ef-9ee102fa4fb7"
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setFlowMenuOpen(false)}
                    className="flex items-center justify-between px-2.5 py-2 rounded-lg hover:bg-zinc-950/[0.05] dark:hover:bg-white/[0.06] text-xs font-medium text-zinc-800 dark:text-zinc-200 transition-colors"
                  >
                    <span>3. MV Creator (สร้าง MV เพลง)</span>
                    <ExternalLink className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      <AICommandBar isOpen={commandBarOpen} onClose={() => setCommandBarOpen(false)} />

      {/* Universal Project Vault & Cloud Sync Modal */}
      {vaultModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-zinc-950/40 dark:bg-black/65 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in-up"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white/95 dark:bg-[#141418] backdrop-blur-2xl border border-zinc-950/[0.08] dark:border-white/[0.10] rounded-2xl max-w-2xl w-full max-h-[85dvh] flex flex-col shadow-2xl overflow-hidden">
            <div className="p-4 sm:p-5 border-b border-zinc-950/[0.06] dark:border-white/[0.08] flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-zinc-950/[0.05] dark:bg-white/[0.06] text-zinc-800 dark:text-zinc-200 flex items-center justify-center">
                  <Cloud className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-sm sm:text-base font-bold text-zinc-950 dark:text-white">
                    คลังโปรเจกต์ & ซิงค์ข้ามอุปกรณ์ (คอม ⇄ iPhone)
                  </h2>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">
                    ข้อมูลและไฟล์ถูกฝังไว้ในเบราว์เซอร์อัตโนมัติ (IndexedDB) รีเฟรชหรือสลับหน้าไม่หาย
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setVaultModalOpen(false)}
                className="w-8 h-8 rounded-lg text-zinc-400 hover:text-zinc-900 dark:hover:text-white flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 sm:p-5 overflow-y-auto space-y-5 custom-scrollbar">
              <div className="p-4 rounded-xl bg-zinc-50 dark:bg-white/[0.03] border border-zinc-950/[0.06] dark:border-white/[0.07] space-y-3">
                <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                  รหัสซิงค์ข้ามอุปกรณ์ (ใช้ชื่อเดียวกันทั้งในคอมและ iPhone):
                </label>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={syncCode}
                    onChange={(e) => setSyncCode(e.target.value)}
                    className="flex-1 px-3.5 py-2 rounded-lg text-sm font-mono font-semibold"
                  />
                  <button
                    type="button"
                    disabled={syncBusy}
                    onClick={async () => {
                      setSyncBusy(true);
                      const r = await syncToCloud();
                      setSyncBusy(false);
                      showToast(r.message, r.success ? "success" : "info");
                    }}
                    className="px-4 py-2 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white dark:bg-white dark:text-zinc-950 text-xs font-semibold cursor-pointer"
                  >
                    ส่งงานขึ้น Cloud
                  </button>
                  <button
                    type="button"
                    disabled={syncBusy}
                    onClick={async () => {
                      setSyncBusy(true);
                      const r = await pullFromCloud(syncCode);
                      setSyncBusy(false);
                      showToast(r.message, r.success ? "success" : "info");
                    }}
                    className="px-4 py-2 rounded-lg bg-white hover:bg-zinc-50 dark:bg-white/[0.08] text-zinc-800 dark:text-white border border-zinc-200 dark:border-white/[0.1] text-xs font-semibold cursor-pointer"
                  >
                    ดึงงานลงเครื่องนี้
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                <h3 className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                  โปรเจกต์ที่บันทึกไว้ ({vaultProjects.length})
                </h3>
                {vaultProjects.length === 0 ? (
                  <div className="p-8 text-center rounded-xl border border-dashed border-zinc-200 dark:border-white/[0.08] text-xs text-zinc-500">
                    ยังไม่มีโปรเจกต์ในคลัง — เมื่อคุณสร้างสคริปต์ในสตูดิโอใดก็ตาม ระบบจะบันทึกให้อัตโนมัติทันที
                  </div>
                ) : (
                  <div className="space-y-2">
                    {vaultProjects.map((proj) => (
                      <div
                        key={proj.id}
                        className="p-3 rounded-xl bg-white dark:bg-white/[0.03] border border-zinc-950/[0.06] dark:border-white/[0.07] flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded bg-zinc-950/[0.05] dark:bg-white/[0.08] text-zinc-700 dark:text-zinc-300">
                              {proj.departmentLabel}
                            </span>
                            <span className="text-xs font-semibold text-zinc-900 dark:text-white truncate">
                              {proj.title}
                            </span>
                          </div>
                          <div className="text-[11px] text-zinc-500 mt-0.5">
                            {proj.payload?.scenes?.length || 0} ช็อต · อัปเดต{" "}
                            {new Date(proj.updatedAt).toLocaleString("th-TH")}
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              loadFromVault(proj);
                              setVaultModalOpen(false);
                            }}
                            className="px-3 py-1.5 rounded-lg bg-zinc-900 text-white dark:bg-white dark:text-zinc-950 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                          >
                            <FolderOpen className="w-3.5 h-3.5" />
                            <span>เปิด</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteFromVault(proj.id)}
                            className="p-1.5 rounded-lg text-zinc-400 hover:text-red-500 cursor-pointer"
                            aria-label="ลบโปรเจกต์"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* iPhone 17 Instant QR Code & PWA Home Screen Guide Modal */}
      {iphoneModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-zinc-950/40 dark:bg-black/65 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in-up"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white/95 dark:bg-[#141418] backdrop-blur-2xl border border-zinc-950/[0.08] dark:border-white/[0.10] rounded-2xl max-w-md w-full shadow-2xl overflow-hidden">
            <div className="p-4 border-b border-zinc-950/[0.06] dark:border-white/[0.08] flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-lg bg-zinc-950/[0.05] dark:bg-white/[0.06] text-zinc-800 dark:text-zinc-200 flex items-center justify-center">
                  <Smartphone className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-zinc-950 dark:text-white">
                    เปิดใช้งานบน iPhone 17 ทันที
                  </h2>
                  <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                    สแกนด้วยกล้อง iPhone เพื่อใช้งานแบบแอปเต็มจอ
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIphoneModalOpen(false)}
                className="w-8 h-8 rounded-lg text-zinc-400 hover:text-zinc-900 dark:hover:text-white flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <div className="flex flex-col items-center text-center gap-3 p-4 rounded-xl bg-zinc-50 dark:bg-white/[0.03] border border-zinc-950/[0.06] dark:border-white/[0.07]">
                <div className="p-3 bg-white rounded-xl shadow-xs border border-zinc-200/80">
                  <img
                    src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&margin=6&data=${encodeURIComponent(lanUrl)}`}
                    alt="QR Code สำหรับเปิดบน iPhone 17"
                    className="w-40 h-40 object-contain"
                  />
                </div>
                <div className="space-y-1">
                  <div className="text-xs font-semibold text-zinc-900 dark:text-white">
                    1. ต่อ Wi-Fi วงเดียวกับคอม แล้วสแกนด้วยกล้อง iPhone 17
                  </div>
                  <div className="text-[11px] text-zinc-500">
                    หรือพิมพ์ลิงก์ด้านล่างใน Safari บนมือถือ:
                  </div>
                </div>
                <div className="flex items-center gap-1.5 w-full">
                  <input
                    type="text"
                    readOnly
                    value={lanUrl}
                    className="flex-1 px-3 py-2 rounded-lg text-xs font-mono font-semibold text-center"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      copyToClipboardSafe(lanUrl);
                      showToast("คัดลอกลิงก์สำหรับมือถือแล้ว", "success");
                    }}
                    className="px-3 py-2 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white dark:bg-white dark:text-zinc-950 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>ก๊อป</span>
                  </button>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-zinc-50 dark:bg-white/[0.03] border border-zinc-950/[0.06] dark:border-white/[0.07] space-y-2">
                <div className="text-xs font-semibold text-zinc-900 dark:text-white">
                  2. วิธีปักหมุดแอป &ldquo;PK Studio&rdquo; ไว้บนหน้าจอโฮม iPhone 17:
                </div>
                <ol className="text-xs text-zinc-600 dark:text-zinc-400 space-y-1 list-decimal list-inside leading-relaxed">
                  <li>เปิดลิงก์ด้านบนใน <strong>Safari</strong> บน iPhone 17</li>
                  <li>แตะปุ่ม <strong>แชร์ (Share)</strong> ที่แถบด้านล่าง</li>
                  <li>เลือก <strong>&ldquo;เพิ่มไปยังหน้าจอโฮม&rdquo; (Add to Home Screen)</strong></li>
                </ol>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
