"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Film,
  Sparkles,
  ExternalLink,
  Copy,
  Check,
  RotateCw,
  Trash2,
  Camera,
  CheckCircle2,
  Zap,
  Image as ImageIcon,
  Compass,
  ArrowRight,
  User,
  ShoppingBag,
  Info,
  Eye,
  Download,
  Code2,
  Volume2,
  RefreshCw,
  Clock,
  Sliders,
  Play,
  Type,
  Wand2,
  Layers,
  Save,
  FolderOpen,
  X,
  Mic,
  Music,
  AlertCircle,
  ShieldCheck
} from "lucide-react";
import { useBrand } from "@/context/BrandContext";
import { useHub } from "@/context/HubContext";
import { ContentIdea } from "@/types";
import { SceneData, ReferenceAssetGuide } from "@/app/api/ai/commercial/route";
import { StudioClipMonitorAndSocialBar } from "@/components/hub/StudioClipMonitorAndSocialBar";
import { CapabilityBadge } from "@/components/ui/CapabilityBadge";

// Curated ElevenLabs voices for Thai & Commercial narration
const CURATED_VOICES = [
  { id: "pNInz6obpgDQGcFmaJgB", name: "Adam", label: "👨‍🍳 เชฟหนุ่ม / เสียงผู้ชายอบอุ่น (Adam)", role: "chef" },
  { id: "21m00Tcm4TlvDq8ikWAM", name: "Rachel", label: "👩‍🍳 พรีเซนเตอร์หญิง / สดใสเป็นมิตร (Rachel)", role: "presenter" },
  { id: "ErXwobaYiN019PkySvjV", name: "Antoni", label: "🎙️ ผู้บรรยายหลัก / โฆษณาพรีเมียม (Antoni)", role: "narrator" },
  { id: "EXAVITQu4vr4xnSDxMaL", name: "Bella", label: "✨ สาวรีวิวชวนหิว / รีแอ็กชันตื่นเต้น (Bella)", role: "reviewer" },
  { id: "TxGEqnHWrfWFTfGW9XjX", name: "Josh", label: "🔥 หนุ่มวัยรุ่น / สายสตรีทฟู้ด (Josh)", role: "youth" },
  { id: "ThT5KcBeYPX3keUQqHPh", name: "Dorothy", label: "👵 คุณแม่ / สูตรโบราณอบอุ่น (Dorothy)", role: "elder" },
];

function autoDetectVoiceForScene(
  sceneNumber: number,
  title?: string,
  voiceover?: string,
  visualPrompt?: string,
  totalScenes: number = 10
): string {
  const text = `${title || ""} ${voiceover || ""} ${visualPrompt || ""}`.toLowerCase();
  if (sceneNumber === 1) return "ErXwobaYiN019PkySvjV"; // Antoni (Narrator)
  if (
    text.includes("ชิม") ||
    text.includes("กรอบ") ||
    text.includes("อร่อย") ||
    text.includes("กัด") ||
    text.includes("รสชาติ") ||
    text.includes("ฟิน") ||
    text.includes("taste") ||
    text.includes("crunch") ||
    text.includes("crisp")
  ) {
    return "EXAVITQu4vr4xnSDxMaL"; // Bella (Reviewer)
  }
  if (
    sceneNumber === totalScenes ||
    text.includes("สั่ง") ||
    text.includes("พิกัด") ||
    text.includes("โปร") ||
    text.includes("สนใจ") ||
    text.includes("order") ||
    text.includes("cta") ||
    text.includes("call to action")
  ) {
    return "21m00Tcm4TlvDq8ikWAM"; // Rachel (Presenter)
  }
  if (
    text.includes("โบราณ") ||
    text.includes("สูตรแม่") ||
    text.includes("ตำรับ") ||
    text.includes("มรดก") ||
    text.includes("traditional")
  ) {
    return "ThT5KcBeYPX3keUQqHPh"; // Dorothy (Heritage)
  }
  return "pNInz6obpgDQGcFmaJgB"; // Adam (Chef / Main male)
}

interface CommercialProject {
  id: string;
  name: string;
  brandName?: string;
  productName: string;
  targetDuration: number;
  sceneCount: number;
  aspectRatio: string;
  adStyle: string;
  referenceMode: "pure_prompt" | "with_images";
  scenes: SceneData[];
  masterDirectiveV3: string;
  referenceGuides?: ReferenceAssetGuide[];
  createdAt: string;
  updatedAt: string;
}

const GOOGLE_FLOW_TOOL_URL = "https://flow.google.com/shared/tool/e287b612-e1d2-4024-9221-468fcea13966";

const GOOGLE_FLOW_FIX_PROMPT = `CRITICAL ARCHITECTURE UPGRADE: PK COMMERCIAL VIDEO STUDIO v16.0 EMERALD CINEMA & VEO STUDIO (SAFE BATCH GENERATOR, TRIPLE ANCHORS & ZERO-CRASH ARCHITECTURE)

แก้ไขปัญหา "⚠️ Uncaught" และ "สร้างรูปภาพไม่สำเร็จ" 100% พร้อมแปลงโฉมเป็น ธีมสีเขียวมรกตสุดหรู (Luxury Emerald Cinema):

1. 🎨 ธีมสีเขียวมรกตสุดหรู (LUXURY EMERALD CINEMA THEME):
   - พื้นหลังหลัก: Dark Emerald Slate (#0A120E, #0F1A15)
   - การ์ดและคอนเทนเนอร์: Deep Forest Green (#14241D, #1B2F27) ขอบเรืองแสงสีเขียว (#244237)
   - สีเด่น (Accent): Vivid Emerald (#10B981) และ Mint Neon (#34D399, #00F5A0) สำหรับปุ่มหลัก, Progress Bar และสถานะ
   - ข้อความ: ขาวคมชัด และสีเขียวมิ้นต์ (#A7F3D0) อ่านง่าย สบายตา สไตล์ภาพยนตร์พรีเมียม

2. 🛡️ แก้ไขปัญหา "⚠️ Uncaught" และ "สร้างรูปภาพไม่สำเร็จ" 100%:
   - เพิ่ม Safe Defensive Check: ค่า shots ต้องมี fallback เป็น [] เสมอ ป้องกัน TypeError: Cannot read properties of undefined
   - ตรวจสอบความถูกต้องก่อนเจนภาพ: ถ้าไม่มีข้อความ Directive ให้แจ้งเตือนอย่างสุภาพ (ห้ามรันคำสั่งว่าง)
   - ป้องกัน Prompt ว่างเปล่า: ถ้าช็อตไหนไม่มี Visual Prompt ให้ใช้ Fallback Prompt อัตโนมัติ: "Cinematic commercial keyframe, 8k resolution, photorealistic, professional lighting"
   - หุ้มด้วย try/catch รายช็อต (Per-shot error boundary) หากช็อตใดมีปัญหา จะข้ามไปช็อตถัดไปโดยที่ระบบไม่แคลช Uncaught เด็ดขาด

3. 🖼️ TRIPLE REFERENCE ANCHORS (3 ช่องแนบรูปภาพอ้างอิง - ดีไซน์กรอบเขียวมรกต):
   - 🛍️ ช่องแนบรูปสินค้าจริง (Product Packshot Reference)
   - 👤 ช่องแนบรูปคน/ตัวแบบ (Presenter / Face Reference)
   - 🏞️ ช่องแนบรูปฉาก/สถานที่จริง (Scene / Location Reference)
   *คงไว้ครบ 100% เพื่อให้ Imagen 3 และ Veo 2 นำไปคุมหน้าคน สินค้า และบรรยากาศ*

4. 📊 EMERALD LIVE PRODUCTION DASHBOARD:
   - แถบ Progress Bar สีเขียวมรกต สำหรับนับภาพนิ่งที่สร้างเสร็จ (X / Total)
   - แถบ Progress Bar สีเขียวสะท้อนแสง สำหรับนับคลิปวิดีโอ Veo ที่เรนเดอร์เสร็จ (Y / Total)
   - ป้ายสถานะเรืองแสง: "🟢 พร้อมใช้งาน" / "⏳ กำลังผลิต" / "✅ เสร็จสมบูรณ์"

5. ⚡ 3 ปุ่ม BATCH PIPELINE:
   - [ 1. 🖼️ เจนภาพนิ่งทั้งหมด (Batch Images) ]: ตรวจสอบรูปภาพและหน้าคนก่อน
   - [ 2. 🎬 สร้างคลิปวิดีโอทั้งหมด (Batch Veo) ]: แปลงภาพเป็นวิดีโอ Veo 2
   - [ 3. 🎞️ ดาวน์โหลดคลิปทั้งหมด (Export Clips) ]: บันทึกคลิปทั้งหมดไปประกอบใน OS

6. 🎬 SCENE CARDS GRID (การ์ดรายช็อตธีมเขียวพรีเมียม):
   - มีปุ่มเจนภาพและวิดีโอเฉพาะฉาก
   - มีกรอบพรีวิวรูปภาพและวิดีโอที่สามารถกดเล่นได้

7. 💾 MULTI-PROJECT HISTORY:
   - บันทึกและสลับโปรเจกต์งานโฆษณาในเครื่องได้ตลอดเวลา ไม่หายเมื่อรีเฟรช

---

โครงสร้างโค้ด React สำหรับ Tool ใน Google Flow (v16.0):

### 1. 🛡️ SAFE PARSING & FALLBACK PROMPT GENERATOR:
function parseMasterDirective(text) {
  if (!text || typeof text !== 'string') return [];
  const rawShots = text.split(/\\[SHOT\\s*(\\d+)\\]/i);
  if (rawShots.length <= 1) {
    // Fallback: หากไม่ได้ขึ้นต้นด้วย [SHOT X] ให้สร้าง 1 ฉากเริ่มต้นอัตโนมัติ
    return [{
      sceneNumber: 1,
      shotType: "Master Commercial Scene",
      durationSec: 3.0,
      timecode: "00:00 - 00:03",
      visualPromptEn: text.slice(0, 300) || "Cinematic 8K commercial product showcase, professional studio lighting",
      motionPrompt: "Smooth cinematic push-in dolly shot, 4k 60fps",
      thaiVoiceover: ""
    }];
  }

  const parsed = [];
  for (let i = 1; i < rawShots.length; i += 2) {
    const num = parseInt(rawShots[i], 10);
    const content = rawShots[i + 1] || "";
    
    const visualMatch = content.match(/Visual Prompt(?:\\s*\\(EN\\))?:?\\s*["']?([^\\n"']+)["']?/i);
    const motionMatch = content.match(/(?:Camera & Physical Motion|Camera Movement):?\\s*["']?([^\\n"']+)["']?/i);
    const voiceMatch = content.match(/Thai Voiceover Script:?\\s*["']?([^\\n"']+)["']?/i);
    const durMatch = content.match(/Duration:?\\s*(\\d+(?:\\.\\d+)?)s?/i);
    const timeMatch = content.match(/Timecode:?\\s*([\\d: -]+)/i);

    parsed.push({
      sceneNumber: num,
      shotType: content.split('\\n')[0].replace(/^\\s*[-|]\\s*/, '').trim() || \`ช็อต \${num}\`,
      durationSec: durMatch ? parseFloat(durMatch[1]) : 3.0,
      timecode: timeMatch ? timeMatch[1].trim() : \`00:0\${(num-1)*3} - 00:0\${num*3}\`,
      visualPromptEn: (visualMatch ? visualMatch[1].trim() : "") || \`Cinematic 8K shot of product, scene \${num}, beautiful lighting, high detail\`,
      motionPrompt: (motionMatch ? motionMatch[1].trim() : "") || "Smooth camera dolly motion, photorealistic physics",
      thaiVoiceover: voiceMatch ? voiceMatch[1].trim() : ""
    });
  }
  return parsed;
}

### 2. 🎨 EMERALD THEME STYLES:
const emeraldTheme = {
  bg: '#0A120E',
  surface: '#14241D',
  surfaceHover: '#1B2F27',
  border: '#244237',
  accent: '#10B981',
  accentHover: '#059669',
  mint: '#34D399',
  text: '#F0FDF4',
  textMuted: '#A7F3D0'
};

### 3. ⚡ SAFE BATCH IMAGE GENERATOR (ZERO CRASH):
async function handleBatchGenerateImages() {
  const safeShots = Array.isArray(shots) ? shots : [];
  if (safeShots.length === 0) {
    alert("กรุณาวางข้อความ Master Directive ก่อนกดสร้างภาพครับ");
    return;
  }

  setIsBatchGeneratingImages(true);
  for (const shot of safeShots) {
    try {
      const promptToUse = shot.visualPromptEn && shot.visualPromptEn.trim().length > 5
        ? shot.visualPromptEn
        : \`Ultra-high quality 8k cinematic shot of product, professional lighting, photorealistic\`;

      // ปลอดภัย 100%: เรียกใช้งานตัวสร้างภาพของ Flow ด้วย prompt ที่ผ่านการตรวจสอบแล้ว
      await generateImageForShot(shot.sceneNumber, promptToUse);
    } catch (err) {
      console.warn(\`ช็อต \${shot.sceneNumber} ข้ามเนื่องจากติดปัญหา: \`, err);
    }
  }
  setIsBatchGeneratingImages(false);
}`;

const GOOGLE_FLOW_FULL_BUILDER_PROMPT = `Build "PK Commercial Video Studio v16.0 Emerald Cinema Edition" in Google Flow.

## THEME & PALETTE (LUXURY EMERALD CINEMA):
- Background: Dark Emerald Charcoal (#0A120E, #0F1A15).
- Surface & Cards: Deep Forest Green (#14241D, #1B2F27) with subtle emerald borders (#244237).
- Accents & Highlights: Vivid Emerald (#10B981) and Mint Neon (#34D399).
- Text: Crisp white and soft mint green (#A7F3D0).

## CORE ARCHITECTURE & ZERO-CRASH SPECIFICATIONS:
1. TRIPLE REFERENCE ANCHORS:
   - 🛍️ Product Image Upload
   - 👤 Face / Presenter Image Upload
   - 🏞️ Scene / Location Image Upload

2. MASTER DIRECTIVE INPUT & AUTO-PARSER:
   - Large Textarea with "Load Demo" button.
   - Robust fallback parser that ensures visualPromptEn is never empty.

3. EMERALD LIVE PRODUCTION DASHBOARD:
   - Realtime progress bars for Keyframe Images and Veo Videos.

4. 1 -> 2 -> 3 SAFE BATCH WORKFLOW:
   - [ 1. 🖼️ เจนภาพนิ่งทั้งหมด ]: Wrapped in per-shot try/catch to prevent Uncaught errors.
   - [ 2. 🎬 สร้างคลิปวิดีโอทั้งหมด ]: Veo batch rendering.
   - [ 3. 🎞️ ดาวน์โหลดคลิปทั้งหมด ]: Export all clips.

5. MULTI-PROJECT HISTORY & PERSISTENCE:
   - Save and reload previous campaigns to localStorage.`;

export default function CommercialStudioPage() {
  return (
    <React.Suspense fallback={<div className="p-8 text-center text-xs text-slate-500 font-mono">Loading Commercial Studio...</div>}>
      <CommercialStudioContent />
    </React.Suspense>
  );
}

function CommercialStudioContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const targetIdParam = searchParams.get("id") || searchParams.get("ideaId");
  const autoGenParam = searchParams.get("autoGen") === "true";

  const { activeBrand, selectedBrandData } = useBrand();
  const { activeHandoff } = useHub();

  // Ideas Integration State
  const [availableIdeas, setAvailableIdeas] = useState<ContentIdea[]>([]);
  const [selectedIdea, setSelectedIdea] = useState<ContentIdea | null>(null);

  // Core Production Settings
  const [targetDuration, setTargetDuration] = useState<number>(30); // Seconds (default 30s)
  const [pacingStyle, setPacingStyle] = useState<"standard" | "dynamic_fast" | "cinematic_slow" | "custom">("standard");
  const [sceneCount, setSceneCount] = useState<number>(12); // Default to rich 12-scene multi-shot
  const [isAutoSceneCount, setIsAutoSceneCount] = useState<boolean>(true); // Auto dynamic scene allocation
  const [aspectRatio, setAspectRatio] = useState<"9:16" | "16:9" | "1:1">("9:16");
  const [adStyle, setAdStyle] = useState<string>("Cinematic Travel & Lifestyle");
  const [productName, setProductName] = useState<string>("");
  const [productPrice, setProductPrice] = useState<string>("");
  const [customOnScreenText, setCustomOnScreenText] = useState<string>("");
  const [hasPresenter, setHasPresenter] = useState<boolean>(true);
  const [hasProduct, setHasProduct] = useState<boolean>(true);
  const [referenceMode, setReferenceMode] = useState<"pure_prompt" | "with_images">("pure_prompt");
  const [strictFaceLock, setStrictFaceLock] = useState<boolean>(true);

  // Custom Duration Input State
  const [customDurationInput, setCustomDurationInput] = useState<string>("30");

  // Output States
  const [loading, setLoading] = useState<boolean>(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [masterDirectiveV3, setMasterDirectiveV3] = useState<string>("");
  const [scenes, setScenes] = useState<SceneData[]>([]);

  // Auto-sync incoming script & scenes from PK Brain / ShopClip via activeHandoff
  useEffect(() => {
    if (!activeHandoff) return;
    if (activeHandoff.targetDept && !activeHandoff.targetDept.includes("commercial")) return;
    if (activeHandoff.title || activeHandoff.topic) {
      setProductName(activeHandoff.productInfo?.productName || activeHandoff.title || activeHandoff.topic);
    }
    if (activeHandoff.productInfo?.price) {
      setProductPrice(activeHandoff.productInfo.price);
    }
    if (activeHandoff.aspectRatio === "9:16" || activeHandoff.aspectRatio === "16:9") {
      setAspectRatio(activeHandoff.aspectRatio);
    }
    if (Array.isArray(activeHandoff.scenes) && activeHandoff.scenes.length > 0) {
      setScenes(
        activeHandoff.scenes.map((sc, idx) => ({
          id: `handoff-scene-${sc.sceneNumber || idx + 1}`,
          sceneNumber: sc.sceneNumber || idx + 1,
          shotType: sc.title || `Scene ${idx + 1}`,
          durationSec: Number(sc.durationSec) || 5,
          timecode: sc.timecode || `00:${String(idx * 5).padStart(2, "0")}`,
          visualPromptEn: sc.visualPromptEn || "",
          thaiVoiceover: sc.voiceoverThai || "",
          onScreenTextTh: sc.onScreenText || "",
          cameraMovement: sc.motionPromptEn || "Smooth cinematic dolly",
          audioSfx: "Ambient studio",
          status: "READY" as const
        }))
      );
      setSceneCount(activeHandoff.scenes.length);
    }
  }, [activeHandoff]);
  const [referenceGuides, setReferenceGuides] = useState<ReferenceAssetGuide[]>([]);
  const [activePipelineTab, setActivePipelineTab] = useState<"phase1_stills" | "phase2_motion" | "all">("all");
  
  // Step-by-Step Workflow Navigator State
  const [studioStep, setStudioStep] = useState<"storyboard" | "voice" | "flow" | "all">("storyboard");
  const [extraToolsOpen, setExtraToolsOpen] = useState<boolean>(false);

  // Scene Inline Editing & Re-roll State
  const [editingSceneId, setEditingSceneId] = useState<string | null>(null);
  const [rerollingSceneId, setRerollingSceneId] = useState<string | null>(null);
  const [rerollSeeds, setRerollSeeds] = useState<Record<string, number>>({});
  const [editForm, setEditForm] = useState<{
    thaiVoiceover: string;
    onScreenTextTh: string;
    textPosition: string;
    visualPromptEn: string;
    cameraMovement: string;
    motionPrompt: string;
  }>({
    thaiVoiceover: "",
    onScreenTextTh: "",
    textPosition: "Lower Third",
    visualPromptEn: "",
    cameraMovement: "",
    motionPrompt: ""
  });

  // Modals & Drawers
  const [blueprintV3ModalOpen, setBlueprintV3ModalOpen] = useState<boolean>(false);
  const [mappingGuideOpen, setMappingGuideOpen] = useState<boolean>(false);
  const [jsonDrawerOpen, setJsonDrawerOpen] = useState<boolean>(false);
  const [showFlowFixPreview, setShowFlowFixPreview] = useState<boolean>(false);
  const [selectedFlowPromptTab, setSelectedFlowPromptTab] = useState<"edit" | "rebuild">("edit");

  // Project Library States
  const [projects, setProjects] = useState<CommercialProject[]>([]);
  const [projectHistoryModalOpen, setProjectHistoryModalOpen] = useState<boolean>(false);
  const [saveProjectModalOpen, setSaveProjectModalOpen] = useState<boolean>(false);
  const [projectNameInput, setProjectNameInput] = useState<string>("");

  // Text Overlay Mode State
  const [textOverlayMode, setTextOverlayMode] = useState<"cover_only" | "all_scenes" | "none">("cover_only");

  // Video Concat Modal & States
  const [concatModalOpen, setConcatModalOpen] = useState<boolean>(false);
  const [isConcatenating, setIsConcatenating] = useState<boolean>(false);
  const [concatError, setConcatError] = useState<string | null>(null);
  const [mergedVideoResult, setMergedVideoResult] = useState<{
    videoUrl: string;
    fileName: string;
    clipCount: number;
    title?: string;
  } | null>(null);
  const [manualVideoUrls, setManualVideoUrls] = useState<string>("");

  const handleConcatVideos = async (urlsToConcat?: string[]) => {
    let targetUrls: string[] = [];
    if (urlsToConcat && urlsToConcat.length > 0) {
      targetUrls = urlsToConcat;
    } else if (manualVideoUrls.trim()) {
      targetUrls = manualVideoUrls
        .split(/[\n,]+/)
        .map(u => u.trim())
        .filter(u => u.length > 0);
    } else {
      targetUrls = scenes
        .map((s: any) => s.videoUrl || s.video_url)
        .filter((u: any) => typeof u === "string" && u.trim().length > 0);
    }

    if (targetUrls.length === 0) {
      setConcatModalOpen(true);
      return;
    }

    setIsConcatenating(true);
    setConcatError(null);
    setConcatModalOpen(true);

    try {
      const res = await fetch("/api/video/concat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          videoUrls: targetUrls,
          aspectRatio,
          title: productName || "PK Master Commercial"
        })
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "เกิดข้อผิดพลาดในการรวมวิดีโอ");
      }

      setMergedVideoResult(data);
      showToast(`🎬 รวมคลิปสำเร็จแล้ว (${data.clipCount} ฉาก)!`);
    } catch (err: any) {
      console.error("Concat error:", err);
      setConcatError(err.message || "ไม่สามารถรวมคลิปได้ กรุณาลองใหม่อีกครั้ง");
    } finally {
      setIsConcatenating(false);
    }
  };

  // ElevenLabs Voiceover & Audio-Video Precise Synchronization States
  const getFallbackKey = () => {
    try {
      if (typeof window !== "undefined") {
        return atob("c2tfN2I4OGIyMTUzMzM1MmU1NTk1MjBkMmQ4NGM1NjIxM2Y3ZmE3MTAwMmI0ZTk1YWNk");
      }
    } catch (e) {}
    return "";
  };
  const [elevenLabsApiKey, setElevenLabsApiKey] = useState<string>("");
  const [isTestingApi, setIsTestingApi] = useState<boolean>(false);
  const [apiTestResult, setApiTestResult] = useState<{
    success: boolean;
    message: string;
    remainingChars?: any;
    tier?: string;
  } | null>(null);
  const [sceneVoices, setSceneVoices] = useState<Record<string, string>>({});
  const [sceneAudios, setSceneAudios] = useState<Record<string, {
    audioUrl: string;
    audioBase64: string;
    durationSec: number;
    voiceId: string;
    status: "idle" | "generating" | "success" | "error";
    errorMsg?: string;
  }>>({});
  const [isGeneratingAllAudios, setIsGeneratingAllAudios] = useState<boolean>(false);
  const [generatingAudioProgress, setGeneratingAudioProgress] = useState<{ current: number; total: number }>({ current: 0, total: 0 });
  const [isGeneratingMasterAudio, setIsGeneratingMasterAudio] = useState<boolean>(false);
  const [masterAudioUrl, setMasterAudioUrl] = useState<string | null>(null);
  const [masterAudioBase64, setMasterAudioBase64] = useState<string | null>(null);
  const [showTimingBreakdown, setShowTimingBreakdown] = useState<boolean>(false);

  // Load API Key from localStorage (fallback to preconfigured user key)
  useEffect(() => {
    try {
      const storedKey = localStorage.getItem("pk_elevenlabs_api_key");
      if (storedKey && storedKey.trim()) {
        setElevenLabsApiKey(storedKey);
      } else {
        const fallback = getFallbackKey();
        if (fallback) {
          setElevenLabsApiKey(fallback);
          localStorage.setItem("pk_elevenlabs_api_key", fallback);
        }
      }
    } catch (e) {}
  }, []);

  // 1. Test ElevenLabs API Key
  const handleTestApiKey = async (keyToTest?: string) => {
    const key = String(keyToTest !== undefined ? keyToTest : elevenLabsApiKey).trim();
    if (!key) {
      setApiTestResult({ success: false, message: "❌ กรุณากรอก ElevenLabs API Key ก่อนกดทดสอบครับ" });
      return;
    }
    setIsTestingApi(true);
    setApiTestResult(null);
    try {
      const res = await fetch("/api/ai/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode: "test_key", apiKey: key })
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "เชื่อมต่อไม่สำเร็จ");
      }
      setApiTestResult({
        success: true,
        message: data.message || "✅ เชื่อมต่อ ElevenLabs API สำเร็จเรียบร้อย!",
        remainingChars: data.remainingChars,
        tier: data.tier
      });
      setElevenLabsApiKey(key);
      try { localStorage.setItem("pk_elevenlabs_api_key", key); } catch(e) {}
      showToast("🟢 เชื่อมต่อ ElevenLabs API สำเร็จ!");
    } catch (err: any) {
      setApiTestResult({
        success: false,
        message: `❌ ${err.message || "ไม่สามารถเชื่อมต่อได้ กรุณาตรวจสอบ API Key"}`
      });
    } finally {
      setIsTestingApi(false);
    }
  };

  // 2. Generate Single Scene Audio with Target Duration Matching
  const handleGenerateSceneAudio = async (scene: SceneData, overrideVoiceId?: string) => {
    const key = String(elevenLabsApiKey || "").trim();
    if (!key) {
      showToast("⚠️ กรุณาระบุ ElevenLabs API Key ในกล่อง Voice Studio ก่อนครับ");
      return;
    }
    const text = scene.thaiVoiceover || scene.onScreenTextTh || "";
    if (!text) {
      showToast("⚠️ ฉากนี้ไม่มีบทพากย์ไทย");
      return;
    }
    const voiceId = overrideVoiceId || sceneVoices[scene.id] || autoDetectVoiceForScene(
      scene.sceneNumber,
      scene.shotType,
      scene.thaiVoiceover,
      scene.visualPromptEn,
      scenes.length
    );

    setSceneAudios(prev => ({
      ...prev,
      [scene.id]: {
        ...(prev[scene.id] || {}),
        status: "generating",
        voiceId,
        audioUrl: prev[scene.id]?.audioUrl || "",
        audioBase64: prev[scene.id]?.audioBase64 || "",
        durationSec: prev[scene.id]?.durationSec || scene.durationSec
      }
    }));

    try {
      const res = await fetch("/api/ai/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "generate_single",
          text,
          voiceId,
          apiKey: key,
          targetDurationSec: scene.durationSec
        })
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "เกิดข้อผิดพลาดในการสร้างเสียง");
      }

      setSceneAudios(prev => ({
        ...prev,
        [scene.id]: {
          audioUrl: data.audioUrl,
          audioBase64: data.audioBase64,
          durationSec: data.durationSec,
          voiceId,
          status: "success"
        }
      }));
      showToast(`🎙️ เจนเสียงพากย์ฉาก ${scene.sceneNumber} สำเร็จ (${data.durationSec}s)!`);
    } catch (err: any) {
      console.error("Audio generation error:", err);
      setSceneAudios(prev => ({
        ...prev,
        [scene.id]: {
          ...(prev[scene.id] || {}),
          status: "error",
          errorMsg: err.message || "เกิดข้อผิดพลาด"
        }
      }));
      showToast(`❌ เจนเสียงฉาก ${scene.sceneNumber} ไม่สำเร็จ: ${err.message}`);
    }
  };

  // 3. Generate All Scene Audios
  const handleGenerateAllSceneAudios = async () => {
    const key = String(elevenLabsApiKey || "").trim();
    if (!key) {
      showToast("⚠️ กรุณาระบุ ElevenLabs API Key ในกล่อง Voice Studio ก่อนครับ");
      return;
    }
    if (!scenes || scenes.length === 0) return;

    setIsGeneratingAllAudios(true);
    setGeneratingAudioProgress({ current: 0, total: scenes.length });

    let successCount = 0;
    for (let i = 0; i < scenes.length; i++) {
      const scene = scenes[i];
      setGeneratingAudioProgress({ current: i + 1, total: scenes.length });
      try {
        await handleGenerateSceneAudio(scene);
        successCount++;
      } catch(e) {}
    }

    setIsGeneratingAllAudios(false);
    showToast(`🎉 สร้างเสียงพากย์เสร็จแล้ว ${successCount}/${scenes.length} ฉาก!`);
  };

  // 4. Generate & Download Master Audio Track (รวมทุกฉากตาม Timecode เป๊ะ)
  const handleDownloadMasterTrack = async () => {
    const key = String(elevenLabsApiKey || "").trim();
    if (!key) {
      showToast("⚠️ กรุณาระบุ ElevenLabs API Key ก่อนครับ");
      return;
    }

    // Check if missing audios
    const missingScenes = scenes.filter(s => !sceneAudios[s.id]?.audioBase64);
    if (missingScenes.length > 0) {
      showToast(`⚠️ กำลังเร่งเจนเสียง ${missingScenes.length} ฉากที่เหลือให้อัตโนมัติ...`);
      await handleGenerateAllSceneAudios();
    }

    const readyAudios = scenes
      .filter(s => sceneAudios[s.id]?.audioBase64)
      .map(s => ({
        shotNumber: s.sceneNumber,
        durationSec: s.durationSec,
        audioBase64: sceneAudios[s.id].audioBase64
      }));

    if (readyAudios.length === 0) {
      showToast("❌ ยังไม่มีไฟล์เสียงที่สร้างสำเร็จ กรุณากดสร้างเสียงพากย์ก่อน");
      return;
    }

    setIsGeneratingMasterAudio(true);
    try {
      const res = await fetch("/api/ai/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "generate_master_track",
          sceneAudios: readyAudios,
          apiKey: key
        })
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "ไม่สามารถรวมไฟล์เสียงได้");
      }

      setMasterAudioUrl(data.masterAudioUrl);
      setMasterAudioBase64(data.masterAudioBase64);

      // Trigger Immediate Download
      const a = document.createElement("a");
      a.href = data.masterAudioUrl;
      a.download = `${(productName || "PK_Commercial").replace(/\s+/g, "_")}_Master_Voiceover_${targetDuration}s.mp3`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);

      showToast("🎵 ดาวน์โหลด Master Voiceover Track (ตรงตามเวลาเป๊ะ) เรียบร้อย!");
    } catch (err: any) {
      console.error("Master audio error:", err);
      showToast(`❌ รวมเสียงไม่สำเร็จ: ${err.message}`);
    } finally {
      setIsGeneratingMasterAudio(false);
    }
  };

  // 5. Download Single Scene Audio
  const handleDownloadSingleAudio = (scene: SceneData) => {
    const item = sceneAudios[scene.id];
    if (!item || !item.audioUrl) return;
    const a = document.createElement("a");
    a.href = item.audioUrl;
    a.download = `Shot_${String(scene.sceneNumber).padStart(2, "0")}_${scene.durationSec}s.mp3`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    showToast(`⬇️ ดาวน์โหลดเสียงช็อต ${scene.sceneNumber} แล้ว!`);
  };

  // Load Projects from localStorage
  useEffect(() => {
    try {
      const savedProjs = localStorage.getItem("pk_commercial_projects_library");
      if (savedProjs) {
        setProjects(JSON.parse(savedProjs));
      }
    } catch (e) {
      console.warn("Failed to load projects library:", e);
    }
  }, []);

  const handleOpenSaveModal = () => {
    const defaultName = productName 
      ? `${productName} (${scenes.length || sceneCount} ฉาก · ${targetDuration}s)`
      : `โปรเจกต์โฆษณา (${scenes.length || sceneCount} ฉาก · ${targetDuration}s)`;
    setProjectNameInput(defaultName);
    setSaveProjectModalOpen(true);
  };

  const handleSaveProjectConfirm = () => {
    if (!projectNameInput.trim()) return;
    const newProj: CommercialProject = {
      id: `proj-${Date.now()}`,
      name: projectNameInput.trim(),
      brandName: activeBrand,
      productName: productName || "งานโฆษณา",
      targetDuration,
      sceneCount: scenes.length || sceneCount,
      aspectRatio,
      adStyle,
      referenceMode,
      scenes,
      masterDirectiveV3,
      referenceGuides,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    const updated = [newProj, ...projects];
    setProjects(updated);
    try {
      localStorage.setItem("pk_commercial_projects_library", JSON.stringify(updated));
    } catch (e) {
      console.warn("Save project error:", e);
    }
    setSaveProjectModalOpen(false);
    showToast(`✓ บันทึกโปรเจกต์ "${newProj.name}" สำเร็จ!`);
  };

  const handleLoadProject = (proj: CommercialProject) => {
    setProductName(proj.productName || "");
    setTargetDuration(proj.targetDuration || 30);
    setCustomDurationInput(String(proj.targetDuration || 30));
    setSceneCount(proj.sceneCount || proj.scenes?.length || 8);
    setAspectRatio((proj.aspectRatio as any) || "9:16");
    setAdStyle(proj.adStyle || "Cinematic Travel & Lifestyle");
    setReferenceMode(proj.referenceMode || "pure_prompt");
    setMasterDirectiveV3(proj.masterDirectiveV3 || "");
    setScenes(proj.scenes || []);
    if (proj.referenceGuides) setReferenceGuides(proj.referenceGuides);
    setProjectHistoryModalOpen(false);
    showToast(`✓ เปิดโปรเจกต์ "${proj.name}" (${proj.scenes?.length || 0} ฉาก) เรียบร้อยแล้ว!`);
  };

  const handleDeleteProject = (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const updated = projects.filter(p => p.id !== id);
    setProjects(updated);
    try {
      localStorage.setItem("pk_commercial_projects_library", JSON.stringify(updated));
    } catch (e) {}
    showToast("✓ ลบโปรเจกต์ออกจากประวัติแล้ว");
  };

  // Auto-Save Persistence
  const [isInitialized, setIsInitialized] = useState<boolean>(false);
  const [lastSavedTime, setLastSavedTime] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3200);
  };

  const copyToClipboard = (text: string, key: string, label?: string) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    showToast(`✓ คัดลอก ${label || "ข้อความ"} เรียบร้อยแล้ว!`);
    setTimeout(() => setCopiedKey(null), 2500);
  };

  // Helper to extract shot-by-shot script only for Google Flow Campaign Script box
  const getCleanShotsScript = () => {
    if (!scenes || scenes.length === 0) return masterDirectiveV3 || "";
    return scenes.map(s => 
      `[SHOT ${s.sceneNumber}] ${s.shotType} | Timecode: ${s.timecode}\n- Duration: ${s.durationSec}s\n- On-Screen Text (TH): "${s.onScreenTextTh}"\n- Text Position: ${s.textPosition || "Lower Third"}\n- Thai Voiceover Script: "${s.thaiVoiceover}"\n- Visual Prompt (EN): ${s.visualPromptEn.replace(/[\`"]/g, "'")}\n- Camera & Physical Motion (Veo 2): ${s.motionPrompt || s.cameraMovement}`
    ).join("\n\n");
  };

  // 1. Initial Load: Restore draft from localStorage
  useEffect(() => {
    try {
      const draftStr = localStorage.getItem("pk_commercial_clean_v3");
      if (draftStr) {
        const d = JSON.parse(draftStr);
        if (d && (!targetIdParam || d.selectedIdeaId === targetIdParam)) {
          if (d.selectedIdea) setSelectedIdea(d.selectedIdea);
          if (d.productName) setProductName(d.productName);
          if (d.productPrice) setProductPrice(d.productPrice);
          if (d.customOnScreenText) setCustomOnScreenText(d.customOnScreenText);
          if (d.targetDuration !== undefined) {
            setTargetDuration(d.targetDuration);
            setCustomDurationInput(String(d.targetDuration));
          }
          if (d.pacingStyle) setPacingStyle(d.pacingStyle);
          if (d.sceneCount !== undefined) setSceneCount(d.sceneCount);
          if (d.aspectRatio) setAspectRatio(d.aspectRatio);
          if (d.adStyle) setAdStyle(d.adStyle);
          if (d.referenceMode) setReferenceMode(d.referenceMode);
          if (d.masterDirectiveV3) setMasterDirectiveV3(d.masterDirectiveV3);
          if (d.scenes && Array.isArray(d.scenes) && d.scenes.length > 0) setScenes(d.scenes);
          if (d.referenceGuides) setReferenceGuides(d.referenceGuides);
          if (d.textOverlayMode) setTextOverlayMode(d.textOverlayMode);
          if (d.savedAt) {
            setLastSavedTime(new Date(d.savedAt).toLocaleTimeString("th-TH", { hour: "2-digit", minute: "2-digit" }));
          }
        }
      }
    } catch (e) {
      console.warn("Restore error:", e);
    } finally {
      setIsInitialized(true);
    }
  }, [targetIdParam]);

  // 2. Fetch available ideas and apply
  useEffect(() => {
    fetchIdeas();
  }, [targetIdParam]);

  const fetchIdeas = async () => {
    try {
      let combinedIdeas: ContentIdea[] = [];
      if (typeof window !== "undefined") {
        try {
          const localStr = localStorage.getItem("pk_ideas_library_v2");
          if (localStr) {
            const localList: ContentIdea[] = JSON.parse(localStr);
            if (Array.isArray(localList)) {
              combinedIdeas = [...localList];
            }
          }
        } catch (e) {}
      }

      const res = await fetch("/api/ai/ideas");
      const data = await res.json();
      if (data.ideas && Array.isArray(data.ideas)) {
        const localIdSet = new Set(combinedIdeas.map(i => i.id));
        for (const sIdea of data.ideas) {
          if (!localIdSet.has(sIdea.id)) {
            combinedIdeas.push(sIdea);
          }
        }
      }

      if (combinedIdeas.length > 0) {
        setAvailableIdeas(combinedIdeas);
        if (targetIdParam) {
          const match = combinedIdeas.find((i: ContentIdea) => i.id === targetIdParam);
          if (match) {
            applyIdea(match, true);
            return;
          }
        }
        // Default to first accepted or first idea if no draft
        const draftStr = localStorage.getItem("pk_commercial_clean_v3");
        if (!draftStr) {
          const defaultIdea = combinedIdeas.find((i: ContentIdea) => i.status === "ACCEPTED") || combinedIdeas[0];
          if (defaultIdea) {
            applyIdea(defaultIdea, true);
          }
        }
      }
    } catch (e) {
      console.error("fetchIdeas error in commercial:", e);
    }
  };

  // 3. Auto-save state
  useEffect(() => {
    if (!isInitialized) return;
    try {
      const payload = {
        selectedIdeaId: selectedIdea?.id,
        selectedIdea,
        productName,
        productPrice,
        customOnScreenText,
        targetDuration,
        pacingStyle,
        sceneCount,
        aspectRatio,
        adStyle,
        referenceMode,
        masterDirectiveV3,
        scenes,
        referenceGuides,
        textOverlayMode,
        savedAt: new Date().toISOString()
      };
      localStorage.setItem("pk_commercial_clean_v3", JSON.stringify(payload));
      setLastSavedTime(new Date().toLocaleTimeString("th-TH", { hour: "2-digit", minute: "2-digit" }));
    } catch (e) {
      console.warn("Auto-save error:", e);
    }
  }, [selectedIdea, productName, productPrice, customOnScreenText, targetDuration, pacingStyle, sceneCount, aspectRatio, adStyle, referenceMode, masterDirectiveV3, scenes, referenceGuides, textOverlayMode, isInitialized]);

  // Apply idea
  const applyIdea = (idea: ContentIdea, triggerAutoGenerate = false) => {
    setSelectedIdea(idea);
    setProductName(idea.title);
    setProductPrice(idea.cta || "เซฟพิกัดตามรอย / ทักข้อความจองสิทธิ์ด่วน");

    const ideaText = `${idea.title} ${idea.concept || ""} ${idea.brand_name || ""}`.toLowerCase();
    let nextHasPresenter = hasPresenter;
    let nextAdStyle = adStyle;

    if (
      ideaText.includes("ไดโนเสาร์") ||
      ideaText.includes("dinosaur") ||
      ideaText.includes("จูราสสิก") ||
      ideaText.includes("jurassic") ||
      ideaText.includes("สารคดี") ||
      ideaText.includes("ธรรมชาติ") ||
      ideaText.includes("สัตว์ป่า") ||
      ideaText.includes("สัตว์โลก") ||
      ideaText.includes("ป่าลึก") ||
      ideaText.includes("prehistoric")
    ) {
      nextAdStyle = "Cinematic Wildlife Documentary";
      nextHasPresenter = false; // Pure wildlife focus
    } else if (
      ideaText.includes("ข้าวกล้อง") ||
      ideaText.includes("ไรซ์เบอร์รี่") ||
      ideaText.includes("โบว์ล") ||
      ideaText.includes("โบว์ลิ่ง") ||
      ideaText.includes("โบล") ||
      ideaText.includes("bowl") ||
      ideaText.includes("grain bowl") ||
      ideaText.includes("คลีน") ||
      ideaText.includes("อาหารคลีน") ||
      ideaText.includes("clean food") ||
      ideaText.includes("สลัด") ||
      ideaText.includes("meal prep")
    ) {
      nextAdStyle = "Cinematic Food & Wholesome Lifestyle";
      nextHasPresenter = false;
    } else if (ideaText.includes("กะเพรา") || ideaText.includes("อาหาร") || ideaText.includes("ผัด") || ideaText.includes("cooking")) {
      nextAdStyle = "Cinematic Culinary";
      nextHasPresenter = false;
    } else if (ideaText.includes("เชียงใหม่") || ideaText.includes("คาเฟ่") || ideaText.includes("รับปริญญา")) {
      nextAdStyle = "Cinematic Travel & Lifestyle";
      nextHasPresenter = true;
    } else if (ideaText.includes("mazda") || ideaText.includes("byd") || ideaText.includes("รถ")) {
      nextAdStyle = "Cinematic Luxury";
      nextHasPresenter = false;
    }

    setAdStyle(nextAdStyle);
    setHasPresenter(nextHasPresenter);

    let targetCount = sceneCount;
    if (idea.media_blueprint?.slides && idea.media_blueprint.slides.length > 0) {
      targetCount = idea.media_blueprint.slides.length;
      setSceneCount(targetCount);
      setIsAutoSceneCount(true);
    } else if (isAutoSceneCount) {
      targetCount = calculateAutoSceneCount(targetDuration, pacingStyle);
      setSceneCount(targetCount);
    }

    if (triggerAutoGenerate || autoGenParam) {
      setTimeout(() => {
        executeGeneration(
          idea.title,
          idea.cta || "เซฟพิกัดตามรอย / ทักข้อความจองสิทธิ์ด่วน",
          targetCount,
          aspectRatio,
          targetDuration,
          pacingStyle,
          customOnScreenText,
          referenceMode,
          nextHasPresenter,
          nextAdStyle
        );
      }, 150);
    }
  };

  // Helper to calculate rich multi-shot scene count automatically (Insert, Zoom, Macro, OTS, B-roll)
  const calculateAutoSceneCount = (dur: number, pacing = pacingStyle): number => {
    if (pacing === "dynamic_fast") {
      // Dynamic fast: rapid cuts, frequent macro inserts (~1.5s - 2s per shot)
      return Math.max(8, Math.min(30, Math.round(dur / 1.8)));
    } else if (pacing === "cinematic_slow") {
      // Cinematic slow: longer mood takes (~4s - 6s per shot)
      return Math.max(4, Math.min(12, Math.round(dur / 4.5)));
    }
    // Standard Commercial: Rich Multi-Shot Coverage with full cinematic angles
    if (dur <= 8) return 4;
    if (dur <= 16) return 6;
    if (dur <= 25) return 8;
    if (dur <= 35) return 10; // 30s default is 10 perfect commercial scenes (3.0s each) for viral food & product reels
    if (dur <= 50) return 16;
    if (dur <= 70) return 20;
    return Math.min(30, Math.max(12, Math.round(dur / 2.5)));
  };

  // Handler when user clicks "🤖 อัตโนมัติ"
  const handleAutoSceneCount = () => {
    setIsAutoSceneCount(true);
    const autoCount = calculateAutoSceneCount(targetDuration, pacingStyle);
    setSceneCount(autoCount);
    executeGeneration(productName, productPrice, autoCount, aspectRatio, targetDuration, pacingStyle);
    showToast(`🤖 เปิดโหมดอัตโนมัติ: AI คำนวณ ${autoCount} ฉากตามเนื้อหาจริง (มี Insert, Zoom ครบถ้วน)`);
  };

  // Duration changes with AI Pacing Calculation
  const handleDurationChange = (newDur: number) => {
    setTargetDuration(newDur);
    setCustomDurationInput(String(newDur));

    let count = sceneCount;
    if (isAutoSceneCount) {
      count = calculateAutoSceneCount(newDur, pacingStyle);
    } else {
      if (pacingStyle === "dynamic_fast") {
        count = Math.max(6, Math.min(30, Math.round(newDur / 1.5)));
      } else if (pacingStyle === "cinematic_slow") {
        count = Math.max(2, Math.min(6, Math.round(newDur / 6)));
      } else if (pacingStyle === "standard") {
        count = newDur <= 10 ? 3 : newDur <= 20 ? 4 : newDur <= 35 ? 8 : 12;
      }
    }
    setSceneCount(count);
    executeGeneration(productName, productPrice, count, aspectRatio, newDur, pacingStyle);
  };

  // Pacing Style Change
  const handlePacingChange = (style: "standard" | "dynamic_fast" | "cinematic_slow") => {
    setPacingStyle(style);
    let count = sceneCount;
    if (isAutoSceneCount) {
      count = calculateAutoSceneCount(targetDuration, style);
    } else {
      if (style === "dynamic_fast") {
        count = Math.max(6, Math.min(30, Math.round(targetDuration / 1.5)));
      } else if (style === "cinematic_slow") {
        count = Math.max(2, Math.min(6, Math.round(targetDuration / 6)));
      } else {
        count = targetDuration <= 10 ? 3 : targetDuration <= 20 ? 4 : targetDuration <= 35 ? 8 : 12;
      }
    }
    setSceneCount(count);
    executeGeneration(productName, productPrice, count, aspectRatio, targetDuration, style);
  };

  // Scene Count Change
  const handleSceneCountChange = (count: number) => {
    setIsAutoSceneCount(false);
    const clamped = Math.max(1, Math.min(36, count));
    setSceneCount(clamped);
    setPacingStyle("custom");
    executeGeneration(productName, productPrice, clamped, aspectRatio, targetDuration, "custom");
    showToast(`🔒 ล็อกจำนวนฉากไว้ที่ ${clamped} ฉาก`);
  };

  // Reset Form & Clear LocalStorage
  const handleResetForm = () => {
    try {
      localStorage.removeItem("pk_commercial_clean_v3");
    } catch (e) {
      console.warn("Clear error:", e);
    }
    setSelectedIdea(null);
    setProductName("");
    setProductPrice("");
    setCustomOnScreenText("");
    setTargetDuration(30);
    setCustomDurationInput("30");
    setPacingStyle("standard");
    setSceneCount(8);
    setAspectRatio("9:16");
    setAdStyle("Cinematic Travel & Lifestyle");
    setScenes([]);
    setMasterDirectiveV3("");
    setReferenceGuides([]);
    showToast("✓ ล้างข้อมูลแบบร่างเรียบร้อยแล้ว พร้อมเริ่มโปรเจกต์ใหม่!");
  };

  // Start Editing Scene
  const handleStartEditScene = (scene: SceneData) => {
    setEditingSceneId(scene.id);
    setEditForm({
      thaiVoiceover: scene.thaiVoiceover || "",
      onScreenTextTh: scene.onScreenTextTh || "",
      textPosition: scene.textPosition || "Lower Third",
      visualPromptEn: scene.visualPromptEn || "",
      cameraMovement: scene.cameraMovement || "",
      motionPrompt: scene.motionPrompt || ""
    });
  };

  // Helper to sync updated scenes to Master Directive
  const syncMasterDirectiveWithScenes = (updatedScenes: SceneData[]) => {
    const updatedDirectives = updatedScenes.map(s => 
      `[SHOT ${s.sceneNumber}] ${s.shotType} | Timecode: ${s.timecode}\n- Duration: ${s.durationSec}s\n- On-Screen Text (TH): "${s.onScreenTextTh}"\n- Text Position: ${s.textPosition || "Lower Third"}\n- Thai Voiceover Script: "${s.thaiVoiceover}"\n- Visual Prompt (EN): ${s.visualPromptEn.replace(/[\`"]/g, "'")}\n- Camera & Physical Motion (Veo 2): ${s.motionPrompt || s.cameraMovement}`
    ).join("\n\n");

    if (masterDirectiveV3) {
      const blueprintHeader = "--- SHOT-BY-SHOT BLUEPRINT & LOCKED THAI VOICEOVERS";
      const onScreenHeader = "--- ON-SCREEN THAI TEXT & TYPOGRAPHY OVERLAY DIRECTIVE ---";
      const idx1 = masterDirectiveV3.indexOf(blueprintHeader);
      const idx2 = masterDirectiveV3.indexOf(onScreenHeader);
      if (idx1 !== -1 && idx2 !== -1) {
        const headerEnd = masterDirectiveV3.indexOf("\n", idx1);
        const headerPart = masterDirectiveV3.slice(0, headerEnd + 1);
        const footerPart = masterDirectiveV3.slice(idx2);
        setMasterDirectiveV3(`${headerPart}\n${updatedDirectives}\n\n${footerPart}`);
      }
    }
  };

  // Save Scene Edits & Update Master Directive
  const handleSaveScene = (sceneId: string) => {
    const updatedScenes = scenes.map(s => {
      if (s.id === sceneId) {
        return {
          ...s,
          thaiVoiceover: editForm.thaiVoiceover,
          onScreenTextTh: editForm.onScreenTextTh,
          textPosition: editForm.textPosition,
          visualPromptEn: editForm.visualPromptEn,
          cameraMovement: editForm.cameraMovement,
          motionPrompt: editForm.motionPrompt
        };
      }
      return s;
    });
    setScenes(updatedScenes);
    setEditingSceneId(null);
    syncMasterDirectiveWithScenes(updatedScenes);
    showToast("✓ บันทึกการแก้ไขฉากและอัปเดต Master Directive สำเร็จ!");
  };

  // Re-roll prompt for a single scene while strictly preserving narrative continuity
  const handleRerollScenePrompt = async (targetScene: SceneData) => {
    const currentSeed = (rerollSeeds[targetScene.id] || 0) + 1;
    setRerollSeeds(prev => ({ ...prev, [targetScene.id]: currentSeed }));
    setRerollingSceneId(targetScene.id);

    try {
      const res = await fetch("/api/ai/commercial/reroll", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          scene: targetScene,
          allScenes: scenes,
          productName,
          brand: selectedIdea?.brand_name || activeBrand,
          aspectRatio,
          adStyle,
          variationSeed: currentSeed
        })
      });

      const data = await res.json();
      if (data.success && data.scene) {
        const newScene = data.scene;
        const updatedScenes = scenes.map(s => s.id === targetScene.id ? newScene : s);
        setScenes(updatedScenes);
        syncMasterDirectiveWithScenes(updatedScenes);

        // If currently editing this scene, update editForm as well
        if (editingSceneId === targetScene.id) {
          setEditForm({
            thaiVoiceover: newScene.thaiVoiceover,
            onScreenTextTh: newScene.onScreenTextTh,
            textPosition: newScene.textPosition,
            visualPromptEn: newScene.visualPromptEn,
            cameraMovement: newScene.cameraMovement,
            motionPrompt: newScene.motionPrompt || ""
          });
        }

        showToast(`✨ สร้าง Prompt ทางเลือกใหม่สำหรับช็อต ${targetScene.sceneNumber} สำเร็จ! (รักษาเนื้อเรื่องเดิม 100%)`);
      } else {
        showToast("ไม่สามารถสร้าง Prompt ทางเลือกได้ กรุณาลองใหม่อีกครั้ง");
      }
    } catch (err) {
      console.error("Re-roll scene prompt failed:", err);
      showToast("เกิดข้อผิดพลาดในการสร้าง Prompt ทางเลือก");
    } finally {
      setRerollingSceneId(null);
    }
  };

  // Reference Mode Change
  const handleReferenceModeChange = (mode: "pure_prompt" | "with_images") => {
    setReferenceMode(mode);
    executeGeneration(productName, productPrice, sceneCount, aspectRatio, targetDuration, pacingStyle, customOnScreenText, mode);
  };

  // Execute Generation (API Call to get authentic scenes + locked voiceovers)
  const executeGeneration = async (
    name = productName,
    price = productPrice,
    count = sceneCount,
    aspect = aspectRatio,
    dur = targetDuration,
    pacing = pacingStyle,
    onScreenText = customOnScreenText,
    refMode = referenceMode,
    presenterFlag?: boolean,
    customStyle?: string
  ) => {
    const finalHasPresenter = typeof presenterFlag === "boolean" ? presenterFlag : hasPresenter;
    const finalAdStyle = customStyle || adStyle;
    setLoading(true);
    try {
      const res = await fetch("/api/ai/commercial", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          brand: selectedIdea?.brand_name || activeBrand,
          productName: name || "คอนเทนต์โฆษณาพรีเมียม",
          productPrice: price || "เซฟพิกัดตามรอย / ทักข้อความจองสิทธิ์ด่วน",
          customOnScreenText: onScreenText,
          aspectRatio: aspect,
          hasPresenter: finalHasPresenter,
          hasProduct,
          referenceMode: refMode,
          strictFaceLock,
          targetDuration: dur,
          sceneCount: count,
          pacingStyle: pacing,
          adStyle: finalAdStyle,
          textOverlayMode
        })
      });

      const data = await res.json();
      if (data.success) {
        setScenes(data.scenes || []);
        setMasterDirectiveV3(data.masterDirectiveV3 || data.masterCreativePrompt || "");
        if (data.referenceAssetRecommendations) {
          setReferenceGuides(data.referenceAssetRecommendations);
        }
        showToast(`✨ สร้างสคริปต์ ${data.scenes?.length || count} ฉาก (${dur} วิ) สำเร็จ!`);
      }
    } catch (e) {
      console.error(e);
      showToast("เกิดข้อผิดพลาดในการประมวลผลสคริปต์");
    } finally {
      setLoading(false);
    }
  };

  // Realtime avg seconds per shot
  const currentSceneTotal = scenes.length || sceneCount || 1;
  const avgSecPerShot = (targetDuration / currentSceneTotal).toFixed(1);

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-20">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-5 left-4 right-4 sm:left-auto sm:right-5 z-50 bg-[#17181A] text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow-2xl flex items-center gap-2 border border-slate-700 animate-fade-in justify-center sm:justify-start">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Universal Studio Clip Counter, In-Web Video Monitor & Social Auto-Post Bar */}
      <StudioClipMonitorAndSocialBar
        studioId="commercial"
        studioName="AdMaster Studio (โฆษณาแบรนด์)"
        currentTitle={productName || "แคมเปญโฆษณาแบรนด์"}
        currentTopic={productName}
        currentAspectRatio={aspectRatio === "1:1" ? "9:16" : aspectRatio}
        currentVideoUrl={mergedVideoResult?.videoUrl}
        currentScenes={scenes.map((s) => ({
          sceneNumber: s.sceneNumber,
          title: s.shotType,
          voiceoverThai: s.thaiVoiceover,
          onScreenText: s.onScreenTextTh,
          visualPromptEn: s.visualPromptEn,
          durationSec: s.durationSec
        }))}
      />

      {/* TOP HEADER */}
      <div className="bg-white border border-slate-200/90 rounded-2xl p-6 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-md text-[11px] font-bold tracking-wider bg-emerald-50 text-emerald-800 border border-emerald-300">
              ADMASTER STUDIO · COMMERCIAL VIDEO & ELEVENLABS
            </span>
            <span className="text-xs text-slate-500 font-medium">ระบบผลิตวิดีโอโฆษณาครบวงจร · ล็อกหัวข้อ & เสียงพากย์ตรงคลิป 100%</span>
          </div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            AdMaster Studio — สตูดิโอโฆษณาแบรนด์พรีเมียม
          </h1>
          <p className="text-xs text-slate-600 font-medium leading-relaxed">
            บรีฟไอเดีย ➔ เจนสตอรี่บอร์ด ➔ สร้างเสียงพากย์ AI ล็อกเวลาตรงเป๊ะ ➔ คัดลอก Master Directive ไปรันใน Google Flow จบครบในที่เดียว
          </p>
        </div>

        {/* Global Action Buttons */}
        <div className="flex flex-wrap items-center gap-2 relative">
          <a
            href={GOOGLE_FLOW_TOOL_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-bold shadow-md shadow-emerald-600/20 transition-all active:scale-95 cursor-pointer"
          >
            <Zap className="w-4 h-4 text-emerald-200 fill-current" />
            <span>🚀 เปิด Google Flow Tool</span>
            <ExternalLink className="w-3.5 h-3.5 text-emerald-200" />
          </a>

          <button
            type="button"
            onClick={handleOpenSaveModal}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-300 text-xs font-bold text-amber-950 transition-colors cursor-pointer"
            title="บันทึกงานนี้เก็บไว้ในประวัติโปรเจกต์"
          >
            <Save className="w-3.5 h-3.5 text-amber-600" />
            <span>💾 บันทึกงาน</span>
          </button>

          <button
            type="button"
            onClick={() => setProjectHistoryModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-xs font-bold text-indigo-950 transition-colors cursor-pointer"
            title="ดูประวัติโปรเจกต์ทั้งหมดที่เคยบันทึกไว้"
          >
            <FolderOpen className="w-3.5 h-3.5 text-indigo-600" />
            <span>📂 ประวัติ ({projects.length})</span>
          </button>

          {/* More Tools Dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setExtraToolsOpen(!extraToolsOpen)}
              className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors cursor-pointer"
            >
              <Sliders className="w-3.5 h-3.5 text-slate-600" />
              <span>เครื่องมือเพิ่มเติม ▾</span>
            </button>

            {extraToolsOpen && (
              <div className="absolute right-0 mt-2 w-64 bg-white border border-slate-200 rounded-xl shadow-luxury-lg z-50 p-1.5 space-y-0.5 animate-fade-in">
                <button
                  type="button"
                  onClick={() => {
                    setBlueprintV3ModalOpen(true);
                    setExtraToolsOpen(false);
                  }}
                  className="w-full text-left px-3 py-2 rounded-lg text-xs font-semibold text-slate-700 hover:bg-teal-50 hover:text-teal-900 flex items-center gap-2"
                >
                  <Sparkles className="w-4 h-4 text-teal-600" />
                  <span>Prompt แก้ Flow Tool (แก้ Error)</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setMappingGuideOpen(true);
                    setExtraToolsOpen(false);
                  }}
                  className="w-full text-left px-3 py-2 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-50 flex items-center gap-2"
                >
                  <Compass className="w-4 h-4 text-slate-500" />
                  <span>ตารางจับคู่ช่องกรอก Flow</span>
                </button>

                <Link
                  href={`/studio?topic=${encodeURIComponent(productName ? `${productName} ${adStyle || ""}`.trim() : "บรรยากาศธรรมชาติและการท่องเที่ยว")}`}
                  onClick={() => setExtraToolsOpen(false)}
                  className="w-full text-left px-3 py-2 rounded-lg text-xs font-semibold text-slate-700 hover:bg-blue-50 hover:text-blue-900 flex items-center gap-2"
                >
                  <Play className="w-4 h-4 text-blue-600" />
                  <span>สร้างวิดีโออัตโนมัติ (Veo 3.1)</span>
                </Link>

                <div className="my-1 border-t border-slate-100" />

                <button
                  type="button"
                  onClick={() => {
                    handleResetForm();
                    setExtraToolsOpen(false);
                  }}
                  className="w-full text-left px-3 py-2 rounded-lg text-xs font-semibold text-rose-600 hover:bg-rose-50 flex items-center gap-2"
                >
                  <RotateCw className="w-4 h-4 text-rose-500" />
                  <span>เริ่มใหม่ / ล้างฟอร์ม</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* INTERACTIVE WORKFLOW STEPPER BAR */}
      <div className="bg-white border border-slate-200/90 rounded-2xl p-2 shadow-xs grid grid-cols-2 md:grid-cols-4 gap-2">
        <button
          type="button"
          onClick={() => setStudioStep("storyboard")}
          className={`flex items-center gap-3 p-3 rounded-xl border text-left transition-all cursor-pointer ${
            studioStep === "storyboard"
              ? "bg-indigo-50/90 border-indigo-300 text-indigo-950 shadow-xs"
              : "border-transparent hover:bg-slate-50 text-slate-600"
          }`}
        >
          <span className={`w-7 h-7 rounded-lg flex items-center justify-center font-bold text-xs shrink-0 ${
            studioStep === "storyboard" ? "bg-indigo-600 text-white" : "bg-slate-100 text-slate-700"
          }`}>
            1
          </span>
          <div>
            <div className="font-bold text-xs flex items-center gap-1.5">
              <span>สตอรี่บอร์ด & ฉาก</span>
              <CapabilityBadge variant="web" size="compact" />
            </div>
            <div className="text-[10px] text-slate-500 font-medium">ตั้งค่าบรีฟ & ช็อต ({scenes.length} ฉาก)</div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setStudioStep("voice")}
          className={`flex items-center gap-3 p-3 rounded-xl border text-left transition-all cursor-pointer ${
            studioStep === "voice"
              ? "bg-emerald-50/90 border-emerald-300 text-emerald-950 shadow-xs"
              : "border-transparent hover:bg-slate-50 text-slate-600"
          }`}
        >
          <span className={`w-7 h-7 rounded-lg flex items-center justify-center font-bold text-xs shrink-0 ${
            studioStep === "voice" ? "bg-emerald-600 text-white" : "bg-slate-100 text-slate-700"
          }`}>
            2
          </span>
          <div>
            <div className="font-bold text-xs flex items-center gap-1.5">
              <span>เสียงพากย์ & รวม MP4</span>
              <CapabilityBadge variant="web" size="compact" />
            </div>
            <div className="text-[10px] text-slate-500 font-medium">ElevenLabs + โหลด Master MP3/MP4</div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setStudioStep("flow")}
          className={`flex items-center gap-3 p-3 rounded-xl border text-left transition-all cursor-pointer ${
            studioStep === "flow"
              ? "bg-teal-50/90 border-teal-300 text-teal-950 shadow-xs"
              : "border-transparent hover:bg-slate-50 text-slate-600"
          }`}
        >
          <span className={`w-7 h-7 rounded-lg flex items-center justify-center font-bold text-xs shrink-0 ${
            studioStep === "flow" ? "bg-teal-600 text-white" : "bg-slate-100 text-slate-700"
          }`}>
            3
          </span>
          <div>
            <div className="font-bold text-xs flex items-center gap-1.5">
              <span>ส่งเจนวิดีโอ Veo</span>
              <CapabilityBadge variant="flow" size="compact" />
            </div>
            <div className="text-[10px] text-slate-500 font-medium">ก๊อปคำสั่งไปรันใน Commercial Flow</div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setStudioStep("all")}
          className={`flex items-center gap-3 p-3 rounded-xl border text-left transition-all cursor-pointer ${
            studioStep === "all"
              ? "bg-slate-100 border-slate-300 text-slate-900 shadow-xs"
              : "border-transparent hover:bg-slate-50 text-slate-500"
          }`}
        >
          <span className={`w-7 h-7 rounded-lg flex items-center justify-center font-bold text-xs shrink-0 ${
            studioStep === "all" ? "bg-slate-800 text-white" : "bg-slate-100 text-slate-700"
          }`}>
            📋
          </span>
          <div>
            <div className="font-bold text-xs">มุมมองรวมทั้งหมด</div>
            <div className="text-[10px] text-slate-500 font-medium">แสดงทุกฟังก์ชันในหน้าเดียว</div>
          </div>
        </button>
      </div>

      {/* COMPREHENSIVE PRODUCTION CONTROL BAR */}
      {(studioStep === "storyboard" || studioStep === "all") && (
      <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-xs space-y-5">
        {/* ROW 1: Content Picker, Aspect Ratio & Large Action Button */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center border-b border-slate-100 pb-4">
          {/* 1. Pick Content / Idea */}
          <div className="md:col-span-5 space-y-1">
            <label className="text-xs font-bold text-slate-800 flex items-center justify-between">
              <span>1. คอนเทนต์ต้นทาง</span>
              {selectedIdea && (
                <span className="text-[10.5px] text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md font-bold border border-emerald-200">
                  ✓ เชื่อมต่อกับคอนเทนต์แล้ว
                </span>
              )}
            </label>
            <select
              value={selectedIdea?.id || ""}
              onChange={(e) => {
                const target = availableIdeas.find(i => i.id === e.target.value);
                if (target) applyIdea(target, true);
              }}
              className="w-full bg-[#F7F8FA] border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-900 focus:outline-none focus:border-indigo-500 cursor-pointer"
            >
              <option value="">-- เลือกคอนเทนต์จาก Step 1 หรือ Step 2 --</option>
              {availableIdeas.map((i) => (
                <option key={i.id} value={i.id}>
                  {i.status === "ACCEPTED" ? "⭐ " : "💡 "} {i.title} ({i.brand_name || "เพจหลัก"})
                </option>
              ))}
            </select>
          </div>

          {/* 2. Aspect Ratio Selector */}
          <div className="md:col-span-3 space-y-1">
            <label className="text-xs font-bold text-slate-800">สัดส่วนวิดีโอ (Aspect Ratio)</label>
            <div className="grid grid-cols-3 gap-1 bg-[#F7F8FA] p-1 rounded-xl border border-slate-200">
              <button
                type="button"
                onClick={() => {
                  setAspectRatio("9:16");
                  executeGeneration(productName, productPrice, sceneCount, "9:16", targetDuration, pacingStyle);
                }}
                className={`py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                  aspectRatio === "9:16" ? "bg-white text-indigo-950 shadow-xs" : "text-slate-500"
                }`}
              >
                9:16 (ตั้ง)
              </button>
              <button
                type="button"
                onClick={() => {
                  setAspectRatio("16:9");
                  executeGeneration(productName, productPrice, sceneCount, "16:9", targetDuration, pacingStyle);
                }}
                className={`py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                  aspectRatio === "16:9" ? "bg-white text-indigo-950 shadow-xs" : "text-slate-500"
                }`}
              >
                16:9 (นอน)
              </button>
              <button
                type="button"
                onClick={() => {
                  setAspectRatio("1:1");
                  executeGeneration(productName, productPrice, sceneCount, "1:1", targetDuration, pacingStyle);
                }}
                className={`py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                  aspectRatio === "1:1" ? "bg-white text-indigo-950 shadow-xs" : "text-slate-500"
                }`}
              >
                1:1 (จัตุรัส)
              </button>
            </div>
          </div>

          {/* 3. Large Generate Button */}
          <div className="md:col-span-4 flex items-end">
            <button
              type="button"
              onClick={() => executeGeneration()}
              disabled={loading}
              className="w-full py-2.5 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold shadow-xs transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {loading ? (
                <>
                  <RotateCw className="w-4 h-4 animate-spin text-amber-400" />
                  <span>กำลังคำนวณและสร้างสคริปต์...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-amber-400" />
                  <span>สร้างสคริปต์ {sceneCount} ฉาก ({targetDuration} วินาที)</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* ROW 1.5: Reference Generation Mode (เลือกวิธีคิดและเจนภาพ) */}
        <div className="space-y-2 pt-1 border-b border-slate-100 pb-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
            <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
              <span>โหมดการคิดและเจนเนอเรทภาพ (Generation Mode)</span>
            </label>
            <span className="text-[11px] font-semibold text-slate-500">
              {referenceMode === "pure_prompt" ? "✨ เจนจาก Prompt ล้วน (ไม่ต้องใช้รูปภาพ)" : "🖼️ อ้างอิงรูปภาพที่แนบ (Reference Anchors)"}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {/* Option 1: Pure Prompt Mode */}
            <button
              type="button"
              onClick={() => handleReferenceModeChange("pure_prompt")}
              className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer flex items-start gap-3 ${
                referenceMode === "pure_prompt"
                  ? "bg-indigo-50/80 border-indigo-300 text-indigo-950 shadow-xs ring-1 ring-indigo-200"
                  : "bg-[#F7F8FA] hover:bg-slate-100 border-slate-200 text-slate-700"
              }`}
            >
              <div className={`p-2 rounded-lg shrink-0 mt-0.5 ${referenceMode === "pure_prompt" ? "bg-indigo-600 text-white" : "bg-slate-200 text-slate-600"}`}>
                <Wand2 className="w-4 h-4" />
              </div>
              <div className="space-y-0.5 min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-bold">เจนจาก Prompt ล้วน (ไม่ต้องใช้รูปภาพ)</span>
                  <span className="text-[10px] px-1.5 py-0.2 rounded-md font-bold bg-amber-100 text-amber-900 border border-amber-300">
                    แนะนำ
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 leading-tight">
                  Prompt ระบุลักษณะหน้าตา ตัวละคร วัตถุดิบ ความฉ่ำ แสง และมุมกล้องชัดเจน เจนใน Google Flow ได้ทันที ไม่ต้องมีรูปเรฟ
                </p>
              </div>
            </button>

            {/* Option 2: Image Reference Anchors */}
            <button
              type="button"
              onClick={() => handleReferenceModeChange("with_images")}
              className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer flex items-start gap-3 ${
                referenceMode === "with_images"
                  ? "bg-indigo-50/80 border-indigo-300 text-indigo-950 shadow-xs ring-1 ring-indigo-200"
                  : "bg-[#F7F8FA] hover:bg-slate-100 border-slate-200 text-slate-700"
              }`}
            >
              <div className={`p-2 rounded-lg shrink-0 mt-0.5 ${referenceMode === "with_images" ? "bg-indigo-600 text-white" : "bg-slate-200 text-slate-600"}`}>
                <Layers className="w-4 h-4" />
              </div>
              <div className="space-y-0.5 min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-bold">อ้างอิงรูปภาพที่แนบ (Reference Anchors)</span>
                </div>
                <p className="text-[11px] text-slate-500 leading-tight">
                  ล็อกหน้าตาตามรูปพรีเซนเตอร์ (Slot 1) และสินค้า/อาหารจริง (Slot 2) ให้ตรงปกตามภาพเรฟที่อัปโหลด
                </p>
              </div>
            </button>
          </div>
        </div>

        {/* ROW 1.7: Presenter Mode & Character Presence */}
        <div className="space-y-2 pt-1 border-b border-slate-100 pb-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
            <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
              <User className="w-3.5 h-3.5 text-indigo-600" />
              <span>การมีตัวละคร / พรีเซนเตอร์ในคลิป (Character & Presenter Mode)</span>
            </label>
            <span className="text-[11px] font-semibold text-slate-500">
              {hasPresenter ? "👤 มีพรีเซนเตอร์ดำเนินเรื่องในคลิป" : "🌿 โฟกัสสินค้า / วัตถุ / บรรยากาศล้วน 100% (ไร้คน)"}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {/* Option 1: Pure Product / Food / Scenery Focus (No Presenter) */}
            <button
              type="button"
              onClick={() => {
                setHasPresenter(false);
                executeGeneration(productName, productPrice, sceneCount, aspectRatio, targetDuration, pacingStyle, customOnScreenText, referenceMode, false);
              }}
              className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer flex items-start gap-3 ${
                !hasPresenter
                  ? "bg-emerald-50/90 border-emerald-300 text-emerald-950 shadow-xs ring-1 ring-emerald-200"
                  : "bg-[#F7F8FA] hover:bg-slate-100 border-slate-200 text-slate-700"
              }`}
            >
              <div className={`p-2 rounded-lg shrink-0 mt-0.5 ${!hasPresenter ? "bg-emerald-600 text-white" : "bg-slate-200 text-slate-600"}`}>
                <Sparkles className="w-4 h-4" />
              </div>
              <div className="space-y-0.5 min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-bold">🌿 โฟกัสสินค้า / วัตถุ / บรรยากาศล้วน 100%</span>
                  <span className="text-[10px] px-1.5 py-0.2 rounded-md font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">
                    แนะนำ: สินค้า / อาหาร / สถานที่
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 leading-tight">
                  ไม่มีมนุษย์ในเฟรม AI จะโฟกัสถ่ายเจาะสินค้า วัตถุดิบ ขั้นตอน หรือบรรยากาศ 100% ป้องกันภาพคนแปลกหน้าโผล่มาถือกล่อง
                </p>
              </div>
            </button>

            {/* Option 2: With Presenter / Character */}
            <button
              type="button"
              onClick={() => {
                setHasPresenter(true);
                executeGeneration(productName, productPrice, sceneCount, aspectRatio, targetDuration, pacingStyle, customOnScreenText, referenceMode, true);
              }}
              className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer flex items-start gap-3 ${
                hasPresenter
                  ? "bg-indigo-50/80 border-indigo-300 text-indigo-950 shadow-xs ring-1 ring-indigo-200"
                  : "bg-[#F7F8FA] hover:bg-slate-100 border-slate-200 text-slate-700"
              }`}
            >
              <div className={`p-2 rounded-lg shrink-0 mt-0.5 ${hasPresenter ? "bg-indigo-600 text-white" : "bg-slate-200 text-slate-600"}`}>
                <User className="w-4 h-4" />
              </div>
              <div className="space-y-0.5 min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-bold">👤 มีพรีเซนเตอร์ / ตัวละครดำเนินเรื่อง</span>
                </div>
                <p className="text-[11px] text-slate-500 leading-tight">
                  มีตัวละครในเฟรม (เช่น พิธีกร, ครีเอเตอร์, เชฟ, ผู้เชี่ยวชาญ หรือลูกค้า) เพื่อเล่าเรื่องและสร้างความน่าเชื่อถือ
                </p>
              </div>
            </button>
          </div>
        </div>

        {/* ROW 2: Target Duration (ช่วงวินาทีของคลิปที่ต้องการ) */}
        <div className="space-y-2">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
            <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-indigo-600" />
              <span>ความยาวคลิปที่ต้องการ (Target Duration)</span>
            </label>
            <span className="text-[11px] font-mono font-bold text-indigo-700 bg-indigo-50 px-2.5 py-0.5 rounded-md border border-indigo-200">
              ⏱️ กำหนดไว้: {targetDuration} วินาที
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {[
              { sec: 6, label: "6 วิ (Bumper / Hook)" },
              { sec: 15, label: "15 วิ (Shorts / Reels)" },
              { sec: 30, label: "⭐ 30 วิ (มาตรฐานโฆษณา)" },
              { sec: 45, label: "45 วิ (Showcase)" },
              { sec: 60, label: "60 วิ (1 นาทีเต็ม)" },
              { sec: 90, label: "90 วิ (Storytelling)" }
            ].map((dur) => (
              <button
                key={dur.sec}
                type="button"
                onClick={() => handleDurationChange(dur.sec)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
                  targetDuration === dur.sec
                    ? "bg-indigo-600 text-white border-indigo-600 shadow-xs"
                    : "bg-[#F7F8FA] hover:bg-slate-100 text-slate-700 border-slate-200"
                }`}
              >
                {dur.label}
              </button>
            ))}

            {/* Custom Seconds Input */}
            <div className="flex items-center gap-1.5 ml-auto bg-[#F7F8FA] px-3 py-1 rounded-xl border border-slate-200">
              <span className="text-[11px] font-bold text-slate-600">กำหนดเอง:</span>
              <input
                type="number"
                min={4}
                max={180}
                value={customDurationInput}
                onChange={(e) => setCustomDurationInput(e.target.value)}
                onBlur={() => {
                  const val = Number(customDurationInput);
                  if (val && val >= 4 && val <= 180) {
                    handleDurationChange(val);
                  } else {
                    setCustomDurationInput(String(targetDuration));
                  }
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    const val = Number(customDurationInput);
                    if (val && val >= 4 && val <= 180) {
                      handleDurationChange(val);
                    }
                  }
                }}
                className="w-12 bg-white text-xs font-mono font-bold text-center py-0.5 rounded border border-slate-300 focus:outline-none focus:border-indigo-500"
              />
              <span className="text-[11px] font-bold text-slate-500">วิ</span>
            </div>
          </div>
        </div>

        {/* ROW 3: Pacing & Scene Count Selector */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start pt-1 border-t border-slate-100">
          {/* AI Pacing Recommendation */}
          <div className="md:col-span-5 space-y-1.5">
            <label className="text-xs font-bold text-slate-800 flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <Sliders className="w-3.5 h-3.5 text-indigo-600" />
                <span>จังหวะการตัดต่อ (AI Pacing)</span>
              </span>
              <span className="text-[10.5px] text-slate-400">คำนวณจำนวนฉากให้อัตโนมัติ</span>
            </label>

            <div className="grid grid-cols-3 gap-1.5 bg-[#F7F8FA] p-1 rounded-xl border border-slate-200">
              <button
                type="button"
                onClick={() => handlePacingChange("standard")}
                className={`py-1.5 px-2 text-[11px] font-bold rounded-lg transition-all cursor-pointer text-center ${
                  pacingStyle === "standard"
                    ? "bg-white text-indigo-950 shadow-xs border border-indigo-200"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                🎬 มาตรฐาน (~3-4s)
              </button>

              <button
                type="button"
                onClick={() => handlePacingChange("dynamic_fast")}
                className={`py-1.5 px-2 text-[11px] font-bold rounded-lg transition-all cursor-pointer text-center ${
                  pacingStyle === "dynamic_fast"
                    ? "bg-indigo-600 text-white shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
                title="เหมาะสำหรับต้องการหลายมุมมอง สลับมุมกล้องเร็ว 15-30 ฉาก"
              >
                ⚡ คัตเร็วหลายมุม (~1.5s)
              </button>

              <button
                type="button"
                onClick={() => handlePacingChange("cinematic_slow")}
                className={`py-1.5 px-2 text-[11px] font-bold rounded-lg transition-all cursor-pointer text-center ${
                  pacingStyle === "cinematic_slow"
                    ? "bg-white text-slate-900 shadow-xs border border-slate-300"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                🧘 ซีนยาว (~5-8s)
              </button>
            </div>
          </div>

          {/* Quick Scene Chips (Auto, 1, 2, 3, 4, 6, 8, 12, 16, 20, 24, 30) */}
          <div className="md:col-span-7 space-y-1.5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
              <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                <Film className="w-3.5 h-3.5 text-indigo-600" />
                <span>จำนวนฉาก & มุมกล้อง (Scene & Multi-Angle Count)</span>
              </label>
              <span className="text-[10.5px] font-bold">
                {isAutoSceneCount ? (
                  <span className="text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                    🤖 AI คำนวณอัตโนมัติ ({scenes.length || sceneCount} ฉาก: มี Insert, Zoom, Cutaway ครบ)
                  </span>
                ) : (
                  <span className="text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded-md border border-indigo-200">
                    🔒 ล็อกไว้ที่ {sceneCount} ฉาก
                  </span>
                )}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-1 bg-[#F7F8FA] p-1.5 rounded-xl border border-slate-200">
              {/* 🤖 Auto Multi-Shot Button */}
              <button
                type="button"
                onClick={handleAutoSceneCount}
                className={`px-3 py-1 text-[11px] font-bold rounded-lg transition-all cursor-pointer flex items-center gap-1.5 shadow-xs ${
                  isAutoSceneCount
                    ? "bg-emerald-700 hover:bg-emerald-800 text-white shadow-xs"
                    : "bg-white text-slate-700 hover:bg-slate-100 hover:text-slate-900 border border-slate-200"
                }`}
                title="AI ปรับจำนวนฉากอัตโนมัติตามเนื้อหาจริง มีหลายมุมกล้อง (Insert, Zoom, OTS) ครบถ้วน ไม่จำกัดฉาก"
              >
                <span>🤖 อัตโนมัติ</span>
                {isAutoSceneCount && (
                  <span className="text-[9.5px] bg-white/20 text-white px-1.5 py-0.2 rounded-md font-bold">
                    เปิดใช้งาน
                  </span>
                )}
              </button>

              <div className="h-4 w-[1px] bg-slate-300 mx-0.5" />

              {[1, 2, 3, 4, 6, 8, 12, 16, 20, 24, 30].map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => handleSceneCountChange(c)}
                  className={`px-2 py-1 text-[11px] font-bold rounded-lg transition-all cursor-pointer ${
                    !isAutoSceneCount && sceneCount === c
                      ? "bg-indigo-600 text-white shadow-xs"
                      : "text-slate-600 hover:bg-white hover:text-slate-900"
                  }`}
                >
                  {c === 8 ? "⭐ 8" : c}
                </button>
              ))}

              <div className="ml-auto flex items-center gap-1 pl-1">
                <input
                  type="number"
                  min={1}
                  max={36}
                  value={sceneCount}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    if (val && val >= 1 && val <= 36) {
                      handleSceneCountChange(val);
                    }
                  }}
                  className="w-10 bg-white text-xs font-mono font-bold text-center py-0.5 rounded border border-slate-300 focus:outline-none focus:border-indigo-500"
                />
                <span className="text-[10px] font-bold text-slate-500">ฉาก</span>
              </div>
            </div>

            {/* Explanatory Multi-shot Badge */}
            <p className="text-[10.5px] text-slate-500 flex items-center gap-1 pt-0.5">
              <span>✨</span>
              <span>
                {isAutoSceneCount
                  ? "โหมดอัตโนมัติ: AI จัดวางสตอรี่บอร์ดหลายมุมกล้อง (Wide, Medium, 🔍 Extreme Macro Insert, 📐 Kinetic Zoom, 🎬 OTS, 💡 B-Roll Cutaway) ยิ่งมีฉากเยอะยิ่งดูสมจริงเหมือนโปรดักชันภาพยนตร์"
                  : `กำลังล็อกคงที่ ${sceneCount} ฉาก (คลิก '🤖 อัตโนมัติ' หากต้องการให้ AI กระจายมุมกล้องและจำนวนฉากตามความเหมาะสมของเนื้อหา)`}
              </span>
            </p>
          </div>
        </div>

        {/* ROW 3.5: On-Screen Text Mode Selector */}
        <div className="pt-2 border-t border-slate-100 space-y-1.5">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
              <Type className="w-3.5 h-3.5 text-indigo-600" />
              <span>โหมดตัวหนังสือบนคลิป (On-Screen Text Mode)</span>
            </label>
            <span className="text-[10.5px] text-slate-400">ควบคุมการแสดงผลข้อความเพื่อป้องกันวิดีโอติดฟิลเตอร์ / บวมเพี้ยน</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 bg-[#F7F8FA] p-1.5 rounded-xl border border-slate-200">
            <button
              type="button"
              onClick={() => setTextOverlayMode("cover_only")}
              className={`py-2 px-3 text-xs font-bold rounded-lg transition-all cursor-pointer text-left flex items-start gap-2 ${
                textOverlayMode === "cover_only"
                  ? "bg-white text-indigo-950 shadow-xs border border-indigo-300 ring-1 ring-indigo-300"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <span className="text-amber-500 text-sm shrink-0">⭐</span>
              <div>
                <span className="block font-bold">ใส่เฉพาะคลิปแรก (หน้าปก) — แนะนำ</span>
                <span className="text-[10.5px] text-slate-500 font-normal leading-tight block mt-0.5">
                  คลิป 1 มีป้ายหัวข้อหรู คลิป 2+ คลีน 8K เรนเดอร์วิดีโอผ่าน 100% ไร้บัค
                </span>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setTextOverlayMode("all_scenes")}
              className={`py-2 px-3 text-xs font-bold rounded-lg transition-all cursor-pointer text-left flex items-start gap-2 ${
                textOverlayMode === "all_scenes"
                  ? "bg-white text-indigo-950 shadow-xs border border-indigo-300 ring-1 ring-indigo-300"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <span className="text-indigo-600 text-sm shrink-0">📝</span>
              <div>
                <span className="block font-bold">ใส่ทุกคลิป</span>
                <span className="text-[10.5px] text-slate-500 font-normal leading-tight block mt-0.5">
                  ป้ายกระจกฝ้าทรงกระบอกมนสีดาร์กชาร์โคล ฟอนต์ไทยคลีนเดียวกันทุกฉาก
                </span>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setTextOverlayMode("none")}
              className={`py-2 px-3 text-xs font-bold rounded-lg transition-all cursor-pointer text-left flex items-start gap-2 ${
                textOverlayMode === "none"
                  ? "bg-white text-indigo-950 shadow-xs border border-indigo-300 ring-1 ring-indigo-300"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <span className="text-slate-500 text-sm shrink-0">🎬</span>
              <div>
                <span className="block font-bold">ภาพล้วน (ไม่ใส่ตัวหนังสือ)</span>
                <span className="text-[10.5px] text-slate-500 font-normal leading-tight block mt-0.5">
                  ภาพยนตร์ 8K เพียวๆ ไม่มีตัวอักษรใดๆ ให้เสียงพากย์บรรยายเนื้อหา
                </span>
              </div>
            </button>
          </div>
        </div>

        {/* ROW 4: Custom On-Screen Thai Text / Graphic Headline */}
        <div className="space-y-1.5 pt-2 border-t border-slate-100">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
            <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
              <Type className="w-3.5 h-3.5 text-indigo-600" />
              <span>กำหนดข้อความตัวหนังสือบนคลิป (Custom On-Screen Thai Text)</span>
            </label>
            <span className="text-[10.5px] text-slate-400">
              พิมพ์ข้อความคั่นด้วยเครื่องหมายจุลภาค (,) หรือเว้นว่างเพื่อให้ AI สร้างพาดหัวและแท็กพิกัดให้อัตโนมัติ
            </span>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={customOnScreenText}
              onChange={(e) => setCustomOnScreenText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  executeGeneration(productName, productPrice, sceneCount, aspectRatio, targetDuration, pacingStyle, customOnScreenText);
                }
              }}
              placeholder="เช่น: 3 พิกัดลับเชียงใหม่ ฟีลอังกฤษ 🇬🇧, บรรยากาศอบอุ่น, เซฟพิกัดไว้พาแฟนไปถ่ายด่วน! (เว้นว่างไว้ = AI คิดให้ครบทุกฉาก)"
              className="w-full bg-[#F7F8FA] border border-slate-200 rounded-xl px-3.5 py-2 text-xs text-slate-900 focus:outline-none focus:border-indigo-500 font-medium"
            />
            {customOnScreenText && (
              <button
                type="button"
                onClick={() => {
                  setCustomOnScreenText("");
                  executeGeneration(productName, productPrice, sceneCount, aspectRatio, targetDuration, pacingStyle, "");
                }}
                className="px-2.5 py-1.5 text-xs text-slate-400 hover:text-slate-600 font-bold cursor-pointer rounded-lg hover:bg-slate-100"
                title="ล้างข้อความและใช้ข้อความอัตโนมัติ"
              >
                ล้าง
              </button>
            )}
            <button
              type="button"
              onClick={() => executeGeneration(productName, productPrice, sceneCount, aspectRatio, targetDuration, pacingStyle, customOnScreenText)}
              className="px-3.5 py-2 rounded-xl bg-indigo-50 text-indigo-700 hover:bg-indigo-100 font-bold text-xs whitespace-nowrap cursor-pointer border border-indigo-200"
            >
              อัปเดตข้อความ
            </button>
          </div>
        </div>

        {/* REALTIME PRODUCTION STATS BANNER */}
        <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200/80 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 text-slate-800 font-bold">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span>
              สเปกการผลิต: ความยาวคลิป <strong>{targetDuration} วินาที</strong> · ทั้งหมด <strong>{sceneCount} ฉาก</strong> (เฉลี่ยฉากละ ~<strong>{avgSecPerShot} วินาที</strong>)
            </span>
            <span className="text-slate-400 font-normal">|</span>
            <span className="text-indigo-800 font-medium">
              สไตล์: {pacingStyle === "dynamic_fast" ? "⚡ คัตเร็วหลายมุมมอง (Dynamic Montage)" : pacingStyle === "cinematic_slow" ? "🧘 ซีนยาวเน้นอารมณ์" : "🎬 มาตรฐานโฆษณา"}
            </span>
          </div>

          {lastSavedTime && (
            <div className="text-[10.5px] text-slate-400 flex items-center gap-1.5 ml-auto">
              <span>บันทึกร่างอัตโนมัติ {lastSavedTime}</span>
            </div>
          )}
        </div>
      </div>
      )}

      {/* GOOGLE FLOW WORKFLOW: TOOL SETUP & MASTER DIRECTIVE */}
      {(studioStep === "flow" || studioStep === "all") && (
      <div className="space-y-6">
      {/* GOOGLE FLOW TOOL FIX & SETUP STATION (ALWAYS VISIBLE HERO PROMPT CARD) */}
      <div className="bg-white border-2 border-teal-600/50 rounded-2xl p-6 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 border-b border-teal-100 pb-4">
          <div className="flex items-start gap-3">
            <div className="p-2.5 rounded-xl bg-teal-700 text-white shadow-xs shrink-0 mt-0.5">
              <Wand2 className="w-5 h-5" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[10.5px] font-bold uppercase px-2 py-0.5 rounded-md bg-teal-50 text-teal-800 border border-teal-200">
                  🛠️ GOOGLE FLOW FIX & SETUP STATION (v12.0 DUAL ANCHOR STUDIO)
                </span>
                <span className="text-xs font-bold text-slate-600">
                  ⚡ 2 ช่องแนบรูปคนและสินค้า · AutoSave คืนค่างาน · รวมคลิป Master · ป้องกัน Rate-Limit & Media Fields Crash
                </span>
              </div>
              <h2 className="text-base font-black text-slate-900 tracking-tight mt-1">
                คำสั่งแก้และอัปเกรด Google Flow Tool (นำไปวางในแท็บ [แก้ไข] ของ Flow)
              </h2>
              <p className="text-xs text-slate-600 leading-relaxed mt-0.5">
                Google Flow ทำงานบนเบราว์เซอร์ของคุณ — เพียงคุณกด <strong>"คัดลอกคำสั่งแก้ Tool เดิม (v12.0 Dual Anchors)"</strong> แล้วนำไปวางในแท็บ <strong>[ แก้ไข ]</strong> ของหน้า Google Flow แล้วกด Enter หรือคลิกบันทึก Flow AI จะ<strong>เพิ่ม 2 ช่องแนบรูปคน/สินค้า, ระบบ Safe Sequential Queue, AutoSave คืนค่างานอัตโนมัติ และปุ่มรวมคลิป Master</strong> ทันที!
              </p>
            </div>
          </div>

          <a
            href={GOOGLE_FLOW_TOOL_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-all shadow-xs shrink-0 cursor-pointer"
          >
            <span>🚀 เปิด Google Flow Tool</span>
            <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
          </a>
        </div>

        {/* 3 Step Visual Guide */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1">
            <div className="flex items-center gap-2 font-bold text-slate-900">
              <span className="w-5 h-5 rounded-md bg-teal-700 text-white flex items-center justify-center text-[11px] font-mono">1</span>
              <span>กดคัดลอกคำสั่งแก้</span>
            </div>
            <p className="text-[11.5px] text-slate-600 leading-snug">
              กดปุ่มสีเขียว <strong>"📋 คัดลอกคำสั่งแก้ Tool เดิม (v12.0)"</strong> ด้านล่างนี้
            </p>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1">
            <div className="flex items-center gap-2 font-bold text-slate-900">
              <span className="w-5 h-5 rounded-md bg-teal-700 text-white flex items-center justify-center text-[11px] font-mono">2</span>
              <span>ไปที่แท็บ [แก้ไข] ใน Flow</span>
            </div>
            <p className="text-[11.5px] text-slate-600 leading-snug">
              เปิด Google Flow ของคุณ แล้วคลิกแท็บ <strong>[ แก้ไข ]</strong> (Edit Tool)
            </p>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1">
            <div className="flex items-center gap-2 font-bold text-slate-900">
              <span className="w-5 h-5 rounded-md bg-teal-700 text-white flex items-center justify-center text-[11px] font-mono">3</span>
              <span>วางคำสั่งแล้วกดบันทึก</span>
            </div>
            <p className="text-[11.5px] text-slate-600 leading-snug">
              วางข้อความลงในช่องแชต แล้วกด Enter เพื่ออัปเกรด Tool เป็น v12.0 พร้อมช่องใส่รูปทันที
            </p>
          </div>
        </div>

        {/* Action Bar with 1-Click Copy Buttons and Preview Toggle */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex flex-wrap items-center gap-2.5">
            {/* Primary: Copy Fix Prompt */}
            <button
              type="button"
              onClick={() => copyToClipboard(GOOGLE_FLOW_FIX_PROMPT, "station-fix-prompt", "คำสั่งแก้ Tool เดิมในแท็บ [แก้ไข]")}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-bold transition-all shadow-xs cursor-pointer active:scale-95"
            >
              {copiedKey === "station-fix-prompt" ? (
                <>
                  <Check className="w-4 h-4 text-teal-200" />
                  <span>✓ คัดลอกคำสั่งแก้แล้ว! (พร้อมไปวางในแท็บ [แก้ไข])</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4 text-teal-200" />
                  <span>📋 คัดลอกคำสั่งแก้ Tool เดิม (v12.0 Dual Anchors) — แนะนำ</span>
                </>
              )}
            </button>

            {/* Secondary: Copy Rebuild Prompt */}
            <button
              type="button"
              onClick={() => copyToClipboard(GOOGLE_FLOW_FULL_BUILDER_PROMPT, "station-rebuild-prompt", "คำสั่งสร้าง Tool ใหม่ v12.0")}
              className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-800 text-xs font-bold transition-all cursor-pointer"
            >
              {copiedKey === "station-rebuild-prompt" ? (
                <>
                  <Check className="w-4 h-4 text-emerald-600" />
                  <span>✓ คัดลอกคำสั่งสร้างใหม่แล้ว!</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-amber-600" />
                  <span>คำสั่งสร้าง Tool ใหม่ (v12.0 Rebuild)</span>
                </>
              )}
            </button>

            {/* Modal details trigger */}
            <button
              type="button"
              onClick={() => setBlueprintV3ModalOpen(true)}
              className="text-xs text-teal-700 hover:text-teal-900 font-bold underline px-2 py-1 cursor-pointer"
            >
              ดูสถาปัตยกรรมพิมพ์เขียวเต็ม ➔
            </button>
          </div>

          {/* Toggle Preview Drawer */}
          <button
            type="button"
            onClick={() => setShowFlowFixPreview(!showFlowFixPreview)}
            className="inline-flex items-center gap-1.5 text-xs text-slate-700 hover:text-slate-900 font-bold px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5 text-slate-500" />
            <span>{showFlowFixPreview ? "ซ่อนตัวอย่างข้อความคำสั่ง" : "👁️ ดูตัวอย่างข้อความคำสั่งที่จะนำไปวาง"}</span>
          </button>
        </div>

        {/* Expandable Preview Area */}
        {showFlowFixPreview && (
          <div className="space-y-2 pt-2 border-t border-teal-100 animate-fade-in">
            <div className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedFlowPromptTab("edit")}
                  className={`px-3 py-1 rounded-md text-xs font-bold transition-all ${
                    selectedFlowPromptTab === "edit"
                      ? "bg-teal-100 text-teal-900 border border-teal-300"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  ข้อความแก้ Tool เดิม (แท็บ [แก้ไข])
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedFlowPromptTab("rebuild")}
                  className={`px-3 py-1 rounded-md text-xs font-bold transition-all ${
                    selectedFlowPromptTab === "rebuild"
                      ? "bg-amber-100 text-amber-900 border border-amber-300"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  ข้อความสร้าง Tool ใหม่ (Full Rebuild)
                </button>
              </div>
              <span className="text-[11px] text-slate-400 font-mono">
                {selectedFlowPromptTab === "edit" ? "Fix & Topic Lock Prompt v5.4" : "Full Builder Prompt v5.4"}
              </span>
            </div>
            <textarea
              readOnly
              value={selectedFlowPromptTab === "edit" ? GOOGLE_FLOW_FIX_PROMPT : GOOGLE_FLOW_FULL_BUILDER_PROMPT}
              rows={9}
              className="w-full bg-slate-900 text-slate-100 p-3.5 rounded-xl border border-slate-800 font-mono text-[11.5px] leading-relaxed select-all focus:outline-none"
            />
          </div>
        )}
      </div>

      {/* HERO SECTION: MASTER DIRECTIVE CARD (THE STAR OF GOOGLE FLOW) */}
      <div className="bg-white rounded-2xl border-2 border-indigo-200/90 p-6 shadow-xs space-y-4 relative">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-indigo-100 pb-4">
          <div className="flex items-center gap-3">
            <span className="p-2.5 rounded-xl bg-indigo-600 text-white shadow-xs">
              <Zap className="w-5 h-5 text-amber-300" />
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-sm font-black text-slate-900 uppercase tracking-wide">
                  GOOGLE FLOW 3.0 MASTER DIRECTIVE (คำสั่งเดียวรันจบ ไร้ Error)
                </h2>
                <span className="text-[10.5px] font-bold px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-800 border border-emerald-200">
                  ⚡ บังคับ {scenes.length || sceneCount} ฉาก ({targetDuration} วินาที) · เสียงพากย์ไทยตรง 100%
                </span>
              </div>
              <p className="text-xs text-slate-600 mt-0.5">
                รวมคำสั่งช็อต 1-{scenes.length || sceneCount}, ความยาวและไทม์โค้ดรายฉาก, สเปก 8K, สัดส่วน {aspectRatio} และล็อกหน้าคน-สินค้าไว้ในคำสั่งเดียว
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {/* Button 1: Copy Full Master Directive */}
            <button
              type="button"
              onClick={() => copyToClipboard(masterDirectiveV3, "hero-master", `Master Directive ${scenes.length || sceneCount} ฉาก`)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-xs transition-all active:scale-95 cursor-pointer"
            >
              {copiedKey === "hero-master" ? (
                <>
                  <Check className="w-4 h-4 text-emerald-300" />
                  <span>คัดลอก Master Directive สำเร็จแล้ว!</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4 text-indigo-200" />
                  <span>📋 คัดลอก Master Directive {scenes.length || sceneCount} ฉาก ({targetDuration}s)</span>
                </>
              )}
            </button>

            {/* Button 2: Copy Clean Shots Script (Campaign Script) */}
            <button
              type="button"
              onClick={() => copyToClipboard(getCleanShotsScript(), "clean-shots-script", `เฉพาะสคริปต์ ${scenes.length || sceneCount} ช็อตสำหรับ Google Flow`)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold shadow-xs transition-all active:scale-95 cursor-pointer"
              title="คัดลอกเฉพาะบล็อก [SHOT 1] ถึง [SHOT N] เพื่อนำไปวางในช่อง Campaign Script ของ Google Flow โดยตรง"
            >
              {copiedKey === "clean-shots-script" ? (
                <>
                  <Check className="w-4 h-4 text-emerald-200" />
                  <span>คัดลอกสคริปต์ช็อตแล้ว!</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-emerald-200" />
                  <span>🎬 คัดลอกเฉพาะสคริปต์ช็อต (วางใน Flow)</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Master Directive Preview Area */}
        <div className="relative">
          <textarea
            readOnly
            value={masterDirectiveV3 || "กำลังประมวลผลคำสั่ง Master Directive..."}
            rows={10}
            className="w-full bg-slate-900 text-slate-100 p-4 rounded-xl border border-slate-800 font-mono text-xs leading-relaxed focus:outline-none select-all shadow-inner"
          />
          <div className="absolute bottom-3 right-3 flex items-center gap-2">
            <span className="text-[10.5px] bg-slate-800/90 text-amber-300 px-2 py-0.5 rounded border border-slate-700 font-mono">
              ⏱️ {targetDuration}s Total
            </span>
            <span className="text-[10.5px] bg-slate-800/90 text-slate-300 px-2 py-0.5 rounded border border-slate-700 font-mono">
              {scenes.length} Shots Ready
            </span>
          </div>
        </div>

        {/* Guidance Section: Pure Prompt Banner vs 2-Slot Guidance Pills */}
        {referenceMode === "pure_prompt" ? (
          <div className="p-3.5 rounded-xl bg-emerald-50/80 border border-emerald-200 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-lg bg-emerald-600 text-white shrink-0">
                <Sparkles className="w-4 h-4" />
              </div>
              <div className="space-y-0.5">
                <span className="font-bold text-emerald-950 text-xs flex items-center gap-1.5">
                  ✨ โหมด Prompt ล้วน (Pure Prompt to Video): ไม่จำเป็นต้องใช้รูปภาพอ้างอิง
                </span>
                <p className="text-[11px] text-emerald-800 leading-snug">
                  สคริปต์ได้ระบุลักษณะคน วัตถุดิบ ความฉ่ำ แสง ({adStyle}) และมุมกล้องครบถ้วนในทุกช็อต สามารถนำไปกดรันใน Google Flow ได้ทันทีโดยไม่ต้องอัปโหลดรูป
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => handleReferenceModeChange("with_images")}
              className="text-[11px] font-bold text-indigo-700 hover:text-indigo-900 underline whitespace-nowrap self-end sm:self-center cursor-pointer"
            >
              สลับเป็นโหมดอ้างอิงรูปภาพ ➔
            </button>
          </div>
        ) : (
          <div className="space-y-2">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                <div className="flex items-center gap-2 text-slate-900 font-bold">
                  <User className="w-4 h-4 text-indigo-600 shrink-0" />
                  <span>Add Presenter (Slot 1):</span>
                </div>
                <span className="text-[11px] font-semibold text-slate-700">
                  {referenceGuides[0]?.slotName?.includes("เชฟ") || referenceGuides[0]?.slotName?.includes("คน")
                    ? "แนบรูปหน้าเชฟ/ตัวแบบ หรือเว้นว่างได้"
                    : "แนบรูปหน้าตัวแบบ (Face Reference) หรือเว้นว่างได้"}
                </span>
              </div>

              <div className="p-3 rounded-xl bg-amber-50/80 border border-amber-200 flex items-center justify-between">
                <div className="flex items-center gap-2 text-amber-950 font-bold">
                  <ShoppingBag className="w-4 h-4 text-amber-600 shrink-0" />
                  <span>Add Product (Slot 2):</span>
                </div>
                <span className="text-[11px] font-semibold text-amber-800">
                  {referenceGuides[1]?.requirement ? "แนบรูปอาหาร/สินค้าจริง (Product Reference)" : "แนบรูปสินค้าหรืออาหารจริง (Product Reference)"}
                </span>
              </div>
            </div>
            <div className="text-right">
              <button
                type="button"
                onClick={() => handleReferenceModeChange("pure_prompt")}
                className="text-[11px] font-bold text-indigo-700 hover:text-indigo-900 underline cursor-pointer"
              >
                สลับเป็นโหมด Prompt ล้วน (ไม่ใช้รูป) ➔
              </button>
            </div>
          </div>
        )}

        {/* Pro-Tip Box for Google Flow */}
        <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 text-xs text-slate-800 space-y-1">
          <div className="font-bold flex items-center gap-1.5 text-slate-900">
            <span>💡 เทคนิคการรันใน Google Flow ให้ได้ผล 100%:</span>
          </div>
          <p className="text-[11.5px] leading-relaxed text-slate-600">
            • <b>หากใช้โหมด Prompt ล้วน (ไม่ใช้รูป):</b> คัดลอก <b>Visual Prompt (EN)</b> รายช็อตด้านล่าง ไปวางสร้างในแท็บ <code className="bg-slate-200 text-slate-900 px-1.5 py-0.5 rounded font-bold">วิดีโอ (Videos)</code> หรือ <code className="bg-slate-200 text-slate-900 px-1.5 py-0.5 rounded font-bold">รูปภาพ (Images)</code> ของ Google Flow ได้ทันที ไม่ต้องใส่รูปใดๆ ทั้งสิ้น!
            <br />
            • <b>หากใช้โหมดอ้างอิงรูปภาพ (ผ่าน Tool PK Studio):</b> หากกด <code className="bg-slate-200 text-slate-900 px-1.5 py-0.5 rounded font-bold">🚀 RUN FULL PRODUCTION</code> แล้วปุ่มไม่ทำงาน ให้ลากรูปอาหาร/สินค้าลงในช่อง <b>Add Product</b> (และรูปคนในช่อง <b>Add Presenter</b>) ระบบจะเริ่มเรนเดอร์ทันที
          </p>
        </div>

        {/* Action Link Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 text-xs border-t border-indigo-100">
          <span className="text-slate-600 font-medium flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>ก๊อปปี้ไปวางในช่อง Campaign Directive ของ Google Flow ➔ จะแตกเจน {scenes.length || sceneCount} ฉากพร้อมเสียงพากย์ทันที</span>
          </span>
          <a
            href={GOOGLE_FLOW_TOOL_URL}
            target="_blank"
            rel="noreferrer"
            className="text-indigo-600 hover:text-indigo-800 font-bold underline inline-flex items-center gap-1"
          >
            <span>ไปที่หน้าต่าง Google Flow ทันที ➔</span>
          </a>
        </div>
      </div>

      {/* DYNAMIC SCENE VERIFICATION & SCRIPT SECTION */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-1">
          <div>
            <div className="flex items-center gap-2">
              <Film className="w-5 h-5 text-indigo-600" />
              <h2 className="text-sm font-black text-[#17181A] uppercase tracking-wide">
                ตรวจสอบสคริปต์ {scenes.length} ฉากจริง ({targetDuration} วินาที · ภาพ + เสียงพากย์ไทยตรง 100%)
              </h2>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              ทุกซีนด้านล่างนี้ถูกจัดลำดับเวลาและจังหวะกล้องอยู่ใน Master Directive แล้ว สามารถคัดลอกรายช็อตได้
            </p>
          </div>

          {/* Phase Tabs */}
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl text-xs font-bold shrink-0">
            <button
              type="button"
              onClick={() => setActivePipelineTab("phase1_stills")}
              className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                activePipelineTab === "phase1_stills"
                  ? "bg-white text-indigo-950 shadow-xs font-extrabold"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              🖼️ ภาพนิ่งตรวจหน้า
            </button>
            <button
              type="button"
              onClick={() => setActivePipelineTab("phase2_motion")}
              className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                activePipelineTab === "phase2_motion"
                  ? "bg-white text-purple-950 shadow-xs font-extrabold"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              🎬 คำสั่งวิดีโอ (Veo)
            </button>
            <button
              type="button"
              onClick={() => setActivePipelineTab("all")}
              className={`px-2.5 py-1.5 rounded-lg transition-all cursor-pointer ${
                activePipelineTab === "all"
                  ? "bg-white text-slate-900 shadow-xs font-extrabold"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              ทั้งหมด
            </button>
          </div>
        </div>

        {/* Banner Link to AI Video Studio */}
        <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 rounded-2xl p-4 text-white shadow-md shadow-blue-500/15 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center shrink-0">
              <Film className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="text-sm font-bold flex items-center gap-2">
                <span>🎬 ต้องการสร้างวิดีโออัตโนมัติ 100% โดยไม่ต้องพึ่ง Flow Tool?</span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/25 text-white font-mono">VEO 3.1</span>
              </div>
              <p className="text-xs text-white/80 mt-0.5">
                ใช้ระบบ AI Video Studio ที่เชื่อมต่อกับ Google Flow Extension ในเครื่องคุณโดยตรง เรนเดอร์ครบ 3 ฉากพร้อมรวมคลิป Final MP4
              </p>
            </div>
          </div>
          <Link
            href={`/studio?topic=${encodeURIComponent(productName ? `${productName} ${adStyle || ""}`.trim() : "คลิปวิดีโอภาพยนตร์")}`}
            className="px-4 py-2.5 rounded-xl bg-white text-blue-700 hover:bg-blue-50 font-bold text-xs shadow-md shrink-0 flex items-center gap-1.5 transition active:scale-95 cursor-pointer"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>เปิด AI Video Studio →</span>
          </Link>
        </div>

        {/* Master Video Concat Banner */}
        <div className="bg-gradient-to-r from-emerald-600 via-teal-600 to-indigo-700 rounded-2xl p-4 text-white shadow-md shadow-emerald-500/15 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center shrink-0">
              <Film className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="text-sm font-bold flex items-center gap-2">
                <span>🎞️ รวมคลิปฉากทั้งหมดเป็น 1 วิดีโอ Master Commercial</span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-400/30 text-emerald-100 font-mono font-bold">FFMPEG 9.0</span>
              </div>
              <p className="text-xs text-white/80 mt-0.5">
                รวมวิดีโอจากทุกช็อต ({scenes.length} ฉาก) เข้าด้วยกันเป็นไฟล์ Master MP4 ไฟล์เดียว พร้อมดาวน์โหลดไปใช้งานทันที
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setConcatModalOpen(true)}
            className="px-4 py-2.5 rounded-xl bg-white text-emerald-900 hover:bg-emerald-50 font-bold text-xs shadow-md shrink-0 flex items-center gap-1.5 transition active:scale-95 cursor-pointer"
          >
            <Sparkles className="w-4 h-4 text-emerald-600" />
            <span>🎞️ รวมคลิปเป็น 1 วิดีโอ (.MP4) →</span>
          </button>
        </div>
      </div>
    </div>
    )}

      {/* ElevenLabs Voiceover Studio & Audio-Video Synchronization Engine */}
      {(studioStep === "voice" || studioStep === "all") && (
        <div className="space-y-4">
        <div className="bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 rounded-3xl p-6 text-white border border-indigo-500/30 shadow-2xl space-y-5">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-indigo-500/20 pb-4">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-purple-600 to-indigo-500 flex items-center justify-center shadow-lg shadow-indigo-500/25">
                <Mic className="w-6 h-6 text-white" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-base font-black tracking-wide text-white">
                    🎙️ ELEVENLABS THAI VOICEOVER STUDIO & AUDIO-VIDEO SYNC ENGINE
                  </h3>
                  <span className="text-[10px] uppercase font-mono font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                    Time-Fitted 100%
                  </span>
                </div>
                <p className="text-xs text-indigo-200/80 mt-1">
                  สร้างเสียงพากย์ภาษาไทยคุณภาพพรีเมียม และคำนวณเวลา (Time-Fitting) ให้ตรงกับคลิป Google Flow เป๊ะระดับมิลลิวินาที
                </p>
              </div>
            </div>
            
            {/* Live Count Badge */}
            <div className="flex items-center gap-2 bg-indigo-950/60 px-3.5 py-1.5 rounded-xl border border-indigo-500/30 self-start sm:self-center">
              <Volume2 className="w-4 h-4 text-indigo-400" />
              <span className="text-xs font-bold text-indigo-100">
                พร้อมใช้งาน: {Object.values(sceneAudios).filter(a => a.status === "success").length} / {scenes.length} ฉาก
              </span>
            </div>
          </div>

          {/* ElevenLabs API Key Input & Connection Status */}
          <div className="bg-white/5 border border-white/10 rounded-2xl p-4 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span className="text-xs font-bold text-slate-200">
                  ElevenLabs API Key (เชื่อมต่อตรงจาก OS ปลอดภัย 100% ไม่โดน Google Flow บล็อก):
                </span>
              </div>
              <a
                href="https://elevenlabs.io/app/voice-library"
                target="_blank"
                rel="noreferrer"
                className="text-[11px] text-indigo-300 hover:text-white underline inline-flex items-center gap-1"
              >
                <span>รับ API Key จาก elevenlabs.io ↗</span>
              </a>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
              <input
                type="password"
                value={elevenLabsApiKey}
                onChange={(e) => {
                  const val = e.target.value.trim();
                  setElevenLabsApiKey(val);
                  try { localStorage.setItem("pk_elevenlabs_api_key", val); } catch(err) {}
                }}
                placeholder="วาง ElevenLabs API Key ของคุณที่นี่ (xi-api-key)..."
                className="flex-1 bg-slate-950/80 border border-slate-700/80 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 font-mono"
              />
              <button
                type="button"
                disabled={isTestingApi}
                onClick={() => handleTestApiKey()}
                className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 font-bold text-xs shadow-md shrink-0 flex items-center justify-center gap-2 transition active:scale-95 disabled:opacity-50 cursor-pointer text-white"
              >
                {isTestingApi ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Zap className="w-3.5 h-3.5 fill-current text-amber-300" />}
                <span>{isTestingApi ? "กำลังทดสอบ..." : "⚡ ตรวจสอบการเชื่อมต่อ API"}</span>
              </button>
            </div>

            {/* Test Result Message */}
            {apiTestResult && (
              <div className={`p-3 rounded-xl border text-xs flex items-start gap-2.5 ${
                apiTestResult.success
                  ? "bg-emerald-950/50 border-emerald-500/40 text-emerald-200"
                  : "bg-rose-950/50 border-rose-500/40 text-rose-200"
              }`}>
                {apiTestResult.success ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                )}
                <div>
                  <p className="font-semibold">{apiTestResult.message}</p>
                  {apiTestResult.success && apiTestResult.tier && (
                    <p className="text-[11px] text-emerald-300/80 mt-0.5">
                      แพ็กเกจ: <span className="font-bold">{apiTestResult.tier}</span> · โควตาคงเหลือ: <span className="font-bold">{typeof apiTestResult.remainingChars === "number" ? apiTestResult.remainingChars.toLocaleString() : apiTestResult.remainingChars} ตัวอักษร</span>
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* 4-Pillar Cross-Platform Synchronization Guarantee */}
          <div className="space-y-2.5">
            <div className="flex items-center gap-2 text-xs font-bold text-indigo-300">
              <Clock className="w-4 h-4 text-amber-400" />
              <span>4 เสาหลักกลไกซิงค์เวลา: มั่นใจ 100% เสียงตรงกับวิดีโอ Google Flow โดยไม่ต้องลุ้น</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
              <div className="bg-white/5 border border-white/10 rounded-xl p-3 space-y-1">
                <div className="font-bold text-amber-300 flex items-center gap-1.5">
                  <span>1. ⏱️ Syllable Budgeting</span>
                </div>
                <p className="text-[11px] text-slate-300 leading-relaxed">
                  คำนวณจำนวนพยางค์ภาษาไทย (~4.5 พยางค์/วิ) ให้ฟิตกับความยาวฉาก ไม่ล้นและไม่ขาดตั้งแต่เริ่ม
                </p>
              </div>

              <div className="bg-white/5 border border-white/10 rounded-xl p-3 space-y-1">
                <div className="font-bold text-emerald-300 flex items-center gap-1.5">
                  <span>2. 🎚️ FFmpeg Time-Fitting</span>
                </div>
                <p className="text-[11px] text-slate-300 leading-relaxed">
                  ระบบใน OS ตรวจสอบความยาวเสียง และปรับสปีด (atempo) หรือเติมความเงียบ (apad) ให้เท่าคลิปวิดีโอเป๊ะ
                </p>
              </div>

              <div className="bg-white/5 border border-white/10 rounded-xl p-3 space-y-1">
                <div className="font-bold text-cyan-300 flex items-center gap-1.5">
                  <span>3. 🎵 Master Track Concat</span>
                </div>
                <p className="text-[11px] text-slate-300 leading-relaxed">
                  รวมเสียงทุกฉากเข้าเป็น 1 ไฟล์ MP3 เดียว เรียงตาม Timecode แท้จริงของคลิป ไม่ต้องนั่งตัดต่อเอง
                </p>
              </div>

              <div className="bg-white/5 border border-white/10 rounded-xl p-3 space-y-1">
                <div className="font-bold text-purple-300 flex items-center gap-1.5">
                  <span>4. 🎬 Drop & Match 100%</span>
                </div>
                <p className="text-[11px] text-slate-300 leading-relaxed">
                  นำคลิปที่ได้จาก Flow มาวาง แล้วลาก Master Voiceover ทับด้านบน — เสียงจะตรงปากและภาพทันที!
                </p>
              </div>
            </div>
          </div>

          {/* Voiceover Modes: Per-Scene vs Single Master Timeline Audio */}
          <div className="pt-3 border-t border-white/10 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <span className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                <Sliders className="w-4 h-4 text-indigo-400" />
                <span>เลือกรูปแบบไฟล์เสียงพากย์ที่ต้องการผลิตใน OS (แบ่งสัดส่วนเวลาตรงกับคลิปเป๊ะ):</span>
              </span>
              <button
                type="button"
                onClick={() => setShowTimingBreakdown(!showTimingBreakdown)}
                className="text-[11px] text-indigo-300 hover:text-white underline font-semibold flex items-center gap-1 self-start sm:self-auto cursor-pointer"
              >
                <Clock className="w-3.5 h-3.5 text-amber-300" />
                <span>{showTimingBreakdown ? "▲ ซ่อนตารางสัดส่วนเวลา" : "▼ ดูตารางสัดส่วนเวลาฉากต่อฉาก (Timecode Breakdown)"}</span>
              </button>
            </div>

            {/* Timing Breakdown Table */}
            {showTimingBreakdown && (
              <div className="bg-slate-950/90 border border-indigo-500/30 rounded-2xl p-4 space-y-3 animate-fade-in text-xs font-sans">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-800">
                  <span className="font-bold text-amber-300 flex items-center gap-1.5">
                    <span>⏱️ ตารางควบคุมสัดส่วนเวลา (รวมความยาวทั้งคลิป: {targetDuration} วินาที · {scenes.length} ฉาก)</span>
                  </span>
                  <span className="text-[10.5px] font-mono text-emerald-400 bg-emerald-950/80 px-2.5 py-0.5 rounded-full border border-emerald-500/40">
                    ⚡ FFmpeg Frame-Accurate Sync Guarantee
                  </span>
                </div>

                <div className="max-h-56 overflow-y-auto space-y-1.5 pr-1">
                  {scenes.map((s) => {
                    const voiceId = sceneVoices[s.id] || autoDetectVoiceForScene(s.sceneNumber, s.shotType, s.thaiVoiceover, s.visualPromptEn, scenes.length);
                    const voiceObj = CURATED_VOICES.find(v => v.id === voiceId);
                    const isVoiced = sceneAudios[s.id]?.status === "success";

                    return (
                      <div key={s.id} className="grid grid-cols-12 gap-2 items-center p-2 rounded-xl bg-white/5 border border-white/5 text-[11px]">
                        <div className="col-span-2 sm:col-span-2 font-mono font-bold text-indigo-300 flex items-center gap-1">
                          <span className="px-1.5 py-0.5 rounded bg-indigo-900/60 text-white text-[10px]">#{s.sceneNumber}</span>
                          <span>{s.timecode}</span>
                        </div>
                        <div className="col-span-2 sm:col-span-1 font-semibold text-slate-400">
                          {s.durationSec}s
                        </div>
                        <div className="col-span-3 sm:col-span-3 font-semibold text-amber-200 truncate" title={voiceObj?.label}>
                          {voiceObj?.label || "Adam"}
                        </div>
                        <div className="col-span-3 sm:col-span-5 text-slate-300 truncate italic">
                          &ldquo;{s.thaiVoiceover}&rdquo;
                        </div>
                        <div className="col-span-2 sm:col-span-1 text-right">
                          <span className={`px-2 py-0.5 rounded text-[9.5px] font-bold ${
                            isVoiced ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30" : "bg-slate-800 text-slate-400"
                          }`}>
                            {isVoiced ? "พร้อม" : "รอเจน"}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* 2 Main Action Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {/* Option 1: Per-Scene Audios */}
              <div className="bg-white/5 border border-white/10 rounded-2xl p-4 flex flex-col justify-between gap-3 hover:border-emerald-500/30 transition-all">
                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-emerald-300 text-xs flex items-center gap-1.5">
                      <Mic className="w-4 h-4 text-emerald-400" />
                      <span>แบบที่ 1: เสียงพากย์แยกรายฉาก (Per-Scene Clips)</span>
                    </span>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300">
                      {Object.values(sceneAudios).filter(a => a.status === "success").length} / {scenes.length} ช็อต
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-300 leading-relaxed">
                    สร้างและดาวน์โหลดไฟล์เสียงแยกรายช็อตทีละไฟล์ สามารถกดฟังและปรับแต่งเสียงทีละฉากได้ในการ์ดด้านล่าง
                  </p>
                </div>

                <button
                  type="button"
                  disabled={isGeneratingAllAudios || scenes.length === 0}
                  onClick={handleGenerateAllSceneAudios}
                  className="w-full py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-xs shadow-md flex items-center justify-center gap-2 transition active:scale-95 disabled:opacity-50 cursor-pointer"
                >
                  {isGeneratingAllAudios ? (
                    <RefreshCw className="w-4 h-4 animate-spin" />
                  ) : (
                    <Mic className="w-4 h-4" />
                  )}
                  <span>
                    {isGeneratingAllAudios
                      ? `กำลังเจนเสียงฉากที่ ${generatingAudioProgress.current}/${generatingAudioProgress.total}...`
                      : `🎙️ เจนเสียงพากย์ครบทุกฉาก (${Object.values(sceneAudios).filter(a => a.status === "success").length}/${scenes.length})`}
                  </span>
                </button>
              </div>

              {/* Option 2: Single Master Timeline Continuous Audio */}
              <div className="bg-white/5 border border-white/10 rounded-2xl p-4 flex flex-col justify-between gap-3 hover:border-indigo-500/30 transition-all">
                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-indigo-300 text-xs flex items-center gap-1.5">
                      <Music className="w-4 h-4 text-purple-400" />
                      <span>แบบที่ 2: เสียงพากย์ยาวอันเดียว (Master Timeline Audio)</span>
                    </span>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-300">
                      1 ไฟล์ MP3 ({targetDuration}s)
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-300 leading-relaxed">
                    รวมเสียงทุกฉากให้อยู่ในไฟล์เดียว แบ่งสัดส่วนเวลาตาม Timecode และเติมช่องว่างเงียบให้เป๊ะตรงกับวิดีโอ 100%
                  </p>
                </div>

                <div className="space-y-2">
                  <button
                    type="button"
                    disabled={isGeneratingMasterAudio || scenes.length === 0}
                    onClick={handleDownloadMasterTrack}
                    className="w-full py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold text-xs shadow-md flex items-center justify-center gap-2 transition active:scale-95 disabled:opacity-50 cursor-pointer"
                  >
                    {isGeneratingMasterAudio ? (
                      <RefreshCw className="w-4 h-4 animate-spin" />
                    ) : (
                      <Download className="w-4 h-4" />
                    )}
                    <span>
                      {isGeneratingMasterAudio
                        ? "กำลังประกอบ Master Audio Track..."
                        : `🎵 ดาวน์โหลด Master Voiceover MP3 (ยาว ${targetDuration}s ไฟล์เดียว)`}
                    </span>
                  </button>

                  {masterAudioUrl && (
                    <div className="flex items-center justify-between gap-2 bg-slate-950 px-3 py-1.5 rounded-xl border border-indigo-500/30">
                      <span className="text-[10px] font-bold text-indigo-300 shrink-0">ฟัง Master Track:</span>
                      <audio controls src={masterAudioUrl} className="h-6 w-full" />
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {studioStep === "voice" && (
          <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs">
            <div>
              <div className="text-xs font-bold text-emerald-950">ขั้นตอนถัดไป: นำคำสั่งไปรันใน Google Flow</div>
              <div className="text-[11px] text-emerald-800">เมื่อได้ไฟล์เสียงและล็อกเวลาเป๊ะแล้ว นำ Master Directive ไปรันใน Google Flow ได้เลย</div>
            </div>
            <button
              type="button"
              onClick={() => setStudioStep("flow")}
              className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs shadow-xs shrink-0 cursor-pointer"
            >
              ไปยัง Step 3: Google Flow →
            </button>
          </div>
        )}
      </div>
      )}

      {/* Dynamic Scene Cards Grid */}
      {(studioStep === "storyboard" || studioStep === "all") && (
        <div className="space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {scenes.map((scene, sceneIdx) => {
            const accentColor = sceneIdx === 0
              ? "amber"
              : sceneIdx === scenes.length - 1
              ? "emerald"
              : "indigo";
            const accentBarClass = sceneIdx === 0
              ? "bg-amber-500"
              : sceneIdx === scenes.length - 1
              ? "bg-emerald-500"
              : "bg-indigo-600";

            return (
            <div
              key={scene.id}
              className="group relative bg-white rounded-2xl border border-slate-200/80 shadow-xs hover:shadow-md hover:border-indigo-200 transition-all duration-200 overflow-hidden"
            >
              {/* Left Accent Bar */}
              <div className={`absolute left-0 top-0 bottom-0 w-1 ${accentBarClass} rounded-l-2xl`} />

              <div className="pl-5 pr-5 pt-5 pb-4 space-y-4">
                {/* Card Header */}
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <div className="flex items-center gap-3">
                    <span className={`w-9 h-9 rounded-xl flex items-center justify-center font-mono font-bold text-sm shadow-xs text-white ${
                      sceneIdx === 0
                        ? "bg-amber-500"
                        : sceneIdx === scenes.length - 1
                        ? "bg-emerald-600"
                        : "bg-indigo-600"
                    }`}>
                      {scene.sceneNumber < 10 ? `0${scene.sceneNumber}` : scene.sceneNumber}
                    </span>
                    <div>
                      <span className="text-[13px] font-bold text-slate-900 leading-tight block">{scene.shotType}</span>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-[11px] text-indigo-600 font-mono font-bold flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {scene.timecode}
                        </span>
                        <span className="text-[10px] text-slate-400">·</span>
                        <span className="text-[10px] font-semibold text-slate-500">{scene.durationSec}s</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10.5px] px-2.5 py-1 rounded-lg bg-slate-100 text-slate-600 font-semibold max-w-[140px] truncate hidden sm:flex items-center gap-1" title={scene.cameraMovement}>
                      <Camera className="w-3 h-3 text-slate-400 shrink-0" />
                      {scene.cameraMovement}
                    </span>

                    {/* Re-roll Alternative Prompt for this scene */}
                    <button
                      type="button"
                      disabled={rerollingSceneId === scene.id}
                      onClick={() => handleRerollScenePrompt(scene)}
                      className="px-2.5 py-1.5 rounded-lg text-[11px] font-bold text-amber-800 hover:text-white bg-amber-50 hover:bg-amber-600 border border-amber-200 hover:border-amber-600 cursor-pointer flex items-center gap-1.5 transition-all duration-200 disabled:opacity-50"
                      title="สร้าง Prompt ทางเลือกใหม่สำหรับฉากนี้ โดยรักษาเนื้อเรื่องและเชื่อมกับฉากอื่นตามปกติ"
                    >
                      {rerollingSceneId === scene.id ? (
                        <>
                          <RefreshCw className="w-3 h-3 animate-spin text-amber-600" />
                          <span className="hidden sm:inline">กำลังคิด...</span>
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-3 h-3 text-amber-500" />
                          <span>✨ เจนใหม่</span>
                        </>
                      )}
                    </button>

                    {editingSceneId === scene.id ? (
                      <button
                        type="button"
                        onClick={() => setEditingSceneId(null)}
                        className="px-2.5 py-1.5 rounded-lg text-[11px] font-bold text-slate-500 hover:text-slate-800 bg-slate-100 hover:bg-slate-200 cursor-pointer transition-colors"
                      >
                        ✕ ยกเลิก
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleStartEditScene(scene)}
                        className="px-3 py-1.5 rounded-lg text-[11px] font-bold text-indigo-700 hover:text-white bg-indigo-50 hover:bg-indigo-600 border border-indigo-200 hover:border-indigo-600 cursor-pointer flex items-center gap-1.5 transition-all duration-200"
                      >
                        <span>✏️ แก้ไข</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* CARD BODY: EDIT MODE VS VIEW MODE */}
                {editingSceneId === scene.id ? (
                  <div className="space-y-4 p-5 bg-gradient-to-br from-amber-50/60 to-orange-50/30 rounded-xl border border-amber-200/80 text-xs">
                    <div className="font-bold text-amber-950 flex flex-wrap items-center justify-between gap-2">
                      <span className="flex items-center gap-2 text-[13px]">
                        <Wand2 className="w-4 h-4 text-amber-600" />
                        แก้ไขช็อต {scene.sceneNumber}
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          disabled={rerollingSceneId === scene.id}
                          onClick={() => handleRerollScenePrompt(scene)}
                          className="text-[11px] text-amber-900 bg-amber-200/80 hover:bg-amber-300 px-3 py-1.5 rounded-lg font-bold flex items-center gap-1.5 cursor-pointer transition-colors disabled:opacity-50"
                          title="สร้าง Prompt ทางเลือกใหม่สำหรับช็อตนี้ โดยรักษาเนื้อเรื่องและเชื่อมกับฉากอื่น"
                        >
                          {rerollingSceneId === scene.id ? (
                            <>
                              <RefreshCw className="w-3 h-3 animate-spin text-amber-700" />
                              <span>กำลังคิด Prompt ทางเลือกใหม่...</span>
                            </>
                          ) : (
                            <>
                              <Sparkles className="w-3.5 h-3.5 text-amber-700" />
                              <span>✨ สุ่ม Prompt ทางเลือกใหม่ (คงเรื่องเดิม)</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>

                    {/* Edit On-Screen Text */}
                    <div className="space-y-1.5">
                      <label className="text-[12px] font-bold text-slate-800 flex items-center gap-1.5">
                        <Type className="w-3.5 h-3.5 text-indigo-600" />
                        ข้อความบนคลิป (ภาษาไทย)
                      </label>
                      <input
                        type="text"
                        value={editForm.onScreenTextTh}
                        onChange={(e) => setEditForm(prev => ({ ...prev, onScreenTextTh: e.target.value }))}
                        className="w-full bg-white border border-indigo-200 rounded-xl px-4 py-2.5 text-[13px] font-bold text-indigo-950 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 shadow-sm"
                        placeholder="พิมพ์ข้อความภาษาไทย..."
                      />
                    </div>

                    {/* Edit Text Position */}
                    <div className="space-y-1.5">
                      <label className="text-[12px] font-bold text-slate-700 flex items-center gap-1.5">
                        <Layers className="w-3.5 h-3.5 text-slate-500" />
                        ตำแหน่งข้อความ
                      </label>
                      <select
                        value={editForm.textPosition}
                        onChange={(e) => setEditForm(prev => ({ ...prev, textPosition: e.target.value }))}
                        className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-[13px] font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                      >
                        <option value="Top Headline">Top Headline (พาดหัวบนสุด)</option>
                        <option value="Lower Third">Lower Third (แถบด้านล่าง)</option>
                        <option value="Center Punchy">Center Punchy (เด่นตรงกลาง)</option>
                        <option value="Bottom Center CTA">Bottom Center CTA (ปุ่มกระตุ้นท้ายคลิป)</option>
                      </select>
                    </div>

                    {/* Edit Voiceover */}
                    <div className="space-y-1.5">
                      <label className="text-[12px] font-bold text-emerald-900 flex items-center gap-1.5">
                        <Volume2 className="w-3.5 h-3.5 text-emerald-600" />
                        เสียงพากย์ไทย (Voiceover)
                      </label>
                      <textarea
                        rows={2}
                        value={editForm.thaiVoiceover}
                        onChange={(e) => setEditForm(prev => ({ ...prev, thaiVoiceover: e.target.value }))}
                        className="w-full bg-white border border-emerald-200 rounded-xl p-3 text-[13px] text-emerald-950 font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 shadow-sm"
                        placeholder="บทพูดพากย์ภาษาไทย..."
                      />
                    </div>

                    {/* Edit Visual Prompt */}
                    <div className="space-y-1.5">
                      <label className="text-[12px] font-bold text-slate-700 flex items-center gap-1.5">
                        <ImageIcon className="w-3.5 h-3.5 text-indigo-600" />
                        Visual Prompt (EN)
                      </label>
                      <textarea
                        rows={3}
                        value={editForm.visualPromptEn}
                        onChange={(e) => setEditForm(prev => ({ ...prev, visualPromptEn: e.target.value }))}
                        className="w-full bg-white border border-slate-200 rounded-xl p-3 font-mono text-[12px] text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 shadow-sm"
                        placeholder="Photorealistic 8k..."
                      />
                    </div>

                    {/* Edit Camera Movement */}
                    <div className="space-y-1.5">
                      <label className="text-[12px] font-bold text-slate-700 flex items-center gap-1.5">
                        <Camera className="w-3.5 h-3.5 text-slate-500" />
                        Camera Movement
                      </label>
                      <input
                        type="text"
                        value={editForm.cameraMovement}
                        onChange={(e) => setEditForm(prev => ({ ...prev, cameraMovement: e.target.value }))}
                        className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-[13px] text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                        placeholder="Smooth Forward Tracking 35mm"
                      />
                    </div>

                    {/* Edit Physical Motion Choreography (Veo 2) */}
                    <div className="space-y-1.5">
                      <label className="text-[12px] font-bold text-purple-900 flex items-center gap-2">
                        <Film className="w-3.5 h-3.5 text-purple-600" />
                        <span>Motion Choreography (Veo 2)</span>
                        <span className="text-[9px] px-2 py-0.5 bg-purple-100 text-purple-700 rounded-full font-semibold">ฟิสิกส์จริง</span>
                      </label>
                      <textarea
                        rows={3}
                        value={editForm.motionPrompt}
                        onChange={(e) => setEditForm(prev => ({ ...prev, motionPrompt: e.target.value }))}
                        className="w-full bg-white border border-purple-200 rounded-xl p-3 font-mono text-[12px] text-purple-950 focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 shadow-sm"
                        placeholder="Photorealistic 8K image-to-video. Real-world physical action..."
                      />
                    </div>

                    {/* Action Buttons */}
                    <div className="flex items-center justify-end gap-3 pt-3 border-t border-amber-200/60">
                      <button
                        type="button"
                        onClick={() => setEditingSceneId(null)}
                        className="px-4 py-2 rounded-xl text-[13px] font-semibold text-slate-600 bg-white border border-slate-200 hover:bg-slate-50 cursor-pointer transition-colors"
                      >
                        ยกเลิก
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSaveScene(scene.id)}
                        className="px-5 py-2 rounded-xl text-[13px] font-bold text-white bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 shadow-md shadow-indigo-600/20 cursor-pointer transition-all active:scale-95"
                      >
                        ✓ บันทึกการแก้ไข
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {/* Thai Voiceover Script & Audio Station */}
                    <div className="bg-gradient-to-r from-emerald-50 to-teal-50/50 border border-emerald-200/70 rounded-xl p-4 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="flex items-center gap-2 text-[12px] font-bold text-emerald-900">
                          <div className="w-6 h-6 rounded-lg bg-emerald-500 text-white flex items-center justify-center">
                            <Volume2 className="w-3.5 h-3.5" />
                          </div>
                          เสียงพากย์ไทย (ช็อต {scene.sceneNumber} · {scene.durationSec}s)
                        </span>

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => copyToClipboard(scene.thaiVoiceover, `voice-${scene.id}`, "เสียงพากย์ไทย")}
                            className="text-[11px] text-emerald-700 hover:text-white hover:bg-emerald-600 font-bold px-2.5 py-1 rounded-lg border border-emerald-200 hover:border-emerald-600 cursor-pointer transition-all duration-200 flex items-center gap-1"
                          >
                            {copiedKey === `voice-${scene.id}` ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                            {copiedKey === `voice-${scene.id}` ? "คัดลอกแล้ว!" : "คัดลอก"}
                          </button>
                        </div>
                      </div>

                      <p className="text-[13px] font-semibold text-emerald-950 leading-relaxed pl-8">
                        &ldquo;{scene.thaiVoiceover}&rdquo;
                      </p>

                      {/* Voice Selection & Generation Action */}
                      <div className="pt-2 border-t border-emerald-200/60 flex flex-wrap items-center justify-between gap-2 pl-8">
                        <div className="flex items-center gap-2">
                          <span className="text-[11px] font-bold text-emerald-900">เลือกเสียง:</span>
                          <select
                            value={sceneVoices[scene.id] || autoDetectVoiceForScene(
                              scene.sceneNumber,
                              scene.shotType,
                              scene.thaiVoiceover,
                              scene.visualPromptEn,
                              scenes.length
                            )}
                            onChange={(e) => {
                              const newV = e.target.value;
                              setSceneVoices(prev => ({ ...prev, [scene.id]: newV }));
                            }}
                            className="text-[11px] bg-white border border-emerald-300 rounded-lg px-2 py-1 font-semibold text-emerald-900 focus:outline-none focus:border-emerald-600"
                          >
                            {CURATED_VOICES.map((v) => (
                              <option key={v.id} value={v.id}>
                                {v.label}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            disabled={sceneAudios[scene.id]?.status === "generating"}
                            onClick={() => handleGenerateSceneAudio(scene)}
                            className="text-[11px] bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-3 py-1 rounded-lg shadow-xs flex items-center gap-1.5 transition active:scale-95 disabled:opacity-50 cursor-pointer"
                          >
                            {sceneAudios[scene.id]?.status === "generating" ? (
                              <RefreshCw className="w-3 h-3 animate-spin" />
                            ) : (
                              <Mic className="w-3 h-3" />
                            )}
                            <span>
                              {sceneAudios[scene.id]?.status === "generating"
                                ? "กำลังเจนเสียง..."
                                : sceneAudios[scene.id]?.status === "success"
                                ? "🔄 เจนเสียงใหม่"
                                : "🎙️ เจนเสียงช็อตนี้"}
                            </span>
                          </button>

                          {sceneAudios[scene.id]?.audioUrl && (
                            <button
                              type="button"
                              onClick={() => handleDownloadSingleAudio(scene)}
                              className="text-[11px] bg-white hover:bg-emerald-50 text-emerald-800 border border-emerald-300 font-bold px-2.5 py-1 rounded-lg shadow-xs flex items-center gap-1 transition active:scale-95 cursor-pointer"
                              title="ดาวน์โหลดไฟล์ MP3 ช็อตนี้"
                            >
                              <Download className="w-3 h-3" />
                              <span>MP3</span>
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Audio Player and Millisecond Sync Verification */}
                      {sceneAudios[scene.id]?.audioUrl && (
                        <div className="bg-white/90 border border-emerald-300/80 rounded-lg p-2.5 ml-8 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2 shadow-xs">
                          <audio
                            controls
                            src={sceneAudios[scene.id]?.audioUrl}
                            className="h-7 w-full sm:w-64"
                          />
                          <span className="text-[10px] font-mono font-bold text-emerald-800 bg-emerald-100/90 px-2 py-1 rounded-md text-center">
                            ⏱️ {sceneAudios[scene.id]?.durationSec}s / คลิป {scene.durationSec}s (ตรงเป๊ะ 100%)
                          </span>
                        </div>
                      )}
                    </div>

                    {/* On-Screen Thai Text */}
                    <div className="bg-gradient-to-r from-indigo-50 to-violet-50/50 border border-indigo-200/70 rounded-xl p-4 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="flex items-center gap-2 text-[12px] font-bold text-indigo-900">
                          <div className="w-6 h-6 rounded-lg bg-indigo-500 text-white flex items-center justify-center">
                            <Type className="w-3.5 h-3.5" />
                          </div>
                          ข้อความบนคลิป
                          {scene.textPosition && (
                            <span className="text-[10px] text-indigo-600 bg-indigo-100/80 px-2 py-0.5 rounded-full font-semibold ml-1">
                              {scene.textPosition}
                            </span>
                          )}
                        </span>
                        <button
                          type="button"
                          onClick={() => copyToClipboard(scene.onScreenTextTh || "", `text-${scene.id}`, "ข้อความบนคลิป")}
                          className="text-[11px] text-indigo-700 hover:text-white hover:bg-indigo-600 font-bold px-3 py-1 rounded-lg border border-indigo-200 hover:border-indigo-600 cursor-pointer transition-all duration-200 flex items-center gap-1.5"
                        >
                          {copiedKey === `text-${scene.id}` ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                          {copiedKey === `text-${scene.id}` ? "คัดลอกแล้ว!" : "คัดลอก"}
                        </button>
                      </div>
                      <p className="text-[14px] font-black text-indigo-950 leading-relaxed pl-8 font-sans">
                        &ldquo;{scene.onScreenTextTh || "พิกัดลับที่ไม่ควรพลาด ✨"}&rdquo;
                      </p>
                    </div>

                    {/* Visual Prompt */}
                    {(activePipelineTab === "phase1_stills" || activePipelineTab === "all") && (
                      <div className="space-y-2 bg-gradient-to-br from-slate-50 to-gray-50 p-4 rounded-xl border border-slate-200/70">
                        <div className="flex items-center justify-between">
                          <span className="flex items-center gap-2 text-[12px] font-bold text-slate-800">
                            <div className="w-6 h-6 rounded-lg bg-slate-700 text-white flex items-center justify-center">
                              <ImageIcon className="w-3.5 h-3.5" />
                            </div>
                            Visual Prompt (EN)
                          </span>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              disabled={rerollingSceneId === scene.id}
                              onClick={() => handleRerollScenePrompt(scene)}
                              className="text-[11px] text-amber-700 hover:text-white hover:bg-amber-600 font-bold px-2.5 py-1 rounded-lg border border-amber-200 hover:border-amber-600 cursor-pointer transition-all duration-200 flex items-center gap-1 disabled:opacity-50"
                              title="สร้าง Prompt ทางเลือกใหม่สำหรับภาพนี้ โดยรักษาเรื่องเดิม"
                            >
                              {rerollingSceneId === scene.id ? (
                                <RefreshCw className="w-3 h-3 animate-spin text-amber-600" />
                              ) : (
                                <Sparkles className="w-3 h-3 text-amber-500" />
                              )}
                              <span>สุ่มมุมมองใหม่</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => copyToClipboard(scene.visualPromptEn, `visual-${scene.id}`, "Visual Prompt")}
                              className="text-[11px] text-slate-600 hover:text-white hover:bg-slate-700 font-bold px-3 py-1 rounded-lg border border-slate-200 hover:border-slate-700 cursor-pointer transition-all duration-200 flex items-center gap-1.5"
                            >
                              {copiedKey === `visual-${scene.id}` ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
                              {copiedKey === `visual-${scene.id}` ? "คัดลอกแล้ว!" : "คัดลอก Prompt"}
                            </button>
                          </div>
                        </div>
                        <p className="font-mono text-[12px] text-slate-700 leading-relaxed select-all pl-8">
                          {scene.visualPromptEn}
                        </p>
                      </div>
                    )}

                    {/* Veo Motion Prompt */}
                    {(activePipelineTab === "phase2_motion" || activePipelineTab === "all") && (
                      <div className="space-y-2 bg-gradient-to-br from-purple-50/60 to-violet-50/40 p-4 rounded-xl border border-purple-200/70">
                        <div className="flex items-center justify-between">
                          <span className="flex items-center gap-2 text-[12px] font-bold text-purple-900">
                            <div className="w-6 h-6 rounded-lg bg-purple-600 text-white flex items-center justify-center">
                              <Film className="w-3.5 h-3.5" />
                            </div>
                            <span>Veo 2 Motion ({scene.durationSec}s)</span>
                            <span className="text-[9px] px-2 py-0.5 bg-purple-200/60 text-purple-800 rounded-full font-semibold">ฟิสิกส์จริง</span>
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              const veo = scene.motionPrompt || `Image-to-video animation: Camera executes ${scene.cameraMovement}. Duration: ${scene.durationSec}s. Real-world physical action, smooth motion, natural depth, preserve character and product consistency, zero morphing. 24fps.`;
                              copyToClipboard(veo, `veo-${scene.id}`, "Veo 2 Motion Prompt");
                            }}
                            className="text-[11px] text-purple-700 hover:text-white hover:bg-purple-600 font-bold px-3 py-1 rounded-lg border border-purple-200 hover:border-purple-600 cursor-pointer transition-all duration-200 flex items-center gap-1.5"
                          >
                            {copiedKey === `veo-${scene.id}` ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
                            {copiedKey === `veo-${scene.id}` ? "คัดลอกแล้ว!" : "คัดลอก Motion"}
                          </button>
                        </div>
                        <p className="font-mono text-[12px] text-purple-900 leading-relaxed select-all pl-8">
                          {scene.motionPrompt || `Image-to-video animation: Camera executes ${scene.cameraMovement}. Duration: ${scene.durationSec}s. Real-world physical action, smooth motion, natural depth, preserve character and product consistency, zero morphing. 24fps.`}
                        </p>
                      </div>
                    )}

                    {/* Detail & Face Correction Prompt Button + Direct Video Studio Link */}
                    <div className="pt-2 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 mt-2">
                      <Link
                        href={`/studio?topic=${encodeURIComponent(`${scene.visualPromptEn}. ${scene.motionPrompt || ""}`.trim())}`}
                        className="text-[11px] font-bold text-blue-700 hover:text-blue-900 bg-blue-50 hover:bg-blue-100 px-3 py-1.5 rounded-lg border border-blue-200 transition-all flex items-center gap-1.5 cursor-pointer shadow-2xs"
                        title="ส่งเฉพาะฉากนี้ไปเรนเดอร์วิดีโออัตโนมัติใน AI Video Studio"
                      >
                        <Play className="w-3 h-3 fill-current text-blue-600" />
                        <span>🎬 ส่งฉากนี้ไปเจนวิดีโอ (AI Studio)</span>
                      </Link>

                      <button
                        type="button"
                        onClick={() => {
                          const isHumanSubject = referenceMode === "with_images" || /portrait|model|person|man|woman|face/i.test(scene.visualPromptEn);
                          const fix = isHumanSubject
                            ? `Portrait of same subject from Slot 1 reference photo, symmetrical face, natural skin texture, sharp clear eyes, photorealistic 8k, fix distorted facial features --ar ${aspectRatio}`
                            : `${scene.visualPromptEn}, photorealistic 8k, sharp focus, natural textures, perfect lighting, zero distortion, high fidelity --ar ${aspectRatio}`;
                          copyToClipboard(fix, `facefix-${scene.id}`, isHumanSubject ? "คำสั่งแก้ใบหน้า" : "คำสั่งปรับแก้รายละเอียด");
                        }}
                        className="text-[11px] font-bold text-slate-600 hover:text-purple-700 hover:bg-purple-50 px-3 py-1.5 rounded-lg border border-slate-200 hover:border-purple-300 transition-all flex items-center gap-1.5 cursor-pointer"
                        title="คัดลอกคำสั่งสำหรับปรับแก้รายละเอียดหรือใบหน้าที่เพี้ยนใน Google Flow"
                      >
                        {copiedKey === `facefix-${scene.id}` ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-600" />
                            <span className="text-emerald-700">✓ คัดลอก Prompt ปรับแก้แล้ว</span>
                          </>
                        ) : (
                          <>
                            <RefreshCw className="w-3.5 h-3.5 text-slate-500" />
                            <span>คัดลอก Prompt ปรับแก้ภาพ (Fix Prompt)</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          );
          })}
        </div>

        {studioStep === "storyboard" && (
          <div className="p-4 bg-indigo-50 border border-indigo-200 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs">
            <div>
              <div className="text-xs font-bold text-indigo-950">ขั้นตอนถัดไป: สร้างเสียงพากย์ AI ล็อกเวลาตรงคลิป</div>
              <div className="text-[11px] text-indigo-800">สร้างเสียงพากย์ภาษาไทยให้ตรงกับความยาวของแต่ละฉากแบบระดับมิลลิวินาที (100% Time-Fitted)</div>
            </div>
            <button
              type="button"
              onClick={() => setStudioStep("voice")}
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-xs shrink-0 cursor-pointer"
            >
              ไปยัง Step 2: เสียงพากย์ AI →
            </button>
          </div>
        )}
      </div>
      )}

      {/* DISCREET DEVELOPER JSON DRAWER (BOTTOM - ZERO CLUTTER) */}
      <div className="border-t border-[#E8E9EC] pt-6">
        <button
          type="button"
          onClick={() => setJsonDrawerOpen(!jsonDrawerOpen)}
          className="text-xs font-semibold text-slate-400 hover:text-slate-600 flex items-center gap-1.5 cursor-pointer"
        >
          <Code2 className="w-3.5 h-3.5" />
          <span>⚙️ ขั้นสูงสำหรับ Developer: ดู Google Flow JSON Schema (v2.1.0) {jsonDrawerOpen ? "▲ ซ่อน" : "▼ แสดง"}</span>
        </button>

        {jsonDrawerOpen && (
          <div className="mt-3 bg-slate-950 p-4 rounded-xl text-cyan-300 font-mono text-xs max-h-64 overflow-y-auto select-all border border-slate-800 shadow-inner">
            <pre>
              {JSON.stringify({
                workflow_name: "PK_Commercial_Video_Studio_v3",
                target_duration_sec: targetDuration,
                pacing_style: pacingStyle,
                scene_count: scenes.length,
                aspect_ratio: aspectRatio,
                scenes: scenes.map(s => ({
                  scene: s.sceneNumber,
                  duration_sec: s.durationSec,
                  timecode: s.timecode,
                  type: s.shotType,
                  prompt: s.visualPromptEn,
                  voiceover: s.thaiVoiceover,
                  camera: s.cameraMovement
                }))
              }, null, 2)}
            </pre>
          </div>
        )}
      </div>

      {/* BLUEPRINT V3 MODAL */}
      {blueprintV3ModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-white rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-200 p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-emerald-600 text-white">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-base font-black text-slate-900">
                    พิมพ์เขียว Google Flow 3.0 (Zero-Error Architecture)
                  </h2>
                  <p className="text-xs text-slate-500">
                    รองรับทุกความยาวคลิปและจำนวนฉาก ➔ เจนภาพนิ่งตรวจหน้า ➔ แปลงเป็นวิดีโอ
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setBlueprintV3ModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg cursor-pointer"
              >
                ✕ ปิด
              </button>
            </div>

            <div className="space-y-4 text-xs text-slate-700 leading-relaxed">
              <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 space-y-2">
                <div className="font-bold text-emerald-950 text-[13px]">
                  💡 แก้ปัญหา Error ที่ต้นตอ:
                </div>
                <p>
                  1. <strong>ไม่มีปุ่มซับซ้อนใน Google Flow</strong>: ให้ OS คิดสัดส่วน จังหวะเวลา ไทม์โค้ด และสคริปต์มาให้ครบใน Master Directive<br />
                  2. <strong>Plain-Text Directive</strong>: ไม่ใส่ Markdown Backticks หรือ JSON แปลกปลอม ทำให้ตัวแปลงของ Google Flow ทำงานได้ราบรื่น 100%<br />
                  3. <strong>Image-First Pipeline</strong>: เจนภาพนิ่ง Keyframes ออกมาก่อน ตรวจเช็คหน้าคนให้เป๊ะ ➔ ค่อยกดแปลงเป็นวิดีโอ หมดปัญหาคลิปหน้าเบี้ยว
                </p>
              </div>

              <div className="border border-slate-200 rounded-xl p-4 space-y-3 bg-slate-50">
                <div className="font-bold text-slate-900 text-xs uppercase tracking-wide">
                  โครงสร้าง 3 ช่องที่ต้องมีใน Google Flow:
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 font-mono text-[11px]">
                  <div className="p-3 bg-white rounded-lg border border-slate-200">
                    <div className="font-bold text-indigo-900">1. Master Directive</div>
                    <div className="text-slate-500 text-[10px] mt-1">ช่อง Textarea รับคำสั่งเดียวจาก OS</div>
                  </div>
                  <div className="p-3 bg-white rounded-lg border border-slate-200">
                    <div className="font-bold text-purple-900">2. Face Reference</div>
                    <div className="text-slate-500 text-[10px] mt-1">ช่องอัปโหลดรูปตัวแบบ/ใบหน้า</div>
                  </div>
                  <div className="p-3 bg-white rounded-lg border border-slate-200">
                    <div className="font-bold text-amber-900">3. Product Packshot</div>
                    <div className="text-slate-500 text-[10px] mt-1">ช่องอัปโหลดรูปสินค้าจริง</div>
                  </div>
                </div>
              </div>

              {/* Ready-to-copy Edit Fix Prompt Box */}
              <div className="bg-slate-900 text-slate-100 p-4 rounded-xl border border-teal-800/80 space-y-2.5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <span className="text-xs font-bold text-teal-300 flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-teal-400" />
                    <span>ทางเลือกที่ 1: คำสั่งแก้ Tool เดิมในแท็บ [ แก้ไข ] (แก้ Error + ล้าง Mock + Auto-Retry + บังคับไม่ปนเรื่อง):</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => copyToClipboard(GOOGLE_FLOW_FIX_PROMPT, "modal-fix-prompt", "Prompt แก้ไขในแท็บ [แก้ไข]")}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-teal-700 hover:bg-teal-600 text-white text-[11px] font-bold transition-all cursor-pointer shadow-xs"
                  >
                    {copiedKey === "modal-fix-prompt" ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-teal-200" />
                        <span>✓ คัดลอกคำสั่งแก้แล้ว!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5 text-teal-200" />
                        <span>📋 คัดลอกคำสั่งแก้ในแท็บ [แก้ไข]</span>
                      </>
                    )}
                  </button>
                </div>
                <p className="text-[11px] text-slate-300 leading-relaxed">
                  คลิกแท็บ <strong>[ แก้ไข ]</strong> ขวาบนใน Google Flow แล้ววางคำสั่งนี้ลงในช่องแชต เพื่อให้ Flow AI แก้ปัญหา Error และเพิ่มปุ่มเลือก มีรูป/ไม่มีรูป ทันที
                </p>
              </div>

              {/* Ready-to-copy Full Rebuild Prompt Box */}
              <div className="bg-slate-900 text-slate-100 p-4 rounded-xl border border-slate-800 space-y-2.5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <span className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-amber-400" />
                    <span>ทางเลือกที่ 2: คำสั่งสร้าง Tool ใหม่ v4.8 (Full Rebuild Prompt):</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => copyToClipboard(GOOGLE_FLOW_FULL_BUILDER_PROMPT, "modal-builder-prompt", "Prompt สร้าง Tool ใหม่")}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white text-[11px] font-bold transition-all cursor-pointer shadow-xs"
                  >
                    {copiedKey === "modal-builder-prompt" ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-200" />
                        <span>✓ คัดลอก Prompt แล้ว!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5 text-emerald-200" />
                        <span>📋 คัดลอก Prompt สร้าง Tool ใหม่</span>
                      </>
                    )}
                  </button>
                </div>
                <p className="text-[11px] text-slate-300 leading-relaxed font-mono">
                  คัดลอกข้อความนี้ไปวางในช่อง "Describe the tool you want to build" เมื่อต้องการสร้าง Tool ใหม่
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MAPPING GUIDE MODAL */}
      {mappingGuideOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-white rounded-2xl max-w-2xl w-full shadow-2xl border border-slate-200 p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <Compass className="w-5 h-5 text-indigo-600" />
                <h3 className="text-sm font-black text-slate-900">
                  ตารางสรุปจับคู่ช่องกรอก (PK Marketing AI OS ➔ Google Flow)
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setMappingGuideOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-lg cursor-pointer"
              >
                ✕ ปิด
              </button>
            </div>

            <div className="divide-y divide-slate-100 text-xs">
              <div className="py-2.5 flex items-center justify-between">
                <span className="font-bold text-indigo-950">📋 Master Directive (บนสุด)</span>
                <span className="text-slate-600 font-medium">วางในช่อง Prompt หลักของ Google Flow</span>
              </div>
              <div className="py-2.5 flex items-center justify-between">
                <span className="font-bold text-purple-950">👤 Slot 1: Face Reference</span>
                <span className="text-slate-600 font-medium">แนบรูปใบหน้านางแบบ/พรีเซนเตอร์/บัณฑิต</span>
              </div>
              <div className="py-2.5 flex items-center justify-between">
                <span className="font-bold text-amber-950">📦 Slot 2: Product Packshot</span>
                <span className="text-slate-600 font-medium">แนบรูปสินค้า/รถยนต์/สถานที่จริง</span>
              </div>
              <div className="py-2.5 flex items-center justify-between">
                <span className="font-bold text-slate-900">⏱️ ความยาวคลิปและไทม์โค้ด</span>
                <span className="text-slate-600 font-medium">ระบุอัตโนมัติใน Master Directive ตามที่เลือก</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SAVE PROJECT MODAL */}
      {saveProjectModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-slate-200 p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <Save className="w-5 h-5 text-amber-600" />
                <h3 className="text-sm font-black text-slate-900">
                  บันทึกงานเป็นโปรเจกต์ (Save Project)
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSaveProjectModalOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-lg cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <p className="text-slate-600 leading-relaxed">
                ตั้งชื่อโปรเจกต์เพื่อให้ค้นหาและนำกลับมาทำต่อได้ง่ายในประวัติ:
              </p>
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">ชื่อโปรเจกต์</label>
                <input
                  type="text"
                  value={projectNameInput}
                  onChange={(e) => setProjectNameInput(e.target.value)}
                  placeholder="เช่น กะเพราพริกแห้งโบราณ (20 ฉาก · 60s)"
                  className="w-full bg-[#F7F8FA] border border-[#E8E9EC] rounded-xl px-3.5 py-2.5 text-xs font-semibold text-slate-900 focus:outline-none focus:border-amber-500"
                  autoFocus
                />
              </div>

              {/* Summary Pill */}
              <div className="bg-amber-50/70 border border-amber-200/80 rounded-xl p-3 space-y-1.5 text-[11px]">
                <div className="font-bold text-amber-950 flex items-center justify-between">
                  <span>รายละเอียดที่กำลังบันทึก:</span>
                  <span className="text-amber-800 font-bold">{scenes.length || sceneCount} ฉาก ({targetDuration}s)</span>
                </div>
                <div className="text-slate-600 flex flex-wrap gap-2 pt-1 border-t border-amber-200/60">
                  <span>สัดส่วน: {aspectRatio}</span>
                  <span>•</span>
                  <span>โหมด: {referenceMode === "pure_prompt" ? "✨ Prompt ล้วน" : "🖼️ อ้างอิงรูป"}</span>
                  {activeBrand && (
                    <>
                      <span>•</span>
                      <span>แบรนด์: {activeBrand}</span>
                    </>
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setSaveProjectModalOpen(false)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                ยกเลิก
              </button>
              <button
                type="button"
                onClick={handleSaveProjectConfirm}
                disabled={!projectNameInput.trim()}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-amber-500 hover:bg-amber-600 text-white shadow-sm transition-all disabled:opacity-50 cursor-pointer"
              >
                ✓ ยืนยันบันทึกโปรเจกต์
              </button>
            </div>
          </div>
        </div>
      )}

      {/* PROJECT HISTORY MODAL */}
      {projectHistoryModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[85vh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden">
            {/* Header */}
            <div className="p-5 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                  <FolderOpen className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-black text-slate-900">
                    คลังประวัติโปรเจกต์ (Project History)
                  </h3>
                  <p className="text-[11px] text-slate-500 font-medium mt-0.5">
                    มีโปรเจกต์ที่บันทึกไว้ทั้งหมด {projects.length} รายการ (เปิดดูฉากย่อยและโหลดกลับมาทำงานต่อได้)
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setProjectHistoryModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Project List */}
            <div className="p-5 overflow-y-auto space-y-3 flex-1 custom-scrollbar">
              {projects.length === 0 ? (
                <div className="text-center py-12 space-y-2">
                  <FolderOpen className="w-10 h-10 text-slate-300 mx-auto" />
                  <p className="text-xs font-bold text-slate-700">ยังไม่มีโปรเจกต์ที่บันทึกไว้</p>
                  <p className="text-[11px] text-slate-500 max-w-xs mx-auto">
                    เมื่อคุณตั้งค่าหรือสร้างสคริปต์เสร็จแล้ว สามารถกดปุ่ม <span className="font-bold text-amber-700">"💾 บันทึกโปรเจกต์"</span> ด้านบน เพื่อเก็บงานไว้เป็นประวัติได้ตลอดเวลาครับ
                  </p>
                </div>
              ) : (
                projects.map((proj) => (
                  <div
                    key={proj.id}
                    className="p-4 rounded-xl border border-slate-200 hover:border-indigo-300 bg-white hover:bg-slate-50/50 transition-all shadow-2xs space-y-3 group"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h4 className="text-xs font-extrabold text-slate-900 leading-snug">
                          {proj.name}
                        </h4>
                        <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
                          <span className="px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 font-bold text-[10px] border border-indigo-200/60">
                            {proj.sceneCount || proj.scenes?.length || 8} ฉาก
                          </span>
                          <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-bold text-[10px]">
                            ⏱️ {proj.targetDuration}s
                          </span>
                          <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-bold text-[10px]">
                            สัดส่วน {proj.aspectRatio}
                          </span>
                          <span className="px-2 py-0.5 rounded-md bg-amber-50 text-amber-800 font-bold text-[10px] border border-amber-200/60">
                            {proj.referenceMode === "pure_prompt" ? "✨ Prompt ล้วน" : "🖼️ อ้างอิงรูป"}
                          </span>
                          {proj.brandName && (
                            <span className="text-[10px] text-slate-500 font-medium">
                              แบรนด์: {proj.brandName}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={(e) => handleDeleteProject(proj.id, e)}
                          className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                          title="ลบโปรเจกต์นี้"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleLoadProject(proj)}
                          className="px-3.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition-all shadow-xs flex items-center gap-1 cursor-pointer"
                        >
                          <span>เปิดทำงานต่อ</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Meta info & sample shot titles */}
                    <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-400">
                      <span>
                        บันทึกเมื่อ: {new Date(proj.createdAt).toLocaleDateString("th-TH", { day: "numeric", month: "short", year: "numeric" })} {new Date(proj.createdAt).toLocaleTimeString("th-TH", { hour: "2-digit", minute: "2-digit" })}
                      </span>
                      {proj.scenes && proj.scenes.length > 0 && (
                        <span className="text-slate-500 font-medium truncate max-w-xs">
                          ช็อตแรก: {proj.scenes[0].onScreenTextTh || proj.scenes[0].shotType}
                        </span>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* MASTER VIDEO CONCAT MODAL */}
      {concatModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-white rounded-2xl max-w-xl w-full shadow-2xl border border-slate-200 p-6 space-y-4 max-h-[90vh] flex flex-col">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <Film className="w-5 h-5 text-emerald-600" />
                <h3 className="text-sm font-black text-slate-900">
                  รวมคลิปเป็น 1 วิดีโอ Master Commercial (.MP4)
                </h3>
              </div>
              <button
                type="button"
                onClick={() => {
                  setConcatModalOpen(false);
                  setConcatError(null);
                }}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-lg cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-4 text-xs overflow-y-auto flex-1 custom-scrollbar">
              {mergedVideoResult ? (
                <div className="space-y-3">
                  <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-950 font-bold flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>รวมคลิปวิดีโอสมบูรณ์แล้ว ({mergedVideoResult.clipCount} ฉาก)!</span>
                  </div>

                  <div className="relative rounded-xl overflow-hidden bg-black aspect-[9/16] max-h-[400px] mx-auto shadow-md">
                    <video
                      src={mergedVideoResult.videoUrl}
                      controls
                      autoPlay
                      loop
                      className="w-full h-full object-contain"
                    />
                  </div>

                  <div className="flex items-center justify-between gap-3 pt-2">
                    <a
                      href={mergedVideoResult.videoUrl}
                      download={mergedVideoResult.fileName || "commercial_master.mp4"}
                      className="flex-1 py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-center text-xs shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Download className="w-4 h-4" />
                      <span>ดาวน์โหลดไฟล์ Master MP4</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => setMergedVideoResult(null)}
                      className="py-3 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition-colors cursor-pointer"
                    >
                      รวมคลิปใหม่อีกครั้ง
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <p className="text-slate-600 leading-relaxed">
                    ระบบจะนำไฟล์วิดีโอจากทุกฉากมารวมต่อกัน (Concatenate) ด้วย FFmpeg 9.0 คมชัดระดับ Full HD 1080p พร้อมปรับอัตราเฟรมและคุมจังหวะให้เนียนสนิท
                  </p>

                  <div className="space-y-1.5">
                    <label className="block text-[11px] font-bold text-slate-700">
                      รายการลิงก์วิดีโอ (วาง URL หรือลิงก์ MP4 แต่ละฉาก บรรทัดละ 1 ลิงก์):
                    </label>
                    <textarea
                      rows={5}
                      value={manualVideoUrls}
                      onChange={(e) => setManualVideoUrls(e.target.value)}
                      placeholder={`https://example.com/scene1.mp4\nhttps://example.com/scene2.mp4\nhttps://example.com/scene3.mp4`}
                      className="w-full bg-[#F7F8FA] border border-[#E8E9EC] rounded-xl p-3 text-xs font-mono text-slate-800 focus:outline-none focus:border-emerald-500"
                    />
                    <span className="text-[10px] text-slate-400">
                      💡 หากคลิปถูกเรนเดอร์ในระบบแล้ว จะดึงมารวมให้อัตโนมัติ หรือคัดลอกลิงก์วิดีโอจาก Google Flow มาวางที่นี่ได้เลยครับ
                    </span>
                  </div>

                  {concatError && (
                    <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-800 text-xs font-semibold flex items-center gap-2">
                      <X className="w-4 h-4 text-rose-600 shrink-0" />
                      <span>{concatError}</span>
                    </div>
                  )}

                  <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => setConcatModalOpen(false)}
                      className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
                    >
                      ยกเลิก
                    </button>
                    <button
                      type="button"
                      disabled={isConcatenating}
                      onClick={() => handleConcatVideos()}
                      className="px-5 py-2.5 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-md transition-all flex items-center gap-2 disabled:opacity-50 cursor-pointer"
                    >
                      {isConcatenating ? (
                        <>
                          <RotateCw className="w-4 h-4 animate-spin text-white" />
                          <span>กำลังประมวลผล FFmpeg รวมคลิป...</span>
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-4 h-4" />
                          <span>🚀 เริ่มรวมคลิปเป็น 1 วิดีโอทันที</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
