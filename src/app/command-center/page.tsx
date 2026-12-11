"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import {
  Briefcase,
  Building2,
  Wallet,
  FolderPlus,
  FolderOpen,
  ExternalLink,
  CloudUpload,
  Download,
  CheckCircle2,
  Trash2,
  FileUp,
  Sparkles,
  Film,
  Music,
  Video,
  Scissors,
  Bot,
  Smartphone,
  Zap
} from "lucide-react";
import { useHub } from "@/context/HubContext";
import { useToast } from "@/components/ui/ToastProvider";
import { CapabilityBadge } from "@/components/ui/CapabilityBadge";

type CategoryTab = "all" | "work" | "business" | "finance";

interface BrandFolderItem {
  id: string;
  name: string;
  category: "work" | "business" | "finance";
  driveUrl?: string;
  localPathHint?: string;
  selectedFilesCount?: number;
}

const DEFAULT_BRAND_FOLDERS: BrandFolderItem[] = [
  { id: "f-ai", name: "AI_Studio", category: "work", localPathHint: "G:\\My Drive\\AI_Studio" },
  { id: "f-peerer-cloth", name: "PEERER Clothing", category: "business", localPathHint: "G:\\My Drive\\PEERER Clothing" },
  { id: "f-pp-fishing", name: "PP Fishing", category: "business", localPathHint: "G:\\My Drive\\PP Fishing" },
  { id: "f-lanna", name: "Lanna Lab Records", category: "business", localPathHint: "G:\\My Drive\\Lanna Lab Records" },
  { id: "f-peerer-song", name: "Peerer Song", category: "business", localPathHint: "G:\\My Drive\\Peerer Song" },
  { id: "f-mrmusthave", name: "Mr. Must Have", category: "business", localPathHint: "G:\\My Drive\\Mr. Must Have" },
  { id: "f-khaofa", name: "ข้าวฟ้าหมูทอด", category: "business", localPathHint: "G:\\My Drive\\ข้าวฟ้าหมูทอด" }
];

const FOLDER_STORAGE_KEY = "pk_studio_brand_folders_v1";

export default function CommandCenterPage() {
  const { vaultProjects, exportVaultJson, syncToCloud, pullFromCloud } = useHub();
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState<CategoryTab>("all");
  const [folders, setFolders] = useState<BrandFolderItem[]>(DEFAULT_BRAND_FOLDERS);
  const [newFolderName, setNewFolderName] = useState("");
  const [newFolderCategory, setNewFolderCategory] = useState<"work" | "business" | "finance">("business");
  const [newFolderUrl, setNewFolderUrl] = useState("");
  const [showAddFolder, setShowAddFolder] = useState(false);

  const [selectedWorkFiles, setSelectedWorkFiles] = useState<Array<{ folderName: string; fileName: string; sizeKB: number }>>([]);
  const [backupBusy, setBackupBusy] = useState(false);
  const [lastBackupMs, setLastBackupMs] = useState<number | null>(null);
  const filePickerRef = useRef<HTMLInputElement | null>(null);
  const [pickingForFolder, setPickingForFolder] = useState<string>("AI_Studio");

  useEffect(() => {
    try {
      const saved = localStorage.getItem(FOLDER_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setFolders(parsed);
        }
      }
    } catch {}
  }, []);

  const persistFolders = (next: BrandFolderItem[]) => {
    setFolders(next);
    try {
      localStorage.setItem(FOLDER_STORAGE_KEY, JSON.stringify(next));
    } catch {}
  };

  const handleAddFolder = () => {
    const clean = newFolderName.trim();
    if (!clean) {
      showToast("กรุณาพิมพ์ชื่อโฟลเดอร์หรือแบรนด์ก่อน", "info");
      return;
    }
    const item: BrandFolderItem = {
      id: `f-${Date.now()}`,
      name: clean,
      category: newFolderCategory,
      driveUrl: newFolderUrl.trim() || undefined,
      localPathHint: `G:\\My Drive\\${clean}`
    };
    persistFolders([...folders, item]);
    setNewFolderName("");
    setNewFolderUrl("");
    setShowAddFolder(false);
    showToast(`เพิ่มโฟลเดอร์ "${clean}" เรียบร้อยแล้ว!`, "success");
  };

  const handleDeleteFolder = (id: string) => {
    persistFolders(folders.filter((f) => f.id !== id));
    showToast("ลบโฟลเดอร์ออกจากทางด่วนแล้ว", "info");
  };

  const handlePickFilesForFolder = (folderName: string) => {
    setPickingForFolder(folderName);
    filePickerRef.current?.click();
  };

  const handleFilesSelected = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    const mapped = files.map((f) => ({
      folderName: pickingForFolder,
      fileName: f.name,
      sizeKB: Math.max(1, Math.round(f.size / 1024))
    }));
    setSelectedWorkFiles((prev) => [...mapped, ...prev].slice(0, 20));
    showToast(`เลือกไฟล์จาก "${pickingForFolder}" จำนวน ${files.length} ไฟล์พร้อมทำงานแล้ว`, "success");
    e.target.value = "";
  };

  const handleFastBackup = async () => {
    const t0 = performance.now();
    setBackupBusy(true);
    try {
      exportVaultJson();
      const res = await syncToCloud();
      const elapsed = Math.round(performance.now() - t0);
      setLastBackupMs(elapsed);
      showToast(
        res.success
          ? `สำรองข้อมูลเสร็จใน ${elapsed} ms (โหลดไฟล์ + ซิงค์ Cloud เรียบร้อย)`
          : `บันทึกไฟล์สำรองลงเครื่องเสร็จใน ${elapsed} ms`,
        "success"
      );
    } finally {
      setBackupBusy(false);
    }
  };

  const WORK_SYSTEMS = [
    {
      title: "PK Studio Hub (เว็บหลัก)",
      desc: "ศูนย์รวมคิดบท เจนภาพ พากย์เสียง ตัดซับ และเรนเดอร์ MP4 ใช้ได้ทั้ง PC และ iPhone 17",
      href: "/",
      isExternal: false,
      badge: "web" as const,
      icon: Sparkles
    },
    {
      title: "PKFLOW Pro Film Studio",
      desc: "สตูดิโอกำกับหนังสั้น & ซีรีส์หลายตอน เชื่อม Google Flow Tool",
      href: "/short-film",
      isExternal: false,
      badge: "flow" as const,
      icon: Film
    },
    {
      title: "MV Creator Studio",
      desc: "สตูดิโอสร้าง MV เพลง & คาราโอเกะ เชื่อม Google Flow Tool",
      href: "/mv-studio",
      isExternal: false,
      badge: "flow" as const,
      icon: Music
    },
    {
      title: "Commercial Studio",
      desc: "สตูดิโอโฆษณาแบรนด์พรีเมียม + เสียงพากย์ ElevenLabs เชื่อม Flow Tool",
      href: "/commercial",
      isExternal: false,
      badge: "flow" as const,
      icon: Video
    },
    {
      title: "AutoCut & MediaFetch",
      desc: "ตัดช่วงเงียบ ทำซับไทย และโหลดคลิปจากลิงก์โซเชียลในเว็บ 100%",
      href: "/subtitles",
      isExternal: false,
      badge: "web" as const,
      icon: Scissors
    },
    {
      title: "LINE AI Content Studio",
      desc: "ระบบรับคำสั่งตัดคลิปและส่งงานผ่าน LINE OA / Webhook",
      href: "/publisher",
      isExternal: false,
      badge: "web" as const,
      icon: Bot
    }
  ];

  const FINANCE_SYSTEMS = [
    {
      title: "พอร์ตการเงิน PK (Financial OS)",
      desc: "ระบบบริหารความมั่งคั่งและกระแสเงินสด ออนไลน์ 24 ชม. บน Cloudflare Pages เปิดได้ทั้งคอมและ iPhone 17",
      href: "https://pk-financial-os.pages.dev",
      status: "ออนไลน์ 24 ชม."
    }
  ];

  return (
    <div className="space-y-6 pb-14">
      {/* Top Unified Command Header + Fast Backup */}
      <section className="pk-glass-card rounded-2xl bg-white dark:bg-[#121215] border border-zinc-950/[0.065] dark:border-white/[0.08] p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <CapabilityBadge variant="web" size="detail" customLabel="ศูนย์บัญชาการรวม PC & iPhone 17" />
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-zinc-950/[0.05] dark:bg-white/[0.08] text-zinc-700 dark:text-zinc-300 text-[11px] font-medium">
                <Smartphone className="w-3.5 h-3.5" />
                <span>เปิดใช้งานได้ทุกที่ผ่านเว็บเดียว</span>
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-zinc-950 dark:text-white tracking-tight">
              ศูนย์บัญชาการรวม: การทำงาน · ธุรกิจ · การเงิน
            </h1>
            <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400">
              รวมทุกระบบที่คุณใช้ประจำไว้ในหน้าเดียว แบ่งหมวดชัดเจน พร้อมทางด่วนเลือกไฟล์จากโฟลเดอร์แบรนด์และสำรองข้อมูลความเร็วสูง
            </p>
          </div>

          {/* 1-Click Fast Backup & Sync */}
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              disabled={backupBusy}
              onClick={handleFastBackup}
              className="h-10 px-4 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white dark:bg-white dark:hover:bg-zinc-200 dark:text-zinc-950 text-xs font-semibold inline-flex items-center gap-2 cursor-pointer active:scale-[0.98] transition-all"
            >
              <Zap className="w-3.5 h-3.5 text-amber-400 dark:text-amber-600" />
              <span>
                {backupBusy
                  ? "กำลังสำรองข้อมูล..."
                  : lastBackupMs
                  ? `สำรองข้อมูลด่วน (${lastBackupMs} ms)`
                  : `สำรองข้อมูลด่วน (${vaultProjects.length} งาน)`}
              </span>
            </button>
            <button
              type="button"
              onClick={async () => {
                const r = await pullFromCloud();
                showToast(r.message, r.success ? "success" : "info");
              }}
              className="h-10 px-3.5 rounded-xl bg-white hover:bg-zinc-50 dark:bg-white/[0.06] border border-zinc-200/90 dark:border-white/[0.1] text-zinc-800 dark:text-zinc-200 text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
            >
              <CloudUpload className="w-3.5 h-3.5" />
              <span>ดึงงานเข้ามือถือ</span>
            </button>
          </div>
        </div>

        {/* Clean Category Filter Tabs */}
        <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-xl bg-zinc-950/[0.04] dark:bg-white/[0.05] border border-zinc-950/[0.05] dark:border-white/[0.06] w-fit">
          {[
            { id: "all" as const, label: "ทั้งหมด", icon: Sparkles },
            { id: "work" as const, label: "การทำงาน (Work)", icon: Briefcase },
            { id: "business" as const, label: "ธุรกิจ & โฟลเดอร์แบรนด์", icon: Building2 },
            { id: "finance" as const, label: "การเงิน (Finance)", icon: Wallet }
          ].map((tab) => {
            const TabIcon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-3 py-1.5 rounded-lg text-xs inline-flex items-center gap-1.5 transition-all cursor-pointer ${
                  active
                    ? "bg-white dark:bg-zinc-800 text-zinc-950 dark:text-white font-semibold shadow-2xs"
                    : "text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white font-medium"
                }`}
              >
                <TabIcon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* SECTION 1: การทำงาน (WORK & PRODUCTION) */}
      {(activeTab === "all" || activeTab === "work") && (
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-zinc-950 dark:text-white flex items-center gap-2">
              <Briefcase className="w-4 h-4 text-zinc-500" />
              <span>1. หมวดการทำงาน (Work & Production Studios)</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {WORK_SYSTEMS.map((sys) => {
              const Icon = sys.icon;
              return (
                <Link
                  key={sys.title}
                  href={sys.href}
                  className="pk-glass-card rounded-2xl bg-white dark:bg-[#121215] border border-zinc-950/[0.065] dark:border-white/[0.08] hover:border-zinc-950/20 dark:hover:border-white/20 p-4 flex flex-col justify-between gap-3 transition-all"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <div className="w-9 h-9 rounded-lg bg-zinc-950/[0.05] dark:bg-white/[0.06] text-zinc-800 dark:text-zinc-200 flex items-center justify-center">
                        <Icon className="w-4 h-4" />
                      </div>
                      <CapabilityBadge variant={sys.badge} size="compact" />
                    </div>
                    <h3 className="text-sm font-bold text-zinc-950 dark:text-white">{sys.title}</h3>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">{sys.desc}</p>
                  </div>
                  <div className="text-xs font-semibold text-zinc-800 dark:text-zinc-200 inline-flex items-center gap-1 pt-2 border-t border-zinc-950/[0.05] dark:border-white/[0.06]">
                    <span>เปิดใช้งาน</span>
                    <span>→</span>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* SECTION 2: ธุรกิจ & ทางด่วนเลือกไฟล์จากโฟลเดอร์แบรนด์ (+ เพิ่มโฟลเดอร์ได้) */}
      {(activeTab === "all" || activeTab === "business") && (
        <section className="pk-glass-card rounded-2xl bg-white dark:bg-[#121215] border border-zinc-950/[0.065] dark:border-white/[0.08] p-5 sm:p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-zinc-950/[0.06] dark:border-white/[0.07] pb-3.5">
            <div>
              <h2 className="text-sm sm:text-base font-bold text-zinc-950 dark:text-white flex items-center gap-2">
                <Building2 className="w-4 h-4 text-zinc-500" />
                <span>2. หมวดธุรกิจ & ทางด่วนเลือกไฟล์โฟลเดอร์แบรนด์ (Google Drive / เครื่อง)</span>
              </h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                กดที่โฟลเดอร์เพื่อเลือกไฟล์ภาพ/วิดีโอเข้าสตูดิโอ หรือกด <strong>+ เพิ่มโฟลเดอร์ใหม่</strong> ได้ทันที
              </p>
            </div>

            <button
              type="button"
              onClick={() => setShowAddFolder(!showAddFolder)}
              className="h-9 px-3.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white dark:bg-white dark:text-zinc-950 text-xs font-semibold inline-flex items-center gap-1.5 self-start cursor-pointer"
            >
              <FolderPlus className="w-3.5 h-3.5" />
              <span>+ เพิ่มโฟลเดอร์ใหม่</span>
            </button>
          </div>

          {showAddFolder && (
            <div className="p-4 rounded-xl bg-zinc-50 dark:bg-white/[0.03] border border-zinc-200 dark:border-white/[0.08] grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
              <div className="sm:col-span-4">
                <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                  ชื่อโฟลเดอร์ / แบรนด์ *
                </label>
                <input
                  type="text"
                  value={newFolderName}
                  onChange={(e) => setNewFolderName(e.target.value)}
                  placeholder="เช่น ร้านใหม่, สินค้าตัวใหม่..."
                  className="w-full px-3 py-2 rounded-lg text-xs"
                />
              </div>
              <div className="sm:col-span-3">
                <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                  หมวดหมู่
                </label>
                <select
                  value={newFolderCategory}
                  onChange={(e) => setNewFolderCategory(e.target.value as "work" | "business" | "finance")}
                  className="w-full px-3 py-2 rounded-lg text-xs font-semibold"
                >
                  <option value="business">ธุรกิจ / แบรนด์</option>
                  <option value="work">การทำงาน</option>
                  <option value="finance">การเงิน</option>
                </select>
              </div>
              <div className="sm:col-span-3">
                <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                  ลิงก์ Google Drive (ถ้ามี)
                </label>
                <input
                  type="url"
                  value={newFolderUrl}
                  onChange={(e) => setNewFolderUrl(e.target.value)}
                  placeholder="https://drive.google.com/..."
                  className="w-full px-3 py-2 rounded-lg text-xs"
                />
              </div>
              <div className="sm:col-span-2">
                <button
                  type="button"
                  onClick={handleAddFolder}
                  className="w-full h-9 rounded-lg bg-zinc-900 text-white dark:bg-white dark:text-zinc-950 text-xs font-semibold cursor-pointer"
                >
                  บันทึกโฟลเดอร์
                </button>
              </div>
            </div>
          )}

          <input
            ref={filePickerRef}
            type="file"
            multiple
            accept="image/*,video/*,audio/*"
            onChange={handleFilesSelected}
            className="hidden"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
            {folders.map((folder) => (
              <div
                key={folder.id}
                className="p-3.5 rounded-xl bg-zinc-50/75 dark:bg-white/[0.03] border border-zinc-950/[0.065] dark:border-white/[0.08] flex flex-col justify-between gap-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <FolderOpen className="w-4 h-4 text-amber-500 shrink-0" />
                    <span className="text-xs font-bold text-zinc-950 dark:text-white truncate">
                      {folder.name}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteFolder(folder.id)}
                    className="text-zinc-400 hover:text-red-500 cursor-pointer"
                    title="ลบโฟลเดอร์"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handlePickFilesForFolder(folder.name)}
                    className="flex-1 h-8 px-2.5 rounded-lg bg-white hover:bg-zinc-100 dark:bg-white/[0.06] dark:hover:bg-white/[0.10] border border-zinc-200 dark:border-white/[0.1] text-zinc-800 dark:text-zinc-200 text-[11px] font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <FileUp className="w-3 h-3" />
                    <span>เลือกไฟล์ทำงาน</span>
                  </button>
                  {folder.driveUrl && (
                    <a
                      href={folder.driveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="h-8 px-2.5 rounded-lg bg-zinc-900 text-white dark:bg-white dark:text-zinc-950 text-[11px] font-medium inline-flex items-center justify-center"
                      title="เปิดลิงก์ Google Drive"
                    >
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>

          {selectedWorkFiles.length > 0 && (
            <div className="p-3.5 rounded-xl bg-emerald-500/[0.08] border border-emerald-500/20 space-y-2">
              <div className="text-xs font-semibold text-emerald-800 dark:text-emerald-300 flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>ไฟล์ที่เลือกไว้พร้อมใช้งาน ({selectedWorkFiles.length} ไฟล์)</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {selectedWorkFiles.map((f, i) => (
                  <span
                    key={i}
                    className="text-[11px] px-2.5 py-1 rounded-md bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-white/[0.08] text-zinc-700 dark:text-zinc-300"
                  >
                    [{f.folderName}] {f.fileName} ({f.sizeKB} KB)
                  </span>
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      {/* SECTION 3: การเงิน (FINANCE) */}
      {(activeTab === "all" || activeTab === "finance") && (
        <section className="space-y-3">
          <h2 className="text-sm font-bold text-zinc-950 dark:text-white flex items-center gap-2">
            <Wallet className="w-4 h-4 text-zinc-500" />
            <span>3. หมวดการเงิน (Finance & Cashflow OS)</span>
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {FINANCE_SYSTEMS.map((fin) => (
              <div
                key={fin.title}
                className="pk-glass-card rounded-2xl bg-white dark:bg-[#121215] border border-zinc-950/[0.065] dark:border-white/[0.08] p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 text-[11px] font-medium">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                      <span>{fin.status}</span>
                    </span>
                    <span className="text-[10px] font-mono text-zinc-400">Cloudflare Pages</span>
                  </div>
                  <h3 className="text-base font-bold text-zinc-950 dark:text-white">{fin.title}</h3>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">{fin.desc}</p>
                </div>
                <a
                  href={fin.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="h-9 px-4 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white dark:bg-white dark:text-zinc-950 text-xs font-semibold inline-flex items-center justify-center gap-1.5 self-start"
                >
                  <span>เปิดพอร์ตการเงิน PK</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
