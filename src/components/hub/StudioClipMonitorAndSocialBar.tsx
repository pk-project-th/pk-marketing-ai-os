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

  // Collapsible Studio Control Drawers (null = sleek single-row dock so the workspace stays calm & focused)
  const [activeTab, setActiveTab] = useState<"history" | "flow" | "monitor" | "social" | null>(null);
  const toggleTab = (tab: "history" | "flow" | "monitor" | "social") => {
    setActiveTab((prev) => (prev === tab ? null : tab));
  };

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
    <section className="pk-glass-card rounded-2xl bg-white dark:bg-[#121215] text-zinc-900 dark:text-zinc-100 border border-zinc-950/[0.065] dark:border-white/[0.08] px-4 py-3 sm:px-5 sm:py-3.5 transition-all">
      {/* Compact Architectural Studio Control Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
        {/* Left: Quiet Studio Telemetry & Capability Symbol Legend */}
        <div className="flex flex-wrap items-center gap-2 min-w-0 text-xs">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-zinc-950/[0.045] dark:bg-white/[0.06] text-zinc-700 dark:text-zinc-200 font-medium">
            <span>คลัง {studioClips.length} คลิป</span>
          </span>

          {showFlowBridgeTab ? (
            <>
              <span
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-emerald-500/10 text-emerald-800 dark:text-emerald-300 border border-emerald-500/20 text-[11px] font-medium"
                title="ฟังก์ชันเหล่านี้สร้างและจบในเว็บนี้ได้เลย 100%"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
                <span>ในเว็บ: บท · รูป · เสียง · ตัด MP4</span>
              </span>
              <button
                type="button"
                onClick={() => toggleTab("flow")}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-amber-500/10 hover:bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-500/25 text-[11px] font-medium cursor-pointer transition-colors"
                title="เฉพาะการเจนวิดีโอ AI ที่คนเดิน/ขยับปากสมจริง (Veo) ต้องกดส่งไปรันใน Google Flow"
              >
                <span className="font-mono font-bold">↗</span>
                <span>นอกเว็บ (Flow): วิดีโอคนขยับ Veo</span>
              </button>
            </>
          ) : (
            <span
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-emerald-500/10 text-emerald-800 dark:text-emerald-300 border border-emerald-500/20 text-[11px] font-medium"
              title="เครื่องมือนี้ทำงานและบันทึกไฟล์จบในเว็บนี้ 100%"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
              <span>ทำจบในเว็บ 100% (ไม่ต้องออกนอกเว็บ)</span>
            </span>
          )}
        </div>

        {/* Right: Segmented Glass Drawer Triggers + Single Primary Flow Action */}
        <div className="flex flex-wrap items-center gap-1.5">
          <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl bg-zinc-950/[0.04] dark:bg-white/[0.05] border border-zinc-950/[0.05] dark:border-white/[0.06]">
            <button
              type="button"
              onClick={() => toggleTab("history")}
              className={`px-2.5 py-1.5 rounded-lg text-xs inline-flex items-center gap-1.5 transition-all cursor-pointer ${
                activeTab === "history"
                  ? "bg-white dark:bg-zinc-800 text-zinc-950 dark:text-white font-semibold shadow-2xs"
                  : "text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white font-medium"
              }`}
            >
              <FolderOpen className="w-3.5 h-3.5" />
              <span>คลัง ({studioClips.length})</span>
            </button>

            <button
              type="button"
              onClick={() => toggleTab("monitor")}
              title="เรนเดอร์รวมภาพและเสียงเป็นไฟล์ MP4 ในหน้าเว็บนี้ทันที"
              className={`px-2.5 py-1.5 rounded-lg text-xs inline-flex items-center gap-1.5 transition-all cursor-pointer ${
                activeTab === "monitor"
                  ? "bg-white dark:bg-zinc-800 text-zinc-950 dark:text-white font-semibold shadow-2xs"
                  : "text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white font-medium"
              }`}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              <span>ตัดคลิปในเว็บ</span>
            </button>

            <button
              type="button"
              onClick={() => toggleTab("social")}
              title="ส่งโพสต์ขึ้นโซเชียลอัตโนมัติผ่าน MCP Webhook ในเว็บ"
              className={`px-2.5 py-1.5 rounded-lg text-xs inline-flex items-center gap-1.5 transition-all cursor-pointer ${
                activeTab === "social"
                  ? "bg-white dark:bg-zinc-800 text-zinc-950 dark:text-white font-semibold shadow-2xs"
                  : "text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white font-medium"
              }`}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              <span>โพสต์ MCP</span>
            </button>

            {showFlowBridgeTab && (
              <button
                type="button"
                onClick={() => toggleTab("flow")}
                title="ส่งสคริปต์ออกไปเจนวิดีโอเคลื่อนไหว Veo ใน Google Flow"
                className={`px-2.5 py-1.5 rounded-lg text-xs inline-flex items-center gap-1 transition-all cursor-pointer ${
                  activeTab === "flow"
                    ? "bg-white dark:bg-zinc-800 text-zinc-950 dark:text-white font-semibold shadow-2xs"
                    : "text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white font-medium"
                }`}
              >
                <span className="font-mono font-bold text-amber-600 dark:text-amber-400">↗</span>
                <span>เชื่อม Flow</span>
              </button>
            )}
          </div>

          {showFlowBridgeTab && (
            <button
              type="button"
              onClick={() => handleCopyFlowJsonAndLaunch(matchedFlowTool.url, matchedFlowTool.name)}
              className="h-8 px-3 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white dark:bg-white dark:hover:bg-zinc-200 dark:text-zinc-950 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer shadow-2xs active:scale-[0.98] transition-all"
              title={`ออกนอกเว็บไปเจนวิดีโอ Veo ใน ${matchedFlowTool.name}`}
            >
              <span>ส่งเข้า Flow</span>
              <span className="font-mono text-amber-400 dark:text-amber-600">↗</span>
            </button>
          )}
        </div>
      </div>

      {/* =====================================================================
          DRAWER 1: ประวัติคลิปที่สร้างแล้วในสตูดิโอนี้
      ===================================================================== */}
      {activeTab === "history" && (
        <div className="mt-4 pt-4 border-t border-zinc-950/[0.06] dark:border-white/[0.07] space-y-3 animate-fade-in-up">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              ประวัติสคริปต์และสตอรี่บอร์ดใน <strong className="text-zinc-900 dark:text-white">{studioName}</strong>
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleRenderVideoInWeb}
                disabled={isRenderingInWeb}
                className="h-8 px-3 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white dark:bg-white dark:text-zinc-950 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer active:scale-[0.98] transition-all"
              >
                {isRenderingInWeb ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>กำลังตัดคลิป...</span>
                  </>
                ) : (
                  <>
                    <Video className="w-3.5 h-3.5" />
                    <span>ตัดคลิปในหน้าเว็บทันที</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => setActiveTab(null)}
                className="h-8 px-2.5 rounded-lg bg-zinc-950/[0.04] hover:bg-zinc-950/[0.08] dark:bg-white/[0.06] text-zinc-600 dark:text-zinc-300 text-xs font-medium cursor-pointer"
              >
                ซ่อนแผง
              </button>
            </div>
          </div>

          {studioClips.length === 0 ? (
            <div className="p-6 rounded-xl bg-zinc-50/70 dark:bg-white/[0.02] border border-dashed border-zinc-200 dark:border-white/[0.08] text-center space-y-1">
              <div className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">
                ยังไม่มีประวัติคลิปในสตูดิโอนี้
              </div>
              <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                เมื่อสร้างสคริปต์ด้านล่าง ระบบจะบันทึกจำนวนคลิปและสรุปเนื้อหาไว้ที่นี่โดยอัตโนมัติ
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
                    className="p-3.5 rounded-xl bg-white/80 dark:bg-white/[0.03] border border-zinc-950/[0.07] dark:border-white/[0.08] hover:border-zinc-950/20 dark:hover:border-white/20 flex flex-col justify-between gap-3 transition-all"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] font-mono font-medium px-2 py-0.5 rounded bg-zinc-950/[0.05] dark:bg-white/[0.08] text-zinc-600 dark:text-zinc-300">
                          #{studioClips.length - i} · {scCount} ช็อต · {clip.aspectRatio}
                        </span>
                        <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-medium">บันทึกแล้ว</span>
                      </div>
                      <h3 className="text-xs font-semibold text-zinc-900 dark:text-white line-clamp-1">
                        {clip.title}
                      </h3>
                      <p className="text-[11px] text-zinc-500 dark:text-zinc-400 line-clamp-2 leading-relaxed">
                        {summary}
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-1.5 pt-2 border-t border-zinc-950/[0.05] dark:border-white/[0.06]">
                      {onSelectSavedProject && (
                        <button
                          type="button"
                          onClick={() => {
                            onSelectSavedProject(clip);
                            setActiveTab(null);
                          }}
                          className="px-2.5 py-1 rounded-md bg-zinc-900 text-white dark:bg-white dark:text-zinc-950 text-[11px] font-semibold cursor-pointer"
                        >
                          เปิดใช้งาน
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          if (onSelectSavedProject) onSelectSavedProject(clip);
                          setActiveTab("monitor");
                        }}
                        className="px-2.5 py-1 rounded-md bg-zinc-950/[0.05] hover:bg-zinc-950/[0.09] dark:bg-white/[0.06] text-zinc-700 dark:text-zinc-300 text-[11px] font-medium cursor-pointer"
                      >
                        จอมอนิเตอร์
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setPostCaption(`🔥 ${clip.title}\n\n${summary}`);
                          setActiveTab("social");
                        }}
                        className="px-2.5 py-1 rounded-md bg-zinc-950/[0.05] hover:bg-zinc-950/[0.09] dark:bg-white/[0.06] text-zinc-700 dark:text-zinc-300 text-[11px] font-medium cursor-pointer"
                      >
                        โพสต์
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
          DRAWER 2: สะพานเชื่อม 3 Google Flow Tools (ช่องตรงกัน 100%)
      ===================================================================== */}
      {activeTab === "flow" && showFlowBridgeTab && (
        <div className="mt-4 pt-4 border-t border-zinc-950/[0.06] dark:border-white/[0.07] space-y-4 animate-fade-in-up">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-zinc-900 dark:text-white">
                ส่งสคริปต์ ({currentScenes.length} ช็อต) เข้า Google Flow Tool ของคุณโดยตรง
              </h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                รองรับปุ่ม &ldquo;วางจาก OS&rdquo;, ปุ่ม &ldquo;โหลด .JSON&rdquo; และช่องข้อความ `[SHOT 1]` โดยตัดภาษาไทยออกจาก Prompt ภาพให้อัตโนมัติ
              </p>
            </div>

            <div className="flex items-center gap-2 self-start">
              <button
                type="button"
                onClick={() => setShowUpgradePromptBox(!showUpgradePromptBox)}
                className="h-8 px-3 rounded-lg bg-zinc-950/[0.05] hover:bg-zinc-950/[0.08] dark:bg-white/[0.06] text-zinc-700 dark:text-zinc-200 border border-zinc-950/[0.08] dark:border-white/[0.08] text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Wrench className="w-3.5 h-3.5" />
                <span>{showUpgradePromptBox ? "ซ่อนคำสั่งอัปเกรด" : "คำสั่งอัปเกรด Flow Tool"}</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab(null)}
                className="h-8 px-2.5 rounded-lg bg-zinc-950/[0.04] hover:bg-zinc-950/[0.08] dark:bg-white/[0.06] text-zinc-600 dark:text-zinc-300 text-xs font-medium cursor-pointer"
              >
                ซ่อนแผง
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
            {/* Box 1 */}
            <div className="p-4 rounded-xl bg-zinc-50/80 dark:bg-white/[0.03] border border-zinc-950/[0.07] dark:border-white/[0.08] flex flex-col justify-between gap-3">
              <div className="space-y-1">
                <span className="text-[10px] font-mono font-semibold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                  Step 1 · 1-Click Sync
                </span>
                <h4 className="text-xs sm:text-sm font-semibold text-zinc-900 dark:text-white">
                  ก๊อปชุดข้อมูล + เปิด Flow Tool ประจำสตูดิโอ
                </h4>
                <p className="text-[11px] text-zinc-500 dark:text-zinc-400 leading-relaxed">
                  กดปุ่มด้านล่าง แล้วคลิกปุ่ม <strong>&ldquo;วางจาก OS&rdquo;</strong> ในหน้า Google Flow Tool ทุกฉากจะเข้าช่องอัตโนมัติ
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
                    className="w-full py-2 px-3 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white dark:bg-white dark:text-zinc-950 text-xs font-semibold inline-flex items-center justify-between cursor-pointer"
                  >
                    <span>ก๊อป + เปิด AdMaster / ShopClip</span>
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
                    className="w-full py-2 px-3 rounded-lg bg-white hover:bg-zinc-100 text-zinc-900 border border-zinc-200 dark:bg-white/[0.08] dark:text-white dark:border-white/[0.1] text-xs font-semibold inline-flex items-center justify-between cursor-pointer"
                  >
                    <span>ก๊อป + เปิด CineSeries Film</span>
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
                    className="w-full py-2 px-3 rounded-lg bg-white hover:bg-zinc-100 text-zinc-900 border border-zinc-200 dark:bg-white/[0.08] dark:text-white dark:border-white/[0.1] text-xs font-semibold inline-flex items-center justify-between cursor-pointer"
                  >
                    <span>ก๊อป + เปิด BeatVerse MV</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => handleCopyFlowJsonAndLaunch(matchedFlowTool.url, matchedFlowTool.name)}
                  className="w-full h-9 px-4 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white dark:bg-white dark:hover:bg-zinc-200 dark:text-zinc-950 text-xs font-semibold inline-flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98] transition-all"
                >
                  {copiedFlowKey === "json" ? <Check className="w-3.5 h-3.5" /> : <Zap className="w-3.5 h-3.5 text-amber-400 dark:text-amber-600" />}
                  <span>ก๊อปข้อมูล + เปิด Flow Tool</span>
                </button>
              )}
            </div>

            {/* Box 2 */}
            <div className="p-4 rounded-xl bg-zinc-50/80 dark:bg-white/[0.03] border border-zinc-950/[0.07] dark:border-white/[0.08] flex flex-col justify-between gap-3">
              <div className="space-y-1">
                <span className="text-[10px] font-mono font-semibold uppercase tracking-wider text-zinc-400">
                  Step 2 · File / Text Backup
                </span>
                <h4 className="text-xs sm:text-sm font-semibold text-zinc-900 dark:text-white">
                  โหลดไฟล์ `.JSON` หรือก๊อป `[SHOT 1]`
                </h4>
                <p className="text-[11px] text-zinc-500 dark:text-zinc-400 leading-relaxed">
                  หากเบราว์เซอร์ถามสิทธิ์ Clipboard ให้ดาวน์โหลดไฟล์ `.JSON` แล้วกดปุ่ม <strong>&ldquo;โหลด .JSON&rdquo;</strong> ใน Flow Tool
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={handleDownloadFlowJsonFile}
                  className="h-9 px-3 rounded-lg bg-white hover:bg-zinc-100 border border-zinc-200/90 text-zinc-900 dark:bg-white/[0.07] dark:hover:bg-white/[0.12] dark:border-white/[0.1] dark:text-white text-xs font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <FileJson className="w-3.5 h-3.5" />
                  <span>โหลด .JSON</span>
                </button>
                <button
                  type="button"
                  onClick={handleCopyDirectiveText}
                  className="h-9 px-3 rounded-lg bg-white hover:bg-zinc-100 border border-zinc-200/90 text-zinc-900 dark:bg-white/[0.07] dark:hover:bg-white/[0.12] dark:border-white/[0.1] dark:text-white text-xs font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  {copiedFlowKey === "directive" ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>ก๊อป [SHOT 1]</span>
                </button>
              </div>
            </div>

            {/* Box 3 */}
            <div className="p-4 rounded-xl bg-zinc-50/80 dark:bg-white/[0.03] border border-zinc-950/[0.07] dark:border-white/[0.08] flex flex-col justify-between gap-3">
              <div className="space-y-1">
                <span className="text-[10px] font-mono font-semibold uppercase tracking-wider text-zinc-400">
                  Step 3 · Return to Studio
                </span>
                <h4 className="text-xs sm:text-sm font-semibold text-zinc-900 dark:text-white">
                  นำคลิป `.MP4` กลับมาตรวจงาน & โพสต์
                </h4>
                <p className="text-[11px] text-zinc-500 dark:text-zinc-400 leading-relaxed">
                  ส่งไฟล์ `.MP4` จาก Flow Tool เข้าจอมอนิเตอร์เพื่อเช็คงาน หรือซิงค์ไฟล์ `.JSON` กลับเข้าคลัง
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab("monitor");
                    setTimeout(() => footageInputRef.current?.click(), 120);
                  }}
                  className="h-9 px-3 rounded-lg bg-white hover:bg-zinc-100 border border-zinc-200/90 text-zinc-900 dark:bg-white/[0.07] dark:hover:bg-white/[0.12] dark:border-white/[0.1] dark:text-white text-xs font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>นำเข้า MP4</span>
                </button>
                <button
                  type="button"
                  onClick={() => flowJsonImportRef.current?.click()}
                  className="h-9 px-3 rounded-lg bg-white hover:bg-zinc-100 border border-zinc-200/90 text-zinc-900 dark:bg-white/[0.07] dark:hover:bg-white/[0.12] dark:border-white/[0.1] dark:text-white text-xs font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <FolderOpen className="w-3.5 h-3.5" />
                  <span>ซิงค์ .JSON</span>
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

          {showUpgradePromptBox && (
            <div className="p-4 rounded-xl bg-zinc-50 dark:bg-white/[0.03] border border-zinc-200 dark:border-white/[0.08] space-y-2.5">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                <div>
                  <span className="text-xs font-semibold text-zinc-900 dark:text-white">
                    คำสั่งอัปเกรด {matchedUpgradeSpec.title}
                  </span>
                  <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                    ก๊อปข้อความนี้ไปวางในช่องแชทแก้ไขของ Google Flow Tool เพื่อซิงค์กับ PK Studio 100%
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      copyToClipboardSafe(matchedUpgradeSpec.prompt);
                      setCopiedFlowKey("upgrade-prompt");
                      setTimeout(() => setCopiedFlowKey(null), 2500);
                      showToast(`คัดลอกคำสั่งอัปเกรดแล้ว`, "success");
                    }}
                    className="px-3 py-1.5 rounded-lg bg-zinc-900 text-white dark:bg-white dark:text-zinc-950 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    {copiedFlowKey === "upgrade-prompt" ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>ก๊อปคำสั่ง</span>
                  </button>
                  <a
                    href={matchedUpgradeSpec.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-1.5 rounded-lg bg-white dark:bg-white/[0.08] border border-zinc-200 dark:border-white/[0.1] text-zinc-800 dark:text-white text-xs font-medium inline-flex items-center gap-1.5"
                  >
                    <span>เปิด Flow Tool</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
              <textarea
                readOnly
                rows={5}
                value={matchedUpgradeSpec.prompt}
                className="w-full p-3 rounded-lg text-xs font-mono leading-relaxed"
              />
            </div>
          )}
        </div>
      )}

      {/* =====================================================================
          DRAWER 3: จอมอนิเตอร์ตัดต่อคลิปในหน้าเว็บ
      ===================================================================== */}
      {activeTab === "monitor" && (
        <div className="mt-4 pt-4 border-t border-zinc-950/[0.06] dark:border-white/[0.07] grid grid-cols-1 lg:grid-cols-12 gap-4 animate-fade-in-up">
          <div className="lg:col-span-7 bg-zinc-50/70 dark:bg-white/[0.03] rounded-xl border border-zinc-950/[0.07] dark:border-white/[0.08] p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="text-xs font-semibold text-zinc-900 dark:text-white flex items-center gap-1.5">
                <Play className="w-3.5 h-3.5" />
                <span>จอมอนิเตอร์พรีวิว & คอมเมนต์รายวินาที</span>
              </div>
              <div className="flex items-center gap-2">
                {monitorVideoUrl && (
                  <a
                    href={monitorVideoUrl}
                    download
                    className="px-2.5 py-1 rounded-md bg-zinc-900 text-white dark:bg-white dark:text-zinc-950 text-[11px] font-semibold inline-flex items-center gap-1"
                  >
                    <Download className="w-3 h-3" />
                    <span>ดาวน์โหลด MP4</span>
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => setActiveTab(null)}
                  className="text-xs text-zinc-500 hover:text-zinc-900 dark:hover:text-white cursor-pointer"
                >
                  ซ่อนแผง
                </button>
              </div>
            </div>

            {monitorVideoUrl ? (
              <div className="rounded-xl overflow-hidden bg-black border border-zinc-200 dark:border-white/[0.08] max-h-[340px] flex items-center justify-center">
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
              <div className="h-48 rounded-xl bg-white/70 dark:bg-black/30 border border-dashed border-zinc-200 dark:border-white/[0.08] flex flex-col items-center justify-center text-center p-4 gap-2">
                <Video className="w-6 h-6 text-zinc-400" />
                <div className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">
                  ยังไม่มีคลิปวิดีโอในจอมอนิเตอร์
                </div>
                <p className="text-[11px] text-zinc-500 dark:text-zinc-400 max-w-sm">
                  กดปุ่มเรนเดอร์คลิปด้านขวามือเพื่อตัดคลิปในหน้าเว็บ หรืออัปโหลดไฟล์ `.MP4` เข้ามาตรวจงานได้เลย
                </p>
              </div>
            )}

            <div className="flex items-center gap-2">
              <span className="px-2.5 py-2 rounded-lg bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-white/[0.1] font-mono text-xs font-semibold text-zinc-700 dark:text-zinc-300 shrink-0">
                {formatSec(currentTimeSec)}
              </span>
              <input
                type="text"
                value={commentInput}
                onChange={(e) => setCommentInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleAddTimestampComment()}
                placeholder={`จดจุดแก้ไขที่วินาที ${formatSec(currentTimeSec)}...`}
                className="flex-1 px-3 py-2 rounded-lg text-xs"
              />
              <button
                type="button"
                onClick={handleAddTimestampComment}
                className="h-9 px-3 rounded-lg bg-zinc-900 text-white dark:bg-white dark:text-zinc-950 text-xs font-semibold shrink-0 cursor-pointer"
              >
                ปักหมุด
              </button>
            </div>

            {comments.length > 0 && (
              <div className="space-y-1.5 pt-1">
                {comments.map((c) => (
                  <div
                    key={c.id}
                    className="flex items-center justify-between gap-2 px-3 py-1.5 rounded-lg bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-white/[0.08] text-xs"
                  >
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[10px] font-semibold text-zinc-500">
                        {c.timeFormatted}
                      </span>
                      <span className={c.resolved ? "line-through text-zinc-400" : "text-zinc-800 dark:text-zinc-200"}>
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
                      className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer"
                    >
                      {c.resolved ? "แก้แล้ว ✓" : "ทำเครื่องหมาย"}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="lg:col-span-5 bg-zinc-50/70 dark:bg-white/[0.03] rounded-xl border border-zinc-950/[0.07] dark:border-white/[0.08] p-4 flex flex-col justify-between gap-4">
            <div className="space-y-3">
              <div className="p-3.5 rounded-xl bg-white/85 dark:bg-white/[0.04] border border-zinc-200/80 dark:border-white/[0.08] space-y-2">
                <div className="text-xs font-semibold text-zinc-900 dark:text-white">
                  1. เรนเดอร์คลิป MP4 ในหน้าเว็บทันที (Ken Burns 60fps + เสียงพากย์)
                </div>
                <p className="text-[11px] text-zinc-500 dark:text-zinc-400 leading-relaxed">
                  รวมภาพรายช็อตและเสียงพากย์ด้วย FFmpeg เป็นไฟล์ MP4 พร้อมดูในจอมอนิเตอร์
                </p>
                <button
                  type="button"
                  disabled={isRenderingInWeb}
                  onClick={handleRenderVideoInWeb}
                  className="w-full h-9 px-4 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white dark:bg-white dark:text-zinc-950 text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer active:scale-[0.98] transition-all"
                >
                  {isRenderingInWeb ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      <span>กำลังเรนเดอร์ MP4...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-3.5 h-3.5 text-amber-400 dark:text-amber-600" />
                      <span>เรนเดอร์คลิปในหน้าเว็บ ({currentScenes.length || uploadedFootageFiles.length} ช็อต)</span>
                    </>
                  )}
                </button>
              </div>

              <div className="p-3.5 rounded-xl bg-white/85 dark:bg-white/[0.04] border border-zinc-200/80 dark:border-white/[0.08] space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-zinc-900 dark:text-white">
                    2. นำฟุตเทจจากเครื่อง / Flow มาตัดรวม
                  </span>
                  {showFlowBridgeTab && (
                    <a
                      href={matchedFlowTool.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[11px] font-medium text-zinc-600 dark:text-zinc-400 hover:underline inline-flex items-center gap-1"
                    >
                      <span>เปิด Flow</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => footageInputRef.current?.click()}
                  className="w-full py-2 px-3 rounded-lg border border-dashed border-zinc-300 dark:border-white/[0.15] hover:border-zinc-500 text-zinc-700 dark:text-zinc-300 text-xs font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>เลือกไฟล์วิดีโอ (.MP4 / .MOV)</span>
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
                  <div className="space-y-1 max-h-28 overflow-y-auto">
                    {uploadedFootageFiles.map((f, idx) => (
                      <div
                        key={idx}
                        className="flex items-center justify-between px-2.5 py-1.5 rounded-md bg-zinc-50 dark:bg-zinc-900 border border-zinc-200/80 dark:border-white/[0.07] text-[11px]"
                      >
                        <span className="truncate max-w-[180px] text-zinc-800 dark:text-zinc-200">{f.name}</span>
                        <div className="flex items-center gap-2">
                          <span className="text-zinc-400 font-mono">{f.sizeMB}</span>
                          <button
                            type="button"
                            onClick={() =>
                              setUploadedFootageFiles((prev) => prev.filter((_, i) => i !== idx))
                            }
                            className="text-zinc-400 hover:text-red-500 cursor-pointer"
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

            <button
              type="button"
              onClick={() => {
                setPipelineStageIndex(4);
                setActiveTab("social");
                showToast("ตรวจคลิปผ่านแล้ว พร้อมส่งโพสต์ขึ้นโซเชียล", "success");
              }}
              className="w-full h-9 px-3 rounded-lg bg-white hover:bg-zinc-100 border border-zinc-200 dark:bg-white/[0.08] dark:border-white/[0.1] text-zinc-900 dark:text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Check className="w-3.5 h-3.5 text-emerald-500" />
              <span>ตรวจผ่าน ➔ ไปหน้าโพสต์โซเชียล</span>
            </button>
          </div>
        </div>
      )}

      {/* =====================================================================
          DRAWER 4: โพสต์โซเชียลอัตโนมัติ (Social Auto-Post & MCP Webhook)
      ===================================================================== */}
      {activeTab === "social" && (
        <div className="mt-4 pt-4 border-t border-zinc-950/[0.06] dark:border-white/[0.07] grid grid-cols-1 lg:grid-cols-12 gap-4 animate-fade-in-up">
          <div className="lg:col-span-7 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-zinc-900 dark:text-white">
                เลือกช่องทางโซเชียลที่ต้องการโพสต์อัตโนมัติ
              </span>
              <button
                type="button"
                onClick={() => setActiveTab(null)}
                className="text-xs text-zinc-500 hover:text-zinc-900 dark:hover:text-white cursor-pointer"
              >
                ซ่อนแผง
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {[
                { id: "tiktok", label: "TikTok" },
                { id: "facebook", label: "Facebook Reels" },
                { id: "instagram", label: "Instagram Reels" },
                { id: "youtube", label: "YouTube Shorts" },
                { id: "line", label: "LINE VOOM" }
              ].map((plat) => {
                const active = selectedPlatforms.includes(plat.id);
                return (
                  <button
                    key={plat.id}
                    type="button"
                    onClick={() => handleTogglePlatform(plat.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all cursor-pointer ${
                      active
                        ? "bg-zinc-900 text-white border-zinc-900 dark:bg-white dark:text-zinc-950 dark:border-white font-semibold"
                        : "bg-white/80 text-zinc-600 border-zinc-200 hover:border-zinc-400 dark:bg-white/[0.04] dark:text-zinc-400 dark:border-white/[0.08]"
                    }`}
                  >
                    {active ? "✓ " : ""}{plat.label}
                  </button>
                );
              })}
            </div>

            <div>
              <label className="block text-[11px] font-medium text-zinc-600 dark:text-zinc-400 mb-1">
                แคปชันโพสต์ (ดึงจากสคริปต์ให้อัตโนมัติ):
              </label>
              <textarea
                rows={3}
                value={postCaption}
                onChange={(e) => setPostCaption(e.target.value)}
                placeholder="พิมพ์แคปชันขายของ หรือเนื้อหาคลิป..."
                className="w-full p-2.5 rounded-lg text-xs"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[11px] font-medium text-zinc-600 dark:text-zinc-400 mb-1">
                  แฮชแท็ก (#Hashtags):
                </label>
                <input
                  type="text"
                  value={postHashtags}
                  onChange={(e) => setPostHashtags(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-zinc-600 dark:text-zinc-400 mb-1">
                  ตั้งเวลาโพสต์ล่วงหน้า (เว้นว่าง = โพสต์ทันที):
                </label>
                <input
                  type="datetime-local"
                  value={scheduleTime}
                  onChange={(e) => setScheduleTime(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg text-xs"
                />
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 flex flex-col justify-between gap-3 bg-zinc-50/80 dark:bg-white/[0.03] p-4 rounded-xl border border-zinc-950/[0.07] dark:border-white/[0.08]">
            <div className="space-y-2">
              <div className="text-xs font-semibold text-zinc-900 dark:text-white">
                เชื่อมต่อ MCP / n8n / Make.com Webhook
              </div>
              <p className="text-[11px] text-zinc-500 dark:text-zinc-400 leading-relaxed">
                วางลิงก์ Webhook เพียงครั้งเดียว ระบบจะส่งไฟล์คลิป `.MP4` พร้อมแคปชันไปโพสต์อัตโนมัติ
              </p>
              <input
                type="url"
                value={mcpWebhookUrl}
                onChange={(e) => setMcpWebhookUrl(e.target.value)}
                placeholder="https://hook.eu1.make.com/... หรือ MCP URL"
                className="w-full px-3 py-2 rounded-lg text-xs font-mono"
              />
            </div>

            <button
              type="button"
              disabled={isPostingSocial}
              onClick={handleDispatchSocialAutoPost}
              className="w-full h-10 px-4 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white dark:bg-white dark:text-zinc-950 text-xs font-semibold inline-flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98] transition-all"
            >
              {isPostingSocial ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  <span>กำลังส่งโพสต์...</span>
                </>
              ) : (
                <>
                  <Send className="w-3.5 h-3.5" />
                  <span>
                    {scheduleTime
                      ? `ตั้งเวลาโพสต์อัตโนมัติ (${selectedPlatforms.length} ช่องทาง)`
                      : `โพสต์ขึ้นโซเชียลทันที (${selectedPlatforms.length} ช่องทาง)`}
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
