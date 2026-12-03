"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Menu,
  Sparkles,
  Subtitles,
  Download,
  Film,
  Music,
  ShoppingBag,
  Video,
  Wand2,
  Sun,
  Moon,
  Cloud,
  FolderOpen,
  Trash2,
  X,
  CheckCircle2,
  ArrowRight,
  ExternalLink,
  Smartphone,
  Copy
} from "lucide-react";
import { useHub } from "@/context/HubContext";
import { useToast } from "@/components/ui/ToastProvider";
import { AICommandBar } from "@/components/ui/AICommandBar";
import { copyToClipboardSafe } from "@/lib/flow-bridge";
import { PKStudioLogo } from "@/components/ui/PKStudioLogo";

interface WorkspaceHeaderProps {
  onOpenMobile?: () => void;
}

const STUDIO_QUICK_TABS = [
  { id: "overview", label: "🏠 แดชบอร์ดรวม", href: "/", icon: Sparkles },
  { id: "brain", label: "🧠 คิดคอนเทนต์", href: "/brain", icon: Sparkles },
  { id: "affiliate", label: "🛒 ShopClip ปักตะกร้า", href: "/affiliate", icon: ShoppingBag },
  { id: "short-film", label: "🎬 CineSeries หนังสั้น", href: "/short-film", icon: Film },
  { id: "mv-studio", label: "🎵 BeatVerse ทำ MV", href: "/mv-studio", icon: Music },
  { id: "commercial", label: "📺 AdMaster โฆษณา", href: "/commercial", icon: Video },
  { id: "subtitles", label: "🧰 AutoCut ทำซับ", href: "/subtitles", icon: Subtitles },
  { id: "downloader", label: "🧰 MediaFetch โหลดคลิป", href: "/downloader", icon: Download },
  { id: "publisher", label: "📲 โพสต์โซเชียล (MCP)", href: "/publisher", icon: Wand2 }
];

export const WorkspaceHeader: React.FC<WorkspaceHeaderProps> = ({ onOpenMobile }) => {
  const pathname = usePathname();
  const {
    activeHandoff,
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
  const [lanUrl, setLanUrl] = useState("http://192.168.1.83:3000");
  const [flowMenuOpen, setFlowMenuOpen] = useState(false);
  const [syncBusy, setSyncBusy] = useState(false);

  useEffect(() => {
    fetch("/api/system/network")
      .then((r) => r.json())
      .then((d) => {
        if (d?.lanUrl) setLanUrl(d.lanUrl);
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
      <header className="sticky top-0 z-30 w-full bg-white/68 dark:bg-[#090C13]/92 backdrop-blur-2xl backdrop-saturate-180 border-b border-white/90 dark:border-slate-800 shadow-[0_6px_26px_-8px_rgba(15,23,42,0.06),inset_0_-1px_0_rgba(203,213,225,0.65)] dark:shadow-none pt-[env(safe-area-inset-top)] transition-colors">
        <div className="h-14 px-3 sm:px-5 flex items-center justify-between gap-2">
          {/* Left: Mobile Menu + PK Studio Mobile Logo + Scrollable Quick Studio Switcher */}
          <div className="flex items-center gap-2 min-w-0 flex-1">
            {onOpenMobile && (
              <button
                type="button"
                onClick={onOpenMobile}
                className="lg:hidden w-10 h-10 flex items-center justify-center text-slate-900 dark:text-white rounded-xl bg-white/80 dark:bg-slate-800 border border-white dark:border-slate-700 shadow-2xs shrink-0 cursor-pointer"
                aria-label="เปิดเมนู"
              >
                <Menu className="w-5 h-5" />
              </button>
            )}

            <Link href="/" className="lg:hidden flex items-center gap-1.5 shrink-0 pr-1">
              <PKStudioLogo size={32} />
            </Link>

            {/* Quick Studio Switcher Bar */}
            <div className="flex items-center gap-1 overflow-x-auto no-scrollbar py-1">
              {STUDIO_QUICK_TABS.map((tab) => {
                const isActive = pathname === tab.href;
                return (
                  <Link
                    key={tab.id}
                    href={tab.href}
                    className={`px-3 py-1.5 rounded-xl text-xs font-extrabold whitespace-nowrap transition-all shrink-0 ${
                      isActive
                        ? "bg-amber-400 text-slate-950 shadow-sm"
                        : "text-slate-700 dark:text-slate-200 hover:bg-white/80 dark:hover:bg-slate-800 hover:text-slate-950 dark:hover:text-white"
                    }`}
                  >
                    {tab.label}
                  </Link>
                );
              })}
            </div>
          </div>

          {/* Right: iPhone 17 Connect, Project Vault, Theme Toggle, Google Flow */}
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setIphoneModalOpen(true)}
              className="h-9 px-2.5 sm:px-3 rounded-xl bg-white/75 hover:bg-white dark:bg-cyan-950/60 border border-cyan-200/80 dark:border-cyan-800 text-cyan-800 dark:text-cyan-300 shadow-2xs dark:shadow-none text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              title="สแกน QR Code เปิดบน iPhone 17 & ติดตั้งแอปลงจอมือถือ"
            >
              <Smartphone className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden sm:inline">iPhone 17</span>
            </button>

            <button
              type="button"
              onClick={() => setVaultModalOpen(true)}
              className="h-9 px-3 rounded-xl bg-white/75 hover:bg-white dark:bg-emerald-950/60 border border-emerald-200/80 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 shadow-2xs dark:shadow-none text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              title="คลังโปรเจกต์ที่บันทึกไว้ & ซิงค์ข้ามเครื่อง"
            >
              <Cloud className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden sm:inline">คลังงาน ({vaultProjects.length})</span>
              <span className="sm:hidden">{vaultProjects.length}</span>
            </button>

            <button
              type="button"
              onClick={() => setDarkMode(!darkMode)}
              className="h-9 px-2.5 sm:px-3 rounded-xl bg-white/85 hover:bg-white dark:bg-slate-800 dark:hover:bg-slate-700 border border-amber-300/80 dark:border-slate-700 text-slate-900 dark:text-amber-300 shadow-2xs dark:shadow-none text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer transition-all"
              title="สลับโหมดสว่าง Crystal Glass / โหมดมืด Obsidian"
            >
              {darkMode ? (
                <>
                  <Sun className="w-4 h-4 text-amber-300 shrink-0" />
                  <span className="hidden xl:inline">Glass ขาว</span>
                </>
              ) : (
                <>
                  <Moon className="w-4 h-4 text-amber-600 shrink-0" />
                  <span className="hidden xl:inline">Obsidian ดำ</span>
                </>
              )}
            </button>

            <div className="relative">
              <button
                type="button"
                onClick={() => setFlowMenuOpen((prev) => !prev)}
                className="hidden md:inline-flex h-9 items-center gap-1.5 px-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-extrabold cursor-pointer shadow-2xs"
              >
                <span>⚡ 3 Flow Tools ของคุณ ▾</span>
              </button>
              {flowMenuOpen && (
                <div
                  onMouseLeave={() => setFlowMenuOpen(false)}
                  className="absolute right-0 mt-2 w-72 rounded-2xl bg-white/90 dark:bg-slate-900 backdrop-blur-2xl text-slate-900 dark:text-white border border-white dark:border-slate-700 shadow-2xl p-2 z-50 space-y-1"
                >
                  <div className="px-2.5 py-1 text-[10px] font-mono font-bold text-amber-700 dark:text-amber-300 uppercase">
                    เปิดเครื่องมือ Google Flow ของคุณโดยตรง
                  </div>
                  <a
                    href="https://flow.google.com/shared/tool/e287b612-e1d2-4024-9221-468fcea13966"
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setFlowMenuOpen(false)}
                    className="flex items-center justify-between px-3 py-2 rounded-xl hover:bg-emerald-500/15 dark:hover:bg-emerald-600/25 text-xs font-bold text-emerald-800 dark:text-emerald-300"
                  >
                    <span>📺 AdMaster & ShopClip (โฆษณา/ขายของ)</span>
                    <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                  </a>
                  <a
                    href="https://flow.google.com/shared/tool/3cbb96ad-8d63-405b-96c4-3d40040f8a8a"
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setFlowMenuOpen(false)}
                    className="flex items-center justify-between px-3 py-2 rounded-xl hover:bg-amber-500/15 dark:hover:bg-amber-500/25 text-xs font-bold text-amber-800 dark:text-amber-300"
                  >
                    <span>🎬 CineSeries Studio (หนังสั้นหลาย EP)</span>
                    <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                  </a>
                  <a
                    href="https://flow.google.com/shared/tool/d6ef1022-b025-462c-98ef-9ee102fa4fb7"
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setFlowMenuOpen(false)}
                    className="flex items-center justify-between px-3 py-2 rounded-xl hover:bg-purple-500/15 dark:hover:bg-purple-500/25 text-xs font-bold text-purple-800 dark:text-purple-300"
                  >
                    <span>🎵 BeatVerse Studio (ทำ MV เพลง)</span>
                    <ExternalLink className="w-3.5 h-3.5 shrink-0" />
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
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-2xl max-w-2xl w-full max-h-[85dvh] flex flex-col shadow-2xl overflow-hidden">
            <div className="p-4 sm:p-5 border-b border-slate-200 dark:border-zinc-800 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center">
                  <Cloud className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                    คลังโปรเจกต์ที่ฝังไว้ในระบบ & ซิงค์ข้ามเครื่อง (คอม ⇄ iPhone)
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-zinc-400">
                    งานและไฟล์ที่อัปโหลดถูกฝังในเบราว์เซอร์อัตโนมัติ (IndexedDB) สลับหน้าหรือรีเฟรชไม่หาย
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setVaultModalOpen(false)}
                className="w-9 h-9 rounded-xl text-slate-400 hover:text-slate-700 flex items-center justify-center"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 sm:p-5 overflow-y-auto space-y-5 custom-scrollbar">
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-zinc-800/70 border border-slate-200 dark:border-zinc-700 space-y-3">
                <label className="block text-xs font-bold text-slate-800 dark:text-zinc-200">
                  รหัสซิงค์ข้ามอุปกรณ์ (ตั้งชื่อเดียวกันทั้งในคอมและ iPhone):
                </label>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={syncCode}
                    onChange={(e) => setSyncCode(e.target.value)}
                    className="flex-1 px-3.5 py-2 rounded-xl bg-white dark:bg-zinc-900 border border-slate-300 dark:border-zinc-700 text-sm font-mono font-bold"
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
                    className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer"
                  >
                    ☁️ ส่งงานขึ้น Cloud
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
                    className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold cursor-pointer"
                  >
                    📲 ดึงงานลงเครื่องนี้
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  รายการโปรเจกต์ที่บันทึกไว้ ({vaultProjects.length})
                </h3>
                {vaultProjects.length === 0 ? (
                  <div className="p-6 text-center rounded-xl border border-dashed border-slate-200 dark:border-zinc-800 text-xs text-slate-500">
                    ยังไม่มีโปรเจกต์ที่บันทึกไว้ — เมื่อคุณเริ่มทำงานในแอพใดก็ตาม ระบบจะบันทึกให้อัตโนมัติทันที
                  </div>
                ) : (
                  <div className="space-y-2">
                    {vaultProjects.map((proj) => (
                      <div
                        key={proj.id}
                        className="p-3 rounded-xl bg-white dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300">
                              {proj.departmentLabel}
                            </span>
                            <span className="text-xs font-bold text-slate-900 dark:text-white truncate">
                              {proj.title}
                            </span>
                          </div>
                          <div className="text-[11px] text-slate-500 mt-0.5">
                            {proj.payload?.scenes?.length || 0} ฉาก · อัปเดต{" "}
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
                            className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                          >
                            <FolderOpen className="w-3.5 h-3.5" />
                            <span>เปิดทำต่อ</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteFromVault(proj.id)}
                            className="p-2 text-slate-400 hover:text-red-600 rounded-lg cursor-pointer"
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

      {/* iPhone 17 Instant QR Code & PWA Native App Guide Modal */}
      {iphoneModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-2xl max-w-lg w-full max-h-[88dvh] flex flex-col shadow-2xl overflow-hidden">
            <div className="p-4 sm:p-5 border-b border-slate-200 dark:border-zinc-800 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-cyan-500/15 text-cyan-600 dark:text-cyan-400 flex items-center justify-center">
                  <Smartphone className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                    เปิดใช้งานบน iPhone 17 (แบบแอปเต็มจอ Native PWA)
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-zinc-400">
                    รองรับ Dynamic Island, Safe-Area ด้านล่าง และอัปโหลดคลิป .MOV จากคลังรูป iPhone
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIphoneModalOpen(false)}
                className="w-9 h-9 rounded-xl text-slate-400 hover:text-slate-700 flex items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto space-y-4 custom-scrollbar">
              {/* Instant Scannable QR Code for iPhone 17 Camera */}
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-zinc-800/80 border border-slate-200 dark:border-zinc-700 flex flex-col items-center text-center gap-3">
                <div className="text-xs font-extrabold text-slate-800 dark:text-zinc-100">
                  1. เปิดกล้อง iPhone 17 สแกน QR นี้ได้เลย (ต่อ Wi-Fi วงเดียวกับคอม)
                </div>
                <div className="p-3 bg-white rounded-2xl border border-slate-200 shadow-xs">
                  <img
                    src={`https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(lanUrl)}`}
                    alt="iPhone 17 QR Code"
                    width={170}
                    height={170}
                    className="rounded-lg block"
                  />
                </div>
                <div className="flex items-center gap-2 w-full">
                  <input
                    type="text"
                    readOnly
                    value={lanUrl}
                    className="flex-1 px-3 py-2 rounded-xl bg-white dark:bg-zinc-900 border border-slate-300 dark:border-zinc-700 text-xs font-mono font-bold text-center"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      copyToClipboardSafe(lanUrl);
                      showToast("คัดลอกลิงก์เข้ามือถือแล้ว!", "success");
                    }}
                    className="px-3.5 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-700 text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>ก๊อปลิงก์</span>
                  </button>
                </div>
              </div>

              {/* 3 Steps to Add to iPhone 17 Home Screen */}
              <div className="p-4 rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/70 space-y-2">
                <div className="text-xs font-extrabold text-emerald-900 dark:text-emerald-300">
                  2. วิธีติดตั้งเป็นไอคอนแอป &ldquo;PK Studio&rdquo; บนหน้าจอโฮม iPhone 17:
                </div>
                <ol className="text-xs text-slate-700 dark:text-zinc-300 space-y-1.5 list-decimal list-inside leading-relaxed">
                  <li>เปิดลิงก์ด้านบนใน <strong>Safari</strong> บน iPhone 17</li>
                  <li>แตะปุ่ม <strong>แชร์ (Share ⬆️)</strong> ที่แถบด้านล่างของ Safari</li>
                  <li>เลือก <strong>&ldquo;เพิ่มไปยังหน้าจอโฮม&rdquo; (Add to Home Screen)</strong> แล้วกด <strong>เพิ่ม</strong></li>
                </ol>
                <p className="text-[11px] text-emerald-800 dark:text-emerald-400 font-semibold pt-1">
                  ✓ เปิดใช้งานแบบเต็มจอไร้แถบ URL เหมือนแอป Lative Studio ทุกประการ!
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
