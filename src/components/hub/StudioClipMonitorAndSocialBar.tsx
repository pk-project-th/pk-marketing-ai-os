"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  Film,
  Play,
  Upload,
  Sparkles,
  Send,
  Clock,
  ExternalLink,
  Download,
  RefreshCw,
  FolderOpen,
  Share2,
  Video,
  Check,
  Copy,
  Zap,
  FileJson,
  Wrench
} from "lucide-react";
import { useHub, HubHandoffPayload, VaultProjectItem } from "@/context/HubContext";
import { useToast } from "@/components/ui/ToastProvider";
import { saveStudioState, loadStudioState } from "@/lib/storage/persistent-media";
import {
  VERIFIED_FLOW_TOOLS,
  PRO_FLOW_TOOL_UPGRADE_PROMPTS,
  buildUniversalFlowToolJson,
  buildUniversalMasterDirectiveText,
  copyToClipboardSafe
} from "@/lib/flow-bridge";

interface TimestampComment {
  id: string;
  timeSec: number;
  timeFormatted: string;
  note: string;
  resolved: boolean;
}

interface StudioClipMonitorAndSocialBarProps {
  studioId: "affiliate" | "short-film" | "mv-studio" | "commercial" | "subtitles" | "downloader" | "brain";
  studioName: string;
  currentTitle?: string;
  currentTopic?: string;
  currentAspectRatio?: "9:16" | "16:9" | "4:5";
  currentScenes?: Array<{
    sceneNumber: number;
    title?: string;
    voiceoverThai?: string;
    onScreenText?: string;
    visualPromptEn?: string;
    motionPromptEn?: string;
    cameraAngle?: string;
    actBadge?: string;
    imageUrl?: string;
    videoUrl?: string;
    audioUrl?: string;
    durationSec?: number;
  }>;
  currentVideoUrl?: string;
  onSelectSavedProject?: (proj: VaultProjectItem) => void;
}

const PIPELINE_STEPS = [
  { id: "idea", label: "ไอเดีย" },
  { id: "script", label: "บท" },
  { id: "footage", label: "ภาพ/Flow" },
  { id: "edit", label: "ตัดต่อ" },
  { id: "ready", label: "พร้อมลง" },
  { id: "posted", label: "ลงแล้ว" }
];

function formatSec(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
}

export function StudioClipMonitorAndSocialBar({
  studioId,
  studioName,
  currentTitle = "",
  currentTopic = "",
  currentAspectRatio = "9:16",
  currentScenes = [],
  currentVideoUrl = "",
  onSelectSavedProject
}: StudioClipMonitorAndSocialBarProps) {
  const { vaultProjects, saveToVault } = useHub();
  const { showToast } = useToast();

  // 4 Clean Tabs: History | Flow Bridge (3 Verified Tools) | In-Web Monitor | Social AutoPost
  const [activeTab, setActiveTab] = useState<"history" | "flow" | "monitor" | "social">("history");

  // Rendered or uploaded video inside the web monitor
  const [monitorVideoUrl, setMonitorVideoUrl] = useState<string>(currentVideoUrl);
  const [isRenderingInWeb, setIsRenderingInWeb] = useState(false);
  const [uploadedFootageFiles, setUploadedFootageFiles] = useState<Array<{ name: string; sizeMB: string; dataUrl: string }>>([]);

  // Flow Bridge state
  const [copiedFlowKey, setCopiedFlowKey] = useState<string | null>(null);
  const [showUpgradePromptBox, setShowUpgradePromptBox] = useState(false);
  const flowJsonImportRef = useRef<HTMLInputElement | null>(null);

  // Timestamped comment revision state
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const footageInputRef = useRef<HTMLInputElement | null>(null);
  const [currentTimeSec, setCurrentTimeSec] = useState<number>(0);
  const [commentInput, setCommentInput] = useState<string>("");
  const [comments, setComments] = useState<TimestampComment[]>([]);
  const [pipelineStageIndex, setPipelineStageIndex] = useState<number>(currentScenes.length > 0 ? 2 : 0);

  // Social Auto-Post & MCP state
  const [selectedPlatforms, setSelectedPlatforms] = useState<string[]>(["tiktok", "facebook"]);
  const [postCaption, setPostCaption] = useState<string>("");
  const [postHashtags, setPostHashtags] = useState<string>("#PKStudio #คลิปไวรัล #AIContent");
  const [scheduleTime, setScheduleTime] = useState<string>("");
  const [mcpWebhookUrl, setMcpWebhookUrl] = useState<string>("");
  const [isPostingSocial, setIsPostingSocial] = useState(false);
  const [postedCount, setPostedCount] = useState<number>(0);

  // Determine exact verified Flow Tool for this studio
  const matchedFlowTool =
    studioId === "mv-studio"
      ? VERIFIED_FLOW_TOOLS["mv-studio"]
      : studioId === "short-film"
      ? VERIFIED_FLOW_TOOLS["short-film"]
      : VERIFIED_FLOW_TOOLS.commercial;

  const matchedUpgradeSpec =
    studioId === "mv-studio"
      ? PRO_FLOW_TOOL_UPGRADE_PROMPTS["mv-studio"]
      : studioId === "short-film"
      ? PRO_FLOW_TOOL_UPGRADE_PROMPTS["short-film"]
      : PRO_FLOW_TOOL_UPGRADE_PROMPTS.commercial;

  // Filter clips belonging to this studio
  const studioClips = vaultProjects.filter((p) => {
    if (studioId === "brain") return true;
    const dept = (p.department || "").toLowerCase();
    if (studioId === "affiliate") return dept.includes("affiliate") || dept.includes("shop");
    if (studioId === "short-film") return dept.includes("film") || dept.includes("short");
    if (studioId === "mv-studio") return dept.includes("mv") || dept.includes("song");
    if (studioId === "commercial") return dept.includes("commercial") || dept.includes("ad");
    if (studioId === "subtitles") return dept.includes("sub") || dept.includes("viral");
    return dept === studioId;
  });

  useEffect(() => {
    if (currentVideoUrl) {
      setMonitorVideoUrl(currentVideoUrl);
      setPipelineStageIndex(4);
    } else if (currentScenes.length > 0 && pipelineStageIndex < 2) {
      setPipelineStageIndex(2);
    }
  }, [currentVideoUrl, currentScenes.length, pipelineStageIndex]);

  useEffect(() => {
    if (currentTitle || currentTopic) {
      const voSummary = currentScenes
        .map((s) => s.voiceoverThai)
        .filter(Boolean)
        .slice(0, 3)
        .join(" ");
      setPostCaption(`🔥 ${currentTitle || currentTopic}\n\n${voSummary}`.trim());
    }
  }, [currentTitle, currentTopic, currentScenes]);

  useEffect(() => {
    (async () => {
      const savedMcp = await loadStudioState<string>("nova_mcp_webhook_url");
      if (savedMcp) setMcpWebhookUrl(savedMcp);
      const savedMonitor = await loadStudioState<any>(`monitor_${studioId}`);
      if (savedMonitor) {
        if (savedMonitor.monitorVideoUrl && !currentVideoUrl) setMonitorVideoUrl(savedMonitor.monitorVideoUrl);
        if (savedMonitor.comments) setComments(savedMonitor.comments);
      }
      try {
        const res = await fetch("/api/social/autopost");
        const data = await res.json();
        if (res.ok && typeof data.totalPosted === "number") {
          setPostedCount(data.totalPosted);
        }
      } catch {}
    })();
  }, [studioId, currentVideoUrl]);

  useEffect(() => {
    saveStudioState(`monitor_${studioId}`, {
      monitorVideoUrl,
      comments
    });
  }, [studioId, monitorVideoUrl, comments]);

  // 1-Click Copy Universal Flow JSON + optionally open exact verified Flow Tool URL (Synchronous for iPhone 17 Safari!)
  const handleCopyFlowJsonAndLaunch = (targetUrl?: string, targetToolLabel?: string) => {
    if (currentScenes.length === 0) {
      showToast("กรุณาสร้างสคริปต์/สตอรี่บอร์ดด้านล่างอย่างน้อย 1 ช็อตก่อนส่งไป Flow Tool ครับ", "info");
      return;
    }
    const jsonStr = buildUniversalFlowToolJson({
      studioId,
      title: currentTitle || studioName,
      topic: currentTopic || currentTitle,
      aspectRatio: currentAspectRatio,
      scenes: currentScenes
    });
    copyToClipboardSafe(jsonStr);
    setCopiedFlowKey("json");
    setTimeout(() => setCopiedFlowKey(null), 2500);

    if (targetUrl) {
      window.open(targetUrl, "_blank", "noopener,noreferrer");
      showToast(
        `✅ ก๊อปชุดข้อมูลมาตรฐานแล้ว! กดปุ่ม "📋 วางจาก OS" ในหน้า ${targetToolLabel || matchedFlowTool.name} ได้เลย`,
        "success"
      );
    } else {
      showToast(
        `✅ คัดลอกชุดข้อมูล JSON มาตรฐาน (${currentScenes.length} ช็อต) แล้ว! นำไปกด "📋 วางจาก OS" ใน Flow Tool ได้เลย`,
        "success"
      );
    }
  };

  // 1-Click Download .JSON file for Flow Tool (100% immune to iframe clipboard blocks!)
  const handleDownloadFlowJsonFile = () => {
    if (currentScenes.length === 0) {
      showToast("กรุณาสร้างสคริปต์/สตอรี่บอร์ดด้านล่างก่อนดาวน์โหลดไฟล์ .JSON ครับ", "info");
      return;
    }
    const jsonStr = buildUniversalFlowToolJson({
      studioId,
      title: currentTitle || studioName,
      topic: currentTopic || currentTitle,
      aspectRatio: currentAspectRatio,
      scenes: currentScenes
    });
    const safeName = (currentTitle || studioId || "PK_Studio_Flow")
      .replace(/[^\u0E00-\u0E7Fa-zA-Z0-9_-]+/g, "_")
      .slice(0, 45);
    const blob = new Blob([jsonStr], { type: "application/json;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${safeName}_${currentScenes.length}shots_FlowTool.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(`💾 ดาวน์โหลดไฟล์ .JSON สำเร็จ! กดปุ่ม "📂 โหลด .JSON" ในหน้า Flow Tool ได้เลย`, "success");
  };

  // 1-Click Copy [SHOT 1] Text Directive (for Commercial / CineBoard textareas)
  const handleCopyDirectiveText = () => {
    if (currentScenes.length === 0) {
      showToast("กรุณาสร้างสคริปต์/สตอรี่บอร์ดก่อนคัดลอกครับ", "info");
      return;
    }
    const textDirective = buildUniversalMasterDirectiveText({
      title: currentTitle || studioName,
      aspectRatio: currentAspectRatio,
      scenes: currentScenes
    });
    copyToClipboardSafe(textDirective);
    setCopiedFlowKey("directive");
    setTimeout(() => setCopiedFlowKey(null), 2500);
    showToast(`📝 คัดลอกข้อความ Master Directive ([SHOT 1]..[SHOT ${currentScenes.length}]) แล้ว!`, "success");
  };

  // Import .JSON backup returned from Flow Tool back into Nova Studio
  const handleImportJsonFromFlowTool = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || "{}"));
        const rawScenes = Array.isArray(parsed.scenes) ? parsed.scenes : [];
        if (rawScenes.length === 0) {
          showToast("ไฟล์ JSON นี้ไม่มีรายการฉาก (scenes[])", "error");
          return;
        }
        const importedTitle = parsed.project?.name || file.name.replace(/\.json$/i, "");
        const importedRatio: "9:16" | "16:9" = parsed.aspectRatio === "16:9" ? "16:9" : "9:16";
        const mappedScenes = rawScenes.map((sc: any, idx: number) => ({
          sceneNumber: Number(sc.sceneNumber || sc.scene_number) || idx + 1,
          title: sc.title || sc.actBadge || `ฉากที่ ${idx + 1}`,
          durationSec: Number(sc.duration || sc.duration_sec) || 5,
          timecode: sc.timecode || `00:${String(idx * 5).padStart(2, "0")}`,
          voiceoverThai: String(sc.lyrics || sc.thaiVoiceover || sc.voiceover_text || ""),
          onScreenText: String(sc.onScreenText || sc.popupBadge || sc.lyrics || ""),
          visualPromptEn: String(sc.visualPromptEn || sc.prompt || sc.flow_prompt || ""),
          motionPromptEn: String(sc.motionPromptEn || sc.motionPrompt || sc.cameraBadge || "Smooth 60fps")
        }));

        const newVaultItem = saveToVault({
          id: `flow-return-${Date.now()}`,
          title: importedTitle,
          department: studioId,
          departmentLabel: studioName,
          aspectRatio: importedRatio,
          payload: {
            id: `flow-return-${Date.now()}`,
            title: importedTitle,
            topic: importedTitle,
            aspectRatio: importedRatio,
            hook3Sec: mappedScenes[0]?.voiceoverThai || importedTitle,
            concept: "ซิงค์กลับมาจาก Google Flow Tool",
            fullScriptThai: mappedScenes.map((s: any) => s.voiceoverThai).join(" "),
            scenes: mappedScenes,
            caption: `🔥 ${importedTitle}\n\n${mappedScenes.map((s: any) => s.voiceoverThai).join(" ")}`,
            hashtags: ["#PKStudio", "#GoogleFlow", "#AIContent"],
            sourceDept: studioId,
            updatedAt: new Date().toISOString()
          }
        });

        if (onSelectSavedProject) {
          onSelectSavedProject(newVaultItem);
        }
        showToast(`🔄 ซิงค์โปรเจกต์ "${importedTitle}" (${mappedScenes.length} ฉาก) กลับเข้าเว็บสำเร็จ!`, "success");
      } catch {
        showToast("รูปแบบไฟล์ JSON ไม่ถูกต้อง", "error");
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  const handleUploadMultipleFootage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    files.forEach((f) => {
      const reader = new FileReader();
      reader.onload = () => {
        setUploadedFootageFiles((prev) => [
          ...prev,
          {
            name: f.name,
            sizeMB: `${(f.size / (1024 * 1024)).toFixed(1)} MB`,
            dataUrl: String(reader.result || "")
          }
        ]);
      };
      reader.readAsDataURL(f);
    });
    showToast(`เพิ่มไฟล์ฟุตเทจ ${files.length} ไฟล์เข้าห้องตัดต่อแล้ว!`, "success");
  };

  const handleRenderVideoInWeb = async () => {
    if (currentScenes.length === 0 && uploadedFootageFiles.length === 0) {
      showToast("กรุณาสร้างสคริปต์ฉากด้านล่าง หรืออัปโหลดไฟล์ฟุตเทจก่อนกดตัดคลิปในเว็บครับ", "info");
      return;
    }

    setIsRenderingInWeb(true);
    setActiveTab("monitor");
    try {
      const res = await fetch("/api/video/render-project", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: currentTitle || studioName,
          aspectRatio: currentAspectRatio === "4:5" ? "9:16" : currentAspectRatio,
          scenes: currentScenes,
          uploadedVideoUrls: uploadedFootageFiles.map((f) => f.dataUrl)
        })
      });
      const data = await res.json();
      if (res.ok && data.videoUrl) {
        setMonitorVideoUrl(data.videoUrl);
        setPipelineStageIndex(4);

        if (currentTitle || currentScenes.length > 0) {
          const payload: HubHandoffPayload = {
            id: `${studioId}-${Date.now()}`,
            title: currentTitle || `คลิปใหม่จาก ${studioName}`,
            topic: currentTopic || currentTitle || studioName,
            aspectRatio: currentAspectRatio === "4:5" ? "9:16" : currentAspectRatio,
            hook3Sec: currentScenes[0]?.voiceoverThai || currentTitle || "",
            concept: `ตัดต่อและเรนเดอร์ผ่านจอมอนิเตอร์ ${studioName}`,
            fullScriptThai: currentScenes.map((s) => s.voiceoverThai).join(" "),
            scenes: currentScenes.map((s, idx) => ({
              sceneNumber: s.sceneNumber || idx + 1,
              title: s.title || `ช็อตที่ ${idx + 1}`,
              durationSec: s.durationSec || 3,
              timecode: `00:${String(idx * 3).padStart(2, "0")}`,
              voiceoverThai: s.voiceoverThai || "",
              onScreenText: s.onScreenText || "",
              visualPromptEn: s.visualPromptEn || "",
              motionPromptEn: "Ken Burns 60fps In-Web Cut",
              imageUrl: s.imageUrl,
              videoUrl: data.videoUrl,
              audioUrl: s.audioUrl
            })),
            caption: postCaption || currentTitle || studioName,
            hashtags: postHashtags.split(/\s+/).filter(Boolean),
            sourceDept: studioId,
            updatedAt: new Date().toISOString()
          };
          saveToVault({
            id: payload.id,
            title: payload.title,
            department: studioId,
            departmentLabel: studioName,
            aspectRatio: payload.aspectRatio,
            payload
          });
        }

        showToast(`🎬 ตัดต่อและเรนเดอร์คลิป MP4 ในหน้าเว็บสำเร็จ! เปิดดูในจอมอนิเตอร์ได้เลย`, "success");
      } else {
        showToast(data.error || "ไม่สามารถเรนเดอร์วิดีโอได้", "error");
      }
    } catch {
      showToast("เกิดข้อผิดพลาดในการเรนเดอร์คลิปในหน้าเว็บ", "error");
    } finally {
      setIsRenderingInWeb(false);
    }
  };

  const handleAddTimestampComment = () => {
    if (!commentInput.trim()) return;
    const newItem: TimestampComment = {
      id: `cmt-${Date.now()}`,
      timeSec: currentTimeSec,
      timeFormatted: formatSec(currentTimeSec),
      note: commentInput.trim(),
      resolved: false
    };
    setComments((prev) => [...prev, newItem]);
    setCommentInput("");
    showToast(`ปักหมุดจุดแก้ไขที่วินาที ${newItem.timeFormatted} เรียบร้อย!`, "success");
  };

  const handleTogglePlatform = (plat: string) => {
    setSelectedPlatforms((prev) =>
      prev.includes(plat) ? prev.filter((p) => p !== plat) : [...prev, plat]
    );
  };

  const handleDispatchSocialAutoPost = async () => {
    if (selectedPlatforms.length === 0) {
      showToast("กรุณาเลือกแพลตฟอร์มโซเชียลอย่างน้อย 1 ช่องทาง", "info");
      return;
    }
    setIsPostingSocial(true);
    try {
      if (mcpWebhookUrl) {
        await saveStudioState("nova_mcp_webhook_url", mcpWebhookUrl);
      }
      const res = await fetch("/api/social/autopost", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studioId,
          studioLabel: studioName,
          title: currentTitle || `คลิปจาก ${studioName}`,
          caption: postCaption,
          hashtags: postHashtags.split(/\s+/).filter(Boolean),
          platforms: selectedPlatforms,
          videoUrl: monitorVideoUrl,
          scheduleTime,
          mcpWebhookUrl
        })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setPipelineStageIndex(5);
        setPostedCount(data.totalPosted || postedCount + 1);
        showToast(data.message || "ส่งโพสต์ขึ้นโซเชียลอัตโนมัติเรียบร้อยแล้ว!", "success");
      } else {
        showToast(data.error || "โพสต์ไม่สำเร็จ", "error");
      }
    } catch {
      showToast("เกิดข้อผิดพลาดในการเชื่อมต่อระบบโพสต์อัตโนมัติ", "error");
    } finally {
      setIsPostingSocial(false);
    }
  };

  const showFlowBridgeTab = studioId !== "subtitles" && studioId !== "downloader";

  return (
    <section className="pk-glass-surface rounded-2xl bg-white dark:bg-slate-900 text-slate-900 dark:text-white border border-white/90 dark:border-slate-800 p-4 sm:p-5 shadow-md space-y-4">
      {/* Top Status Header */}
      <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-3.5 border-b border-slate-200/80 dark:border-slate-800 pb-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-500/15 text-cyan-800 dark:bg-cyan-500/20 dark:text-cyan-300 border border-cyan-500/30 text-xs font-extrabold">
              <Film className="w-3.5 h-3.5" />
              สตูดิโอนี้สร้างแล้ว {studioClips.length} คลิป
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300 border border-emerald-500/30 text-xs font-extrabold">
              <Share2 className="w-3.5 h-3.5" />
              โพสต์โซเชียลแล้ว {postedCount} คลิป
            </span>
            {showFlowBridgeTab && (
              <button
                type="button"
                onClick={() => handleCopyFlowJsonAndLaunch(matchedFlowTool.url, matchedFlowTool.name)}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-black transition-all cursor-pointer shadow-xs"
                title="คัดลอกชุดข้อมูลมาตรฐานที่ช่องตรงกับ Flow Tool 100% แล้วเปิดลิงก์ Flow Tool ของคุณทันที"
              >
                <Zap className="w-3.5 h-3.5 fill-current" />
                <span>📋 ก๊อปส่งเข้า {matchedFlowTool.name} ทันที</span>
                <ExternalLink className="w-3 h-3" />
              </button>
            )}
          </div>
          <h2 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white">
            ศูนย์ควบคุมประจำสตูดิโอ: ประวัติคลิป · เชื่อมต่อ Google Flow Tool · จอมอนิเตอร์ตัดคลิปในเว็บ · โพสต์โซเชียล MCP
          </h2>
        </div>

        {/* 4 Mode Switcher Tabs */}
        <div className="flex flex-wrap items-center gap-1.5 bg-slate-100/80 dark:bg-slate-950 backdrop-blur-md p-1.5 rounded-xl border border-slate-200/80 dark:border-slate-800">
          <button
            type="button"
            onClick={() => setActiveTab("history")}
            className={`px-3 py-1.5 rounded-lg text-xs font-extrabold inline-flex items-center gap-1.5 transition-all cursor-pointer ${
              activeTab === "history"
                ? "bg-cyan-500 text-slate-950 shadow-xs"
                : "text-slate-700 hover:text-slate-950 hover:bg-white/70 dark:text-slate-300 dark:hover:text-white dark:hover:bg-transparent"
            }`}
          >
            <FolderOpen className="w-3.5 h-3.5" />
            <span>1. คลิปที่สร้าง ({studioClips.length})</span>
          </button>

          {showFlowBridgeTab && (
            <button
              type="button"
              onClick={() => setActiveTab("flow")}
              className={`px-3 py-1.5 rounded-lg text-xs font-extrabold inline-flex items-center gap-1.5 transition-all cursor-pointer ${
                activeTab === "flow"
                  ? "bg-amber-400 text-slate-950 shadow-xs"
                  : "text-amber-700 hover:text-slate-950 hover:bg-white/70 dark:text-amber-300 dark:hover:text-white dark:hover:bg-transparent"
              }`}
            >
              <Zap className="w-3.5 h-3.5" />
              <span>2. ส่งเข้า Flow Tool (ช่องตรง 100%)</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setActiveTab("monitor")}
            className={`px-3 py-1.5 rounded-lg text-xs font-extrabold inline-flex items-center gap-1.5 transition-all cursor-pointer ${
              activeTab === "monitor"
                ? "bg-cyan-500 text-slate-950 shadow-xs"
                : "text-slate-700 hover:text-slate-950 hover:bg-white/70 dark:text-slate-300 dark:hover:text-white dark:hover:bg-transparent"
            }`}
          >
            <Play className="w-3.5 h-3.5" />
            <span>{showFlowBridgeTab ? "3." : "2."} จอมอนิเตอร์ & ตัดคลิปในเว็บ</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("social")}
            className={`px-3 py-1.5 rounded-lg text-xs font-extrabold inline-flex items-center gap-1.5 transition-all cursor-pointer ${
              activeTab === "social"
                ? "bg-emerald-500 text-slate-950 shadow-xs"
                : "text-slate-700 hover:text-slate-950 hover:bg-white/70 dark:text-slate-300 dark:hover:text-white dark:hover:bg-transparent"
            }`}
          >
            <Send className="w-3.5 h-3.5" />
            <span>{showFlowBridgeTab ? "4." : "3."} โพสต์โซเชียล (MCP)</span>
          </button>
        </div>
      </div>

      {/* Lative-Style 6-Stage Visual Pipeline Tracker */}
      <div className="bg-white/65 dark:bg-slate-950/80 backdrop-blur-md rounded-xl p-3 border border-slate-200/80 dark:border-slate-800/90 shadow-[inset_0_1px_0_rgba(255,255,255,0.9)] dark:shadow-none flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="text-xs font-bold text-slate-600 dark:text-slate-300 flex items-center gap-2">
          <span className="px-2 py-0.5 rounded bg-cyan-500/15 text-cyan-800 dark:bg-slate-800 dark:text-cyan-300 font-mono text-[10px]">
            สถานะคลิปปัจจุบัน
          </span>
          <span className="truncate max-w-[260px] font-extrabold text-slate-900 dark:text-white">
            {currentTitle || "กำลังเตรียมโปรเจกต์ใหม่"} ({currentScenes.length} ช็อต)
          </span>
        </div>

        <div className="flex items-center justify-between sm:justify-end gap-1.5 sm:gap-3 overflow-x-auto pb-1 sm:pb-0">
          {PIPELINE_STEPS.map((step, idx) => {
            const done = idx <= pipelineStageIndex;
            const current = idx === pipelineStageIndex;
            return (
              <button
                key={step.id}
                type="button"
                onClick={() => setPipelineStageIndex(idx)}
                className="flex items-center gap-1.5 shrink-0 cursor-pointer"
              >
                <div
                  className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-extrabold transition-all ${
                    current
                      ? "bg-cyan-500 dark:bg-cyan-400 text-slate-950 ring-4 ring-cyan-500/25"
                      : done
                      ? "bg-emerald-500 text-slate-950"
                      : "bg-slate-200 text-slate-600 dark:bg-slate-800 dark:text-slate-400"
                  }`}
                >
                  {done ? "✓" : idx + 1}
                </div>
                <span
                  className={`text-[11px] font-bold ${
                    current
                      ? "text-cyan-800 dark:text-cyan-300"
                      : done
                      ? "text-emerald-700 dark:text-emerald-300"
                      : "text-slate-500"
                  }`}
                >
                  {step.label}
                </span>
                {idx < PIPELINE_STEPS.length - 1 && (
                  <span className="text-slate-300 dark:text-slate-700 text-xs hidden sm:inline">―</span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* =====================================================================
          TAB 1: ประวัติคลิปที่สร้างแล้วในสตูดิโอนี้ & สรุปเนื้อหาแต่ละคลิป
      ===================================================================== */}
      {activeTab === "history" && (
        <div className="space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <p className="text-xs text-slate-600 dark:text-slate-300">
              รายการคลิปและสตอรี่บอร์ดทั้งหมดที่คุณสร้างใน <strong className="text-cyan-700 dark:text-cyan-300">{studioName}</strong>:
            </p>
            <div className="flex flex-wrap items-center gap-2">
              {showFlowBridgeTab && (
                <button
                  type="button"
                  onClick={() => setActiveTab("flow")}
                  className="min-h-[36px] px-3.5 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer shadow-2xs"
                >
                  <Zap className="w-3.5 h-3.5" />
                  <span>ส่งเข้า Google Flow Tool ของคุณ</span>
                </button>
              )}
              <button
                type="button"
                onClick={handleRenderVideoInWeb}
                disabled={isRenderingInWeb}
                className="min-h-[36px] px-3.5 py-1.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer shadow-2xs"
              >
                {isRenderingInWeb ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>กำลังตัดคลิปในเว็บ...</span>
                  </>
                ) : (
                  <>
                    <Video className="w-3.5 h-3.5" />
                    <span>🎬 ตัดคลิปในหน้าเว็บทันที (ไม่ต้องผ่าน Flow)</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {studioClips.length === 0 ? (
            <div className="p-6 rounded-xl bg-white/60 dark:bg-slate-950/60 border border-dashed border-slate-300 dark:border-slate-800 text-center space-y-1.5">
              <div className="text-xs font-bold text-slate-800 dark:text-slate-300">
                ยังไม่มีประวัติคลิปที่บันทึกในสตูดิโอนี้
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                เมื่อคุณกดสร้างสคริปต์ด้านล่าง ระบบจะบันทึกจำนวนคลิปและสรุปเนื้อหาไว้ที่นี่โดยอัตโนมัติครับ
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {studioClips.slice(0, 9).map((clip, i) => {
                const scCount = clip.payload?.scenes?.length || 0;
                const summary =
                  clip.payload?.hook3Sec ||
                  clip.payload?.fullScriptThai ||
                  clip.payload?.concept ||
                  "ไม่มีคำอธิบายเพิ่มเติม";
                return (
                  <div
                    key={clip.id}
                    className="p-3.5 rounded-xl bg-white/75 dark:bg-slate-950 border border-slate-200/90 dark:border-slate-800 hover:border-cyan-500/70 shadow-2xs dark:shadow-none flex flex-col justify-between gap-3 transition-all"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] font-mono font-extrabold px-2 py-0.5 rounded bg-cyan-500/15 text-cyan-800 dark:bg-cyan-500/20 dark:text-cyan-300">
                          คลิปที่ #{studioClips.length - i} · {scCount} ช็อต ({clip.aspectRatio})
                        </span>
                        <span className="text-[10px] text-emerald-700 dark:text-emerald-400 font-bold">✓ บันทึกแล้ว</span>
                      </div>
                      <h3 className="text-xs font-extrabold text-slate-900 dark:text-white line-clamp-1">
                        {clip.title}
                      </h3>
                      <p className="text-[11px] text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed">
                        <strong className="text-slate-800 dark:text-slate-300">เนื้อหา:</strong> {summary}
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-200/70 dark:border-slate-800/80">
                      {onSelectSavedProject && (
                        <button
                          type="button"
                          onClick={() => onSelectSavedProject(clip)}
                          className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-900 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-white text-[11px] font-bold cursor-pointer"
                        >
                          เปิดดูเนื้อหา
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          if (onSelectSavedProject) onSelectSavedProject(clip);
                          setActiveTab("monitor");
                        }}
                        className="px-2.5 py-1 rounded-lg bg-cyan-500/15 hover:bg-cyan-500 text-cyan-800 dark:bg-cyan-500/20 dark:text-cyan-300 hover:text-slate-950 text-[11px] font-extrabold cursor-pointer"
                      >
                        จอมอนิเตอร์
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setPostCaption(`🔥 ${clip.title}\n\n${summary}`);
                          setActiveTab("social");
                        }}
                        className="px-2.5 py-1 rounded-lg bg-emerald-500/15 hover:bg-emerald-500 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300 hover:text-slate-950 text-[11px] font-extrabold cursor-pointer"
                      >
                        โพสต์คลิปนี้
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* =====================================================================
          TAB 2: สะพานเชื่อม 3 Google Flow Tools ของคุณ (ช่องตรงกัน 100% ไม่งง)
      ===================================================================== */}
      {activeTab === "flow" && showFlowBridgeTab && (
        <div className="space-y-4 bg-white/75 dark:bg-slate-950 rounded-xl border border-amber-400/50 dark:border-amber-500/30 p-4 sm:p-5">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 border-b border-slate-200/80 dark:border-slate-800 pb-3.5">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 text-[11px] font-black uppercase px-2.5 py-0.5 rounded bg-amber-400 text-slate-950">
                <Zap className="w-3.5 h-3.5" />
                <span>UNIVERSAL FLOW BRIDGE · ช่องข้อมูลตรงกับ Flow Tool 100%</span>
              </div>
              <h3 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white">
                ส่งสคริปต์ ({currentScenes.length} ช็อต) เข้าลิงก์ Google Flow Tool ของคุณโดยตรง (ตัดภาษาไทยออกจาก Prompt ภาพให้อัตโนมัติกันภาพเพี้ยน)
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                รองรับทั้งการกดปุ่ม <strong>&ldquo;📋 วางจาก OS&rdquo;</strong>, ปุ่ม <strong>&ldquo;📂 โหลด .JSON&rdquo;</strong> และการวางในช่องข้อความ <strong>`[SHOT 1]`</strong> ในหน้า Flow Tool ของคุณ
              </p>
            </div>

            <button
              type="button"
              onClick={() => setShowUpgradePromptBox(!showUpgradePromptBox)}
              className="min-h-[38px] px-3.5 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-900 dark:bg-slate-800 dark:hover:bg-slate-700 border border-amber-400/60 dark:border-amber-400/40 dark:text-amber-300 text-xs font-extrabold inline-flex items-center gap-1.5 self-start cursor-pointer"
            >
              <Wrench className="w-3.5 h-3.5" />
              <span>{showUpgradePromptBox ? "ซ่อนคำสั่งอัปเกรด Flow Tool" : "🛠️ ก๊อปคำสั่งอัปเกรด Flow Tool ตัวนี้ (Pro)"}</span>
            </button>
          </div>

          {/* Step-by-Step 2-Way Sync Cards */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-3.5">
            {/* Box 1: 1-Click Copy JSON & Open Matched Verified Flow Tool */}
            <div className="p-4 rounded-xl bg-amber-50/75 dark:bg-amber-500/10 border border-amber-300/80 dark:border-amber-400/40 flex flex-col justify-between gap-3">
              <div className="space-y-1.5">
                <span className="text-[10px] font-mono font-black px-2 py-0.5 rounded bg-amber-400 text-slate-950">
                  วิธีที่เร็วที่สุด (1-Click Sync)
                </span>
                <h4 className="text-xs sm:text-sm font-extrabold text-slate-900 dark:text-white">
                  ขาไป: ก๊อปปี้ชุดข้อมูลมาตรฐาน + เปิดลิงก์ Flow Tool ประจำสตูดิโอนี้
                </h4>
                <p className="text-[11px] text-slate-700 dark:text-slate-300 leading-relaxed">
                  กดปุ่มด้านล่าง แล้วพอหน้า Google Flow เปิดขึ้นมา ให้กดปุ่ม <strong>&ldquo;📋 วางจาก OS&rdquo;</strong> ในซ้ายมือของ Flow Tool ได้เลย ทุกฉากและมุมกล้องจะเด้งเข้าช่องตรงเป๊ะ!
                </p>
              </div>

              {studioId === "brain" ? (
                <div className="space-y-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      handleCopyFlowJsonAndLaunch(
                        VERIFIED_FLOW_TOOLS.commercial.url,
                        "AdMaster & ShopClip Flow Tool"
                      )
                    }
                    className="w-full py-2 px-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-black inline-flex items-center justify-between cursor-pointer"
                  >
                    <span>📺 ก๊อป + เปิด AdMaster / ShopClip Flow</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      handleCopyFlowJsonAndLaunch(
                        VERIFIED_FLOW_TOOLS["short-film"].url,
                        "CineSeries Film Flow Tool"
                      )
                    }
                    className="w-full py-2 px-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-black inline-flex items-center justify-between cursor-pointer"
                  >
                    <span>🎬 ก๊อป + เปิด CineSeries Film Flow</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      handleCopyFlowJsonAndLaunch(
                        VERIFIED_FLOW_TOOLS["mv-studio"].url,
                        "BeatVerse MV Flow Tool"
                      )
                    }
                    className="w-full py-2 px-3 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-black inline-flex items-center justify-between cursor-pointer"
                  >
                    <span>🎵 ก๊อป + เปิด BeatVerse MV Flow</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => handleCopyFlowJsonAndLaunch(matchedFlowTool.url, matchedFlowTool.name)}
                  className="w-full min-h-[42px] px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-black inline-flex items-center justify-center gap-2 cursor-pointer shadow-sm"
                >
                  {copiedFlowKey === "json" ? <Check className="w-4 h-4" /> : <Zap className="w-4 h-4 fill-current" />}
                  <span>🚀 ก๊อปข้อมูล + {matchedFlowTool.shortLabel}</span>
                </button>
              )}
            </div>

            {/* Box 2: File .JSON & Text [SHOT 1] Fallback (100% Immune to Browser Clipboard Block) */}
            <div className="p-4 rounded-xl bg-white/80 dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 flex flex-col justify-between gap-3">
              <div className="space-y-1.5">
                <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-cyan-500/15 text-cyan-800 dark:bg-cyan-500/20 dark:text-cyan-300">
                  กรณีเบราว์เซอร์บล็อกการวางอัตโนมัติ
                </span>
                <h4 className="text-xs sm:text-sm font-extrabold text-slate-900 dark:text-white">
                  โหลดไฟล์ `.JSON` หรือก๊อปข้อความ `[SHOT 1]`
                </h4>
                <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
                  หากเบราว์เซอร์ถามสิทธิ์ Clipboard ในกรอบ Google Flow ให้กดดาวน์โหลดไฟล์ `.JSON` ด้านล่าง แล้วกดปุ่ม <strong>&ldquo;📂 โหลด .JSON&rdquo;</strong> ใน Flow Tool แทน (เข้าครบ 100% ไม่มีเพี้ยน)
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={handleDownloadFlowJsonFile}
                  className="min-h-[38px] px-3 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <FileJson className="w-3.5 h-3.5" />
                  <span>💾 โหลดไฟล์ .JSON</span>
                </button>
                <button
                  type="button"
                  onClick={handleCopyDirectiveText}
                  className="min-h-[38px] px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-900 dark:bg-slate-800 dark:hover:bg-slate-700 dark:border-slate-700 dark:text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  {copiedFlowKey === "directive" ? <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>📝 ก๊อป [SHOT 1]</span>
                </button>
              </div>
            </div>

            {/* Box 3: Return Bridge (Flow Tool -> PK Studio) */}
            <div className="p-4 rounded-xl bg-white/80 dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 flex flex-col justify-between gap-3">
              <div className="space-y-1.5">
                <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300">
                  ขากลับ (Flow Tool ➔ PK Studio)
                </span>
                <h4 className="text-xs sm:text-sm font-extrabold text-slate-900 dark:text-white">
                  เจนคลิปใน Flow เสร็จแล้ว ส่งกลับมาตัดซับ & โพสต์อัตโนมัติ
                </h4>
                <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
                  นำไฟล์ `.MP4` ที่รวมจาก Flow Tool เข้าจอมอนิเตอร์เพื่อเช็คงาน/ใส่ซับเด้ง หรืออัปโหลดไฟล์สำรอง `.JSON` จาก Flow Tool เพื่อซิงค์ฉากกลับเข้าคลัง
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab("monitor");
                    setTimeout(() => footageInputRef.current?.click(), 120);
                  }}
                  className="min-h-[38px] px-3 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>📥 ส่งคลิป MP4 เข้าเว็บ</span>
                </button>
                <button
                  type="button"
                  onClick={() => flowJsonImportRef.current?.click()}
                  className="min-h-[38px] px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-900 dark:bg-slate-800 dark:hover:bg-slate-700 dark:border-slate-700 dark:text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <FolderOpen className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                  <span>🔄 ซิงค์ .JSON กลับ</span>
                </button>
                <input
                  ref={flowJsonImportRef}
                  type="file"
                  accept=".json"
                  onChange={handleImportJsonFromFlowTool}
                  className="hidden"
                />
              </div>
            </div>
          </div>

          {/* Expandable Pro Upgrade Prompt Drawer for the User's Exact Flow Tool */}
          {showUpgradePromptBox && (
            <div className="p-4 rounded-xl bg-amber-50/70 dark:bg-[#0B0F17] border border-amber-400/60 dark:border-amber-400/50 space-y-2.5">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                <div>
                  <span className="text-[11px] font-extrabold text-amber-900 dark:text-amber-300">
                    🛠️ คำสั่งอัปเกรด {matchedUpgradeSpec.title} (สำหรับวางในช่องแชทแก้ไขของ Google Flow)
                  </span>
                  <p className="text-[11px] text-slate-600 dark:text-slate-400">
                    ก๊อปปี้ข้อความชุดนี้ไปวางในช่องแชทแก้ไข Tool ของลิงก์ <span className="font-mono text-cyan-700 dark:text-cyan-300">{matchedUpgradeSpec.url}</span> เพื่อแก้บั๊กไฟล์ MP4 เปิดไม่ได้ + เปลี่ยนโทนดำอ่านชัด + เชื่อม PK Studio สมบูรณ์ 100%
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      copyToClipboardSafe(matchedUpgradeSpec.prompt);
                      setCopiedFlowKey("upgrade-prompt");
                      setTimeout(() => setCopiedFlowKey(null), 2500);
                      showToast(`คัดลอกคำสั่งอัปเกรด ${matchedUpgradeSpec.title} แล้ว!`, "success");
                    }}
                    className="px-3.5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-black inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    {copiedFlowKey === "upgrade-prompt" ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>ก๊อปคำสั่งอัปเกรดนี้</span>
                  </button>
                  <a
                    href={matchedUpgradeSpec.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 text-white text-xs font-bold inline-flex items-center gap-1.5"
                  >
                    <span>เปิดหน้าแก้ Tool</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
              <textarea
                readOnly
                rows={6}
                value={matchedUpgradeSpec.prompt}
                className="w-full p-3 rounded-xl bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-800 text-xs font-mono text-slate-800 dark:text-amber-100 leading-relaxed"
              />
            </div>
          )}
        </div>
      )}

      {/* =====================================================================
          TAB 3: จอมอนิเตอร์ตัดต่อคลิปในหน้าเว็บ (In-Web Video Monitor & Footage Dropzone)
      ===================================================================== */}
      {activeTab === "monitor" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-7 bg-white/75 dark:bg-slate-950 rounded-xl border border-slate-200/90 dark:border-slate-800 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="text-xs font-extrabold text-cyan-800 dark:text-cyan-300 flex items-center gap-1.5">
                <Play className="w-4 h-4" />
                <span>จอมอนิเตอร์พรีวิว & สั่งแก้รายวินาที (In-Web Video Monitor)</span>
              </div>
              {monitorVideoUrl && (
                <a
                  href={monitorVideoUrl}
                  download
                  className="px-3 py-1 rounded-lg bg-emerald-500 text-slate-950 text-[11px] font-extrabold inline-flex items-center gap-1"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>ดาวน์โหลด MP4</span>
                </a>
              )}
            </div>

            {monitorVideoUrl ? (
              <div className="rounded-xl overflow-hidden bg-black border border-slate-300 dark:border-slate-800 max-h-[340px] flex items-center justify-center">
                <video
                  ref={videoRef}
                  src={monitorVideoUrl}
                  controls
                  playsInline
                  onTimeUpdate={(e) => setCurrentTimeSec(e.currentTarget.currentTime)}
                  className="max-h-[330px] w-auto object-contain"
                />
              </div>
            ) : (
              <div className="h-52 rounded-xl bg-slate-50/80 dark:bg-slate-900/90 border border-dashed border-slate-300 dark:border-slate-800 flex flex-col items-center justify-center text-center p-4 gap-2">
                <Video className="w-8 h-8 text-cyan-600 dark:text-cyan-400" />
                <div className="text-xs font-extrabold text-slate-900 dark:text-white">
                  ยังไม่มีคลิปวิดีโอในจอมอนิเตอร์
                </div>
                <p className="text-[11px] text-slate-600 dark:text-slate-400 max-w-md">
                  กดปุ่ม <strong>&ldquo;🎬 เรนเดอร์คลิปในหน้าเว็บเลย&rdquo;</strong> ด้านขวามือเพื่อสร้างคลิป MP4 จากสคริปต์ทันที หรืออัปโหลดคลิปที่เจนจาก Google Flow Tool เข้ามาตรวจงานได้เลย
                </p>
              </div>
            )}

            <div className="p-3 rounded-xl bg-slate-50/85 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 space-y-2">
              <div className="text-[11px] text-slate-700 dark:text-slate-300">
                กดเล่นคลิป เจอตรงไหนอยากแก้ พิมพ์ช่องนี้ได้เลย (ระบบล็อกวินาทีให้อัตโนมัติ):
              </div>
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-2 rounded-lg bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 font-mono text-xs font-extrabold text-cyan-800 dark:text-cyan-300 shrink-0">
                  {formatSec(currentTimeSec)}
                </span>
                <input
                  type="text"
                  value={commentInput}
                  onChange={(e) => setCommentInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleAddTimestampComment()}
                  placeholder={`ตรง ${formatSec(currentTimeSec)} อยากให้แก้อะไร... (เช่น เปลี่ยนข้อความซับ, เร่งจังหวะ)`}
                  className="flex-1 px-3 py-2 rounded-lg bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-xs text-slate-900 dark:text-white"
                />
                <button
                  type="button"
                  onClick={handleAddTimestampComment}
                  className="w-9 h-9 rounded-full bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-extrabold inline-flex items-center justify-center shrink-0 cursor-pointer"
                >
                  +
                </button>
              </div>

              {comments.length > 0 && (
                <div className="space-y-1.5 pt-1">
                  {comments.map((c) => (
                    <div
                      key={c.id}
                      className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs"
                    >
                      <div className="flex items-center gap-2">
                        <span className="px-1.5 py-0.5 rounded bg-cyan-500/15 text-cyan-800 dark:bg-cyan-500/20 dark:text-cyan-300 font-mono text-[10px] font-bold">
                          {c.timeFormatted}
                        </span>
                        <span className={c.resolved ? "line-through text-slate-400" : "text-slate-800 dark:text-slate-200"}>
                          {c.note}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setComments((prev) =>
                            prev.map((item) =>
                              item.id === c.id ? { ...item, resolved: !item.resolved } : item
                            )
                          )
                        }
                        className="text-[10px] font-bold text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer"
                      >
                        {c.resolved ? "แก้แล้ว ✓" : "ทำเครื่องหมายว่าแก้แล้ว"}
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="lg:col-span-5 bg-white/75 dark:bg-slate-950 rounded-xl border border-slate-200/90 dark:border-slate-800 p-4 flex flex-col justify-between gap-4">
            <div className="space-y-3">
              <div className="text-xs font-extrabold text-slate-900 dark:text-white">
                💡 เลือกวิธีผลิตคลิปวิดีโอได้ตามต้องการ:
              </div>

              <div className="p-3.5 rounded-xl bg-cyan-50/80 dark:bg-cyan-950/40 border border-cyan-300/80 dark:border-cyan-500/40 space-y-2">
                <div className="text-xs font-extrabold text-cyan-900 dark:text-cyan-300">
                  วิธีที่ 1: เจนภาพ AI + พากย์เสียง + ตัดรวมเป็น MP4 ในหน้าเว็บเลย
                </div>
                <p className="text-[11px] text-slate-700 dark:text-slate-300 leading-relaxed">
                  ใช้ภาพ AI 8K รายช็อต มาใส่กล้อง <strong>Ken Burns 60fps</strong> ผสมเสียงพากย์ไทย เรนเดอร์ด้วย FFmpeg ออกมาดูในจอมอนิเตอร์ด้านซ้ายทันที
                </p>
                <button
                  type="button"
                  disabled={isRenderingInWeb}
                  onClick={handleRenderVideoInWeb}
                  className="w-full min-h-[40px] px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
                >
                  {isRenderingInWeb ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>กำลังเรนเดอร์คลิป MP4 ในหน้าเว็บ...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" />
                      <span>🎬 เรนเดอร์ & ตัดคลิปในหน้าเว็บทันที ({currentScenes.length || uploadedFootageFiles.length} ช็อต)</span>
                    </>
                  )}
                </button>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50/85 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 space-y-2.5">
                <div className="flex items-center justify-between">
                  <div className="text-xs font-extrabold text-slate-900 dark:text-white">
                    วิธีที่ 2: เจนจาก Flow Tool เสร็จแล้ว ➔ ส่งฟุตเทจมาตัดรวมในเว็บ
                  </div>
                  {showFlowBridgeTab && (
                    <a
                      href={matchedFlowTool.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[11px] font-bold text-amber-700 dark:text-amber-300 hover:underline inline-flex items-center gap-1"
                    >
                      <span>เปิด Flow Tool</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => footageInputRef.current?.click()}
                  className="w-full py-2.5 px-3 rounded-xl border border-dashed border-cyan-500/70 bg-white hover:bg-cyan-50/50 text-cyan-800 dark:bg-slate-950 dark:hover:bg-slate-900 dark:text-cyan-300 text-xs font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>+ เพิ่มไฟล์ฟุตเทจจากเครื่อง / Flow (.MP4 / .MOV เลือกได้หลายไฟล์)</span>
                </button>
                <input
                  ref={footageInputRef}
                  type="file"
                  accept="video/*"
                  multiple
                  onChange={handleUploadMultipleFootage}
                  className="hidden"
                />

                {uploadedFootageFiles.length > 0 && (
                  <div className="space-y-1.5 max-h-32 overflow-y-auto">
                    {uploadedFootageFiles.map((f, idx) => (
                      <div
                        key={idx}
                        className="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-[11px]"
                      >
                        <span className="truncate max-w-[180px] text-slate-800 dark:text-slate-200 font-medium">{f.name}</span>
                        <div className="flex items-center gap-2">
                          <span className="text-slate-500 dark:text-slate-400 font-mono">{f.sizeMB}</span>
                          <button
                            type="button"
                            onClick={() =>
                              setUploadedFootageFiles((prev) => prev.filter((_, i) => i !== idx))
                            }
                            className="text-red-500 hover:text-red-600 dark:text-red-400 dark:hover:text-red-300 cursor-pointer"
                          >
                            ✕
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-200/80 dark:border-slate-800">
              <button
                type="button"
                onClick={() => {
                  setPipelineStageIndex(4);
                  setActiveTab("social");
                  showToast("อนุมัติคลิปผ่านแล้ว! พร้อมโพสต์ขึ้นโซเชียล", "success");
                }}
                className="flex-1 min-h-[38px] px-3 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Check className="w-4 h-4" />
                <span>✓ ตรวจผ่าน (ส่งไปหน้าโพสต์โซเชียล)</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          TAB 4: โพสต์โซเชียลอัตโนมัติ (Social Auto-Post & MCP Webhook)
      ===================================================================== */}
      {activeTab === "social" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 bg-white/75 dark:bg-slate-950 rounded-xl border border-slate-200/90 dark:border-slate-800 p-4">
          <div className="lg:col-span-7 space-y-3">
            <div className="text-xs font-extrabold text-emerald-700 dark:text-emerald-400">
              📲 เลือกช่องทางโซเชียลที่ต้องการให้ระบบโพสต์อัตโนมัติ (เลือกได้หลายช่องทางพร้อมกัน)
            </div>
            <div className="flex flex-wrap gap-2">
              {[
                { id: "tiktok", label: "🎵 TikTok ช่องหลัก" },
                { id: "facebook", label: "📘 Facebook Page / Reels" },
                { id: "instagram", label: "📸 Instagram Reels" },
                { id: "youtube", label: "▶️ YouTube Shorts" },
                { id: "line", label: "💬 LINE OA / VOOM" }
              ].map((plat) => {
                const active = selectedPlatforms.includes(plat.id);
                return (
                  <button
                    key={plat.id}
                    type="button"
                    onClick={() => handleTogglePlatform(plat.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border transition-all cursor-pointer ${
                      active
                        ? "bg-emerald-500 text-slate-950 border-emerald-400"
                        : "bg-white/85 text-slate-700 border-slate-300 hover:border-emerald-400 dark:bg-slate-900 dark:text-slate-300 dark:border-slate-800 dark:hover:border-slate-700"
                    }`}
                  >
                    {active ? "✓ " : ""}{plat.label}
                  </button>
                );
              })}
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                แคปชันโพสต์ (ดึงจากสคริปต์ของสตูดิโอนี้ให้อัตโนมัติ แก้ไขได้):
              </label>
              <textarea
                rows={3}
                value={postCaption}
                onChange={(e) => setPostCaption(e.target.value)}
                placeholder="พิมพ์แคปชันขายของ หรือเนื้อหาคลิป..."
                className="w-full p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-800 text-xs text-slate-900 dark:text-white"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                  แฮชแท็ก (#Hashtags):
                </label>
                <input
                  type="text"
                  value={postHashtags}
                  onChange={(e) => setPostHashtags(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-800 text-xs text-cyan-800 dark:text-cyan-300"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                  ตั้งเวลาโพสต์ล่วงหน้า (เว้นว่าง = โพสต์ทันที):
                </label>
                <input
                  type="datetime-local"
                  value={scheduleTime}
                  onChange={(e) => setScheduleTime(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-800 text-xs text-slate-900 dark:text-white"
                />
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 flex flex-col justify-between gap-3 bg-slate-50/85 dark:bg-slate-900/90 p-4 rounded-xl border border-slate-200/80 dark:border-slate-800">
            <div className="space-y-2.5">
              <div className="text-xs font-extrabold text-cyan-800 dark:text-cyan-300">
                🔌 เชื่อมต่อ MCP Server / n8n / Make.com Webhook อัตโนมัติ
              </div>
              <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
                วางลิงก์ Webhook ของ <strong>MCP Social Agent / n8n / Make.com</strong> เพียงครั้งเดียว ระบบจะจำไว้และส่งไฟล์คลิป `.MP4` พร้อมแคปชันไปโพสต์ลงทุกโซเชียลให้อัตโนมัติทันทีที่กดปุ่มด้านล่าง
              </p>
              <input
                type="url"
                value={mcpWebhookUrl}
                onChange={(e) => setMcpWebhookUrl(e.target.value)}
                placeholder="https://hook.eu1.make.com/... หรือ n8n / MCP URL"
                className="w-full px-3 py-2 rounded-xl bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-800 text-xs font-mono text-emerald-700 dark:text-emerald-300"
              />
            </div>

            <button
              type="button"
              disabled={isPostingSocial}
              onClick={handleDispatchSocialAutoPost}
              className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs sm:text-sm font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer shadow-sm"
            >
              {isPostingSocial ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>กำลังส่งโพสต์ขึ้นโซเชียล...</span>
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  <span>
                    {scheduleTime
                      ? `📅 ตั้งเวลาโพสต์อัตโนมัติ (${selectedPlatforms.length} ช่องทาง)`
                      : `🚀 โพสต์ขึ้นโซเชียลอัตโนมัติทันที (${selectedPlatforms.length} ช่องทาง)`}
                  </span>
                </>
              )}
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
