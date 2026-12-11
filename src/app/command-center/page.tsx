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
  Zap,
  Wrench,
  Download
} from "lucide-react";
import { useHub } from "@/context/HubContext";
import { useToast } from "@/components/ui/ToastProvider";
import { CapabilityBadge } from "@/components/ui/CapabilityBadge";

type CategoryTab = "all" | "work" | "tools" | "business" | "folders" | "finance";

interface BrandFolderItem {
  id: string;
  name: string;
  category: "work" | "business" | "finance";
  driveUrl?: string;
}

const DEFAULT_BRAND_FOLDERS: BrandFolderItem[] = [
  { id: "f-ai", name: "AI_Studio", category: "work" },
  { id: "f-peerer-cloth", name: "PEERER Clothing", category: "business" },
  { id: "f-pp-fishing", name: "PP Fishing", category: "business" },
  { id: "f-lanna", name: "Lanna Lab Records", category: "business" },
  { id: "f-peerer-song", name: "Peerer Song", category: "business" },
  { id: "f-mrmusthave", name: "Mr. Must Have", category: "business" },
  { id: "f-khaofa", name: "ข้าวฟ้าหมูทอด", category: "business" }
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
      driveUrl: newFolderUrl.trim() || undefined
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
      title: "PK Studio Hub (หน้ารวม)",
      desc: "ศูนย์รวมติดตามงานและยอดโพสต์ Facebook · TikTok · YouTube",
      href: "/",
      badge: "web" as const,
      icon: Sparkles
    },
    {
      title: "ShopClip · ปักตะกร้าขายของ",
      desc: "วางสตอรี่บอร์ดขายของ 9:16 & เซ็ตภาพ 4:5 แนบรูปสินค้า ตัด MP4 ในเว็บ",
      href: "/affiliate",
      badge: "web" as const,
      icon: Briefcase
    },
    {
      title: "CineBoard · คิดคอนเทนต์ไว",
      desc: "คิดไอเดียและสคริปต์เร่งด่วน แล้วกดส่งต่อไปยังทุกสตูดิโอได้ทันที",
      href: "/easy",
      badge: "web" as const,
      icon: Zap
    },
    {
      title: "PKFLOW Pro Film Studio",
      desc: "สตูดิโอกำกับหนังสั้น & ซีรีส์หลายตอน เชื่อม Google Flow Tool",
      href: "/short-film",
      badge: "flow" as const,
      icon: Film
    },
    {
      title: "MV Creator Studio",
      desc: "สตูดิโอสร้าง MV เพลง & คาราโอเกะ เชื่อม Google Flow Tool",
      href: "/mv-studio",
      badge: "flow" as const,
      icon: Music
    },
    {
      title: "Commercial Studio",
      desc: "สตูดิโอโฆษณาแบรนด์พรีเมียม + เสียงพากย์ ElevenLabs เชื่อม Flow Tool",
      href: "/commercial",
      badge: "flow" as const,
      icon: Video
    }
  ];

  const TOOLS_SYSTEMS = [
    {
      title: "AutoCut & ซับไทย",
      desc: "ตัดช่วงเงียบอัตโนมัติ ถอดซับไทย และเรนเดอร์ฝังซับลง MP4 ในเว็บ 100%",
      href: "/subtitles",
      badge: "web" as const,
      icon: Scissors
    },
    {
      title: "MediaFetch โหลดคลิป",
      desc: "โหลดคลิปจากลิงก์ TikTok/YouTube/FB และแปลงไฟล์ MP4/MP3",
      href: "/downloader",
      badge: "web" as const,
      icon: Download
    },
    {
      title: "โพสต์อัตโนมัติ MCP",
      desc: "ตั้งเวลาโพสต์และส่งคลิปขึ้น Facebook · TikTok · YouTube ผ่าน Webhook",
      href: "/publisher",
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
    <div className="space-y-6 pb-16">
      {/* Top Unified Command Header + Fast Backup */}
      <section className="pk-glass-card rounded-2xl bg-white dark:bg-[#121215] border border-zinc-950/[0.065] dark:border-white/[0.08] p-5 sm:p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <CapabilityBadge variant="web" size="detail" customLabel="ศูนย์บัญชาการ PC & iPhone 17" />
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-zinc-950/[0.05] dark:bg-white/[0.08] text-zinc-700 dark:text-zinc-300 text-[11px] font-medium">
                <Smartphone className="w-3.5 h-3.5" />
                <span>ใช้งานได้ทุกที่ผ่านเว็บเดียว</span>
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-zinc-950 dark:text-white tracking-tight">
              ศูนย์บัญชาการ
            </h1>
            <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400">
              รวมทุกระบบที่คุณใช้ประจำ แบ่งหมวดหมู่ชัดเจน: การทำงาน · Tools · ธุรกิจ · โฟลเดอร์ · การเงิน
            </p>
          </div>

          {/* 1-Click Fast Backup & Sync */}
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              disabled={backupBusy}
              onClick={handleFastBackup}
              className="min-h-[44px] px-4 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white dark:bg-white dark:hover:bg-zinc-200 dark:text-zinc-950 text-xs font-semibold inline-flex items-center gap-2 cursor-pointer active:scale-[0.98] transition-all"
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
              className="min-h-[44px] px-3.5 rounded-xl bg-white hover:bg-zinc-50 dark:bg-white/[0.06] border border-zinc-200/90 dark:border-white/[0.1] text-zinc-800 dark:text-zinc-200 text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
            >
              <CloudUpload className="w-3.5 h-3.5" />
              <span>ดึงงานเข้ามือถือ</span>
            </button>
          </div>
        </div>

        {/* Mobile-Friendly Scrollable Category Filter Tabs */}
        <div className="flex items-center gap-1.5 p-1 rounded-xl bg-zinc-950/[0.04] dark:bg-white/[0.05] border border-zinc-950/[0.05] dark:border-white/[0.06] overflow-x-auto no-scrollbar">
          {[
            { id: "all" as const, label: "ทั้งหมด", icon: Sparkles },
            { id: "work" as const, label: "การทำงาน", icon: Briefcase },
            { id: "tools" as const, label: "Tools", icon: Wrench },
            { id: "business" as const, label: "ธุรกิจ", icon: Building2 },
            { id: "folders" as const, label: "โฟลเดอร์", icon: FolderOpen },
            { id: "finance" as const, label: "การเงิน", icon: Wallet }
          ].map((tab) => {
            const TabIcon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-all cursor-pointer ${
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
          <h2 className="text-sm font-bold text-zinc-950 dark:text-white flex items-center gap-2">
            <Briefcase className="w-4 h-4 text-zinc-500" />
            <span>1. หมวดการทำงาน (สตูดิโอผลิตสื่อ)</span>
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {WORK_SYSTEMS.map((sys) => {
              const Icon = sys.icon;
              return (
                <Link
                  key={sys.title}
                  href={sys.href}
                  className="pk-glass-card rounded-2xl bg-white dark:bg-[#121215] border border-zinc-950/[0.065] dark:border-white/[0.08] hover:border-zinc-950/20 dark:hover:border-white/20 p-4 flex flex-col justify-between gap-3 transition-all active:scale-[0.99]"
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

      {/* SECTION 2: TOOLS เครื่องมือเสริม (AutoCut, MediaFetch, LINE สติ๊กเกอร์ & โพสต์) */}
      {(activeTab === "all" || activeTab === "tools") && (
        <section className="space-y-3">
          <h2 className="text-sm font-bold text-zinc-950 dark:text-white flex items-center gap-2">
            <Wrench className="w-4 h-4 text-zinc-500" />
            <span>2. หมวด Tools เครื่องมือเสริม</span>
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
            {TOOLS_SYSTEMS.map((tool) => {
              const Icon = tool.icon;
              return (
                <Link
                  key={tool.title}
                  href={tool.href}
                  className="pk-glass-card rounded-2xl bg-white dark:bg-[#121215] border border-zinc-950/[0.065] dark:border-white/[0.08] hover:border-zinc-950/20 dark:hover:border-white/20 p-4 flex flex-col justify-between gap-3 transition-all active:scale-[0.99]"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <div className="w-9 h-9 rounded-lg bg-zinc-950/[0.05] dark:bg-white/[0.06] text-zinc-800 dark:text-zinc-200 flex items-center justify-center">
                        <Icon className="w-4 h-4" />
                      </div>
                      <CapabilityBadge variant={tool.badge} size="compact" />
                    </div>
                    <h3 className="text-sm font-bold text-zinc-950 dark:text-white">{tool.title}</h3>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">{tool.desc}</p>
                  </div>
                  <div className="text-xs font-semibold text-zinc-800 dark:text-zinc-200 inline-flex items-center gap-1 pt-2 border-t border-zinc-950/[0.05] dark:border-white/[0.06]">
                    <span>เปิดเครื่องมือ</span>
                    <span>→</span>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* SECTION 3: ธุรกิจ (BUSINESS BRANDS) */}
      {(activeTab === "all" || activeTab === "business") && (
        <section className="space-y-3">
          <h2 className="text-sm font-bold text-zinc-950 dark:text-white flex items-center gap-2">
            <Building2 className="w-4 h-4 text-zinc-500" />
            <span>3. หมวดธุรกิจ (แบรนด์ & ช่องทางขายของ)</span>
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {folders
              .filter((f) => f.category === "business")
              .map((brand) => (
                <div
                  key={brand.id}
                  className="pk-glass-card rounded-2xl bg-white dark:bg-[#121215] border border-zinc-950/[0.065] dark:border-white/[0.08] p-4 flex flex-col justify-between gap-3"
                >
                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-zinc-950 dark:text-white">{brand.name}</span>
                      <CapabilityBadge variant="web" size="compact" />
                    </div>
                    <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                      พร้อมดึงไฟล์แบรนด์ไปทำคลิปปักตะกร้าหรือโฆษณา
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Link
                      href="/affiliate"
                      className="flex-1 h-8 px-3 rounded-lg bg-zinc-900 text-white dark:bg-white dark:text-zinc-950 text-[11px] font-semibold inline-flex items-center justify-center"
                    >
                      ทำคลิปขายของ →
                    </Link>
                    <button
                      type="button"
                      onClick={() => handlePickFilesForFolder(brand.name)}
                      className="h-8 px-2.5 rounded-lg bg-zinc-100 dark:bg-white/[0.06] text-zinc-700 dark:text-zinc-200 text-[11px] font-medium cursor-pointer"
                    >
                      เลือกไฟล์
                    </button>
                  </div>
                </div>
              ))}
          </div>
        </section>
      )}

      {/* SECTION 4: โฟลเดอร์ (DEDICATED FOLDERS CATEGORY) */}
      {(activeTab === "all" || activeTab === "folders") && (
        <section className="pk-glass-card rounded-2xl bg-white dark:bg-[#121215] border border-zinc-950/[0.065] dark:border-white/[0.08] p-5 sm:p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-zinc-950/[0.06] dark:border-white/[0.07] pb-3.5">
            <div>
              <h2 className="text-sm sm:text-base font-bold text-zinc-950 dark:text-white flex items-center gap-2">
                <FolderOpen className="w-4 h-4 text-amber-500" />
                <span>4. หมวดโฟลเดอร์ (ทางด่วนเลือกไฟล์แบรนด์ & คลังงาน)</span>
              </h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                กดเลือกไฟล์จากโฟลเดอร์เพื่อใช้งานในเว็บ หรือกด <strong>+ เพิ่มโฟลเดอร์ใหม่</strong> ได้ทั้งคอมและมือถือ
              </p>
            </div>

            <button
              type="button"
              onClick={() => setShowAddFolder(!showAddFolder)}
              className="min-h-[40px] px-3.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white dark:bg-white dark:text-zinc-950 text-xs font-semibold inline-flex items-center gap-1.5 self-start cursor-pointer"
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
                  className="w-full min-h-[40px] rounded-lg bg-zinc-900 text-white dark:bg-white dark:text-zinc-950 text-xs font-semibold cursor-pointer"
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
                    className="text-zinc-400 hover:text-red-500 cursor-pointer p-1"
                    title="ลบโฟลเดอร์"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handlePickFilesForFolder(folder.name)}
                    className="flex-1 min-h-[38px] px-2.5 rounded-lg bg-white hover:bg-zinc-100 dark:bg-white/[0.06] dark:hover:bg-white/[0.10] border border-zinc-200 dark:border-white/[0.1] text-zinc-800 dark:text-zinc-200 text-[11px] font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <FileUp className="w-3 h-3" />
                    <span>เลือกไฟล์ทำงาน</span>
                  </button>
                  {folder.driveUrl && (
                    <a
                      href={folder.driveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="min-h-[38px] px-2.5 rounded-lg bg-zinc-900 text-white dark:bg-white dark:text-zinc-950 text-[11px] font-medium inline-flex items-center justify-center"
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

      {/* SECTION 5: การเงิน (FINANCE) */}
      {(activeTab === "all" || activeTab === "finance") && (
        <section className="space-y-3">
          <h2 className="text-sm font-bold text-zinc-950 dark:text-white flex items-center gap-2">
            <Wallet className="w-4 h-4 text-zinc-500" />
            <span>5. หมวดการเงิน (Finance & Cashflow OS)</span>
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
                  className="min-h-[40px] px-4 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white dark:bg-white dark:text-zinc-950 text-xs font-semibold inline-flex items-center justify-center gap-1.5 self-start"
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
