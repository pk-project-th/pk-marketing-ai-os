"use client";

import React, { useState, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import {
  Sparkles,
  ShoppingBag,
  Film,
  Music,
  Scissors,
  Video,
  ArrowRight,
  Copy,
  Check,
  Volume2,
  Image as ImageIcon,
  RefreshCw,
  Wand2,
  RotateCcw,
  FileDown
} from "lucide-react";
import {
  useHub,
  HubHandoffPayload,
  HubSceneItem
} from "@/context/HubContext";
import { useToast } from "@/components/ui/ToastProvider";
import {
  saveStudioState,
  loadStudioState
} from "@/lib/storage/persistent-media";
import { StudioClipMonitorAndSocialBar } from "@/components/hub/StudioClipMonitorAndSocialBar";

type OSCreationPresetMode =
  | "AFFILIATE"
  | "SHORT_FILM"
  | "MV_SONG"
  | "COMMERCIAL"
  | "VIRAL_SUBTITLE"
  | "CAR_HANDOVER";

const TARGET_STUDIOS = [
  {
    id: "affiliate",
    studioKey: "affiliate",
    title: "ShopClip Studio (คลิปปักตะกร้า)",
    href: "/affiliate",
    icon: ShoppingBag
  },
  {
    id: "short-film",
    studioKey: "short-film",
    title: "CineSeries Studio (หนังสั้น)",
    href: "/short-film",
    icon: Film
  },
  {
    id: "mv-studio",
    studioKey: "mv-studio",
    title: "BeatVerse Studio (ทำ MV เพลง)",
    href: "/mv-studio",
    icon: Music
  },
  {
    id: "commercial",
    studioKey: "commercial",
    title: "AdMaster Studio (โฆษณาแบรนด์)",
    href: "/commercial",
    icon: Video
  },
  {
    id: "subtitles",
    studioKey: "subtitles",
    title: "AutoCut & Sub (ตัดเงียบ/ทำซับ)",
    href: "/subtitles",
    icon: Scissors
  }
];

const OS_MODES: Array<{
  id: OSCreationPresetMode;
  label: string;
  badge: string;
  targetHref: string;
  targetStudioKey: string;
  targetLabel: string;
  defaultScenes: number;
  placeholder: string;
  examples: string[];
}> = [
  {
    id: "AFFILIATE",
    label: "🛒 คลิปขายของ & ปักตะกร้า",
    badge: "ส่งไป ShopClip Studio",
    targetHref: "/affiliate",
    targetStudioKey: "affiliate",
    targetLabel: "ShopClip Studio (ปักตะกร้า)",
    defaultScenes: 5,
    placeholder: "ระบุสินค้า จุดเด่น หรือโปรโมชัน เช่น: เซรั่มกันแดดหน้าฉ่ำ ลด 50% เหลือ 199 ส่งฟรี, รอกตกปลาตีไกลไม่ฟู่...",
    examples: [
      "กันแดดเนื้อเซรั่ม ทาแล้วหน้าฉ่ำไม่วอก กันน้ำกันเหงื่อ ปักตะกร้าลด 50% เหลือ 199.-",
      "รอกหยดน้ำบอดี้คาร์บอน ตีไกลลื่นหัวแตก สายตกปลาช่อนต้องมี",
      "เซ็ตข้าวกล่องคลีนอกไก่ซูวี 5 กล่อง 299 บาท เวฟ 2 นาทีฉ่ำอร่อยเหมือนเชฟทำสด"
    ]
  },
  {
    id: "SHORT_FILM",
    label: "🎬 หนังสั้น & ซีรีส์หลายตอน",
    badge: "ส่งไป CineSeries Studio",
    targetHref: "/short-film",
    targetStudioKey: "short-film",
    targetLabel: "CineSeries Studio (หนังสั้น)",
    defaultScenes: 6,
    placeholder: "ระบุพล็อตเรื่อง ตัวละคร และอารมณ์เรื่อง เช่น: หนังสั้นดราม่าพ่อลูกในร้านก๋วยเตี๋ยวโบราณ หักมุมซึ้งๆ...",
    examples: [
      "หนังสั้นดราม่าพ่อลูกในร้านก๋วยเตี๋ยวโบราณ หักมุมซึ้งกินใจตอนจบ",
      "หนังสั้นโรแมนติกพบกันโดยบังเอิญที่คาเฟ่เรือนกระจกเชียงรายท่ามกลางสายฝน",
      "ละครสั้นประธานบริษัทปลอมตัวมาขับซาเล้งลองใจพนักงานโชว์รูมรถ"
    ]
  },
  {
    id: "MV_SONG",
    label: "🎵 ทำ MV เพลง & คาราโอเกะ",
    badge: "ส่งไป BeatVerse Studio",
    targetHref: "/mv-studio",
    targetStudioKey: "mv-studio",
    targetLabel: "BeatVerse Studio (ทำ MV เพลง)",
    defaultScenes: 8,
    placeholder: "ระบุชื่อเพลง แนวเพลง คาแรคเตอร์นักร้อง หรือวางเนื้อเพลง...",
    examples: [
      "MV เพลงอินดี้ป๊อปอบอุ่น 'ใจมันไปทางเธอ' นางเอกสาววัย 22 ในคาเฟ่เรือนกระจกและสวนแสงเย็น",
      "MV เพลงลูกทุ่งล้านนาร่วมสมัย บรรยากาศดอยเชียงรายยามเช้าหมอกจางๆ",
      "MV เพลงเศร้าอกหัก เดินตากฝนใต้แสงไฟนีออนกรุงเทพยามค่ำคืน"
    ]
  },
  {
    id: "COMMERCIAL",
    label: "📺 โฆษณาแบรนด์พรีเมียม",
    badge: "ส่งไป AdMaster Studio",
    targetHref: "/commercial",
    targetStudioKey: "commercial",
    targetLabel: "AdMaster Studio (โฆษณาแบรนด์)",
    defaultScenes: 8,
    placeholder: "ระบุสินค้าหรือบริการที่ต้องการโฆษณาระดับพรีเมียม เช่น: อาหารคลีนเพื่อสุขภาพ 7 วัน, บริการล้างแอร์บ้านพรีเมียม...",
    examples: [
      "โฆษณาอาหารคลีนเพื่อสุขภาพ 7 วัน อกไก่ซูวีและแซลมอนย่าง เสิร์ฟร้อนในคอนโดหรู",
      "โฆษณาบริการล้างแอร์บ้านพรีเมียม ทีมช่างมืออาชีพ สะอาดไร้ฝุ่น เย็นฉ่ำประหยัดไฟ",
      "โฆษณาคาเฟ่มัทฉะพรีเมียมเชียงราย ชงสดแก้วต่อแก้ว บรรยากาศสวนญี่ปุ่น"
    ]
  },
  {
    id: "VIRAL_SUBTITLE",
    label: "✂️ บทพูดคลิปไวรัล & ทำซับ",
    badge: "ส่งไป AutoCut & Sub",
    targetHref: "/subtitles",
    targetStudioKey: "subtitles",
    targetLabel: "AutoCut & Sub (ตัดเงียบ/ทำซับ)",
    defaultScenes: 5,
    placeholder: "ระบุหัวข้อคลิปพูดหน้ากล้อง ความรู้ หรือทริคสั้นๆ ที่ต้องการบทพูดพร้อมซับไตเติล...",
    examples: [
      "3 เทคนิคใช้ AI ช่วยทำคลิปขายของปักตะกร้าให้ยอดพุ่งโดยไม่ต้องออกกองถ่ายเอง",
      "วิธีเช็คสุขภาพแบตเตอรี่รถยนต์ไฟฟ้าก่อนเดินทางไกล ฉบับเข้าใจง่ายใน 30 วินาที",
      "5 ประโยคเปิดคลิป Hook หยุดนิ้วคนดูบน TikTok ตั้งแต่ 3 วินาทีแรก"
    ]
  },
  {
    id: "CAR_HANDOVER",
    label: "🚗 ส่งมอบรถใหม่ & โชว์รูม",
    badge: "ส่งไป Director Skills",
    targetHref: "/skills-hub",
    targetStudioKey: "skills-hub",
    targetLabel: "Director Skills (สกิลผู้กำกับ)",
    defaultScenes: 6,
    placeholder: "ระบุรุ่นรถ สีรถ ชื่อลูกค้า หรือโปรโมชัน เช่น: ส่งมอบรถ Mazda CX-6e สีขาวมุก โบว์แดงยักษ์ ฟีลอบอุ่นครอบครัว...",
    examples: [
      "พิธีส่งมอบรถใหม่ Mazda CX-6e สีขาวมุก ติดโบว์แดงยักษ์ ส่งมอบกุญแจพร้อมช่อดอกไม้ ขับออกช่วง Golden Hour",
      "รีวิวเจาะลึกรถไฟฟ้า BYD Sealion 7 ในโชว์รูม 6 จังหวะหยุดนิ้ว โชว์ไฟหน้า Matrix LED และห้องโดยสารหรู",
      "โปรออกรถ 0 บาท ดอกเบี้ยพิเศษ โควต้า 3 คันสุดท้ายของเดือน"
    ]
  }
];

function enforceSinglePoliteParticle(text: string, particle: "ครับ" | "ค่ะ"): string {
  if (!text) return "";
  let cleaned = text
    .replace(/ครับ\s*\/\s*ค่ะ/g, particle)
    .replace(/ค่ะ\s*\/\s*ครับ/g, particle);
  if (particle === "ครับ") {
    cleaned = cleaned.replace(/นะคะ/g, "นะครับ").replace(/ค่ะ/g, "ครับ").replace(/คะ/g, "ครับ");
  } else {
    cleaned = cleaned.replace(/นะครับ/g, "นะคะ").replace(/ครับ/g, "ค่ะ");
  }
  return cleaned;
}

export default function PKBrainPage() {
  const router = useRouter();
  const { activeHandoff, setActiveHandoff, saveToVault } = useHub();
  const { showToast } = useToast();

  const [selectedMode, setSelectedMode] = useState<OSCreationPresetMode>("AFFILIATE");
  const [briefInput, setBriefInput] = useState("");
  const [aspectRatio, setAspectRatio] = useState<"9:16" | "16:9">("9:16");
  const [sceneCount, setSceneCount] = useState<number>(5);
  const [politeParticle, setPoliteParticle] = useState<"ครับ" | "ค่ะ">("ครับ");
  const [productPrice, setProductPrice] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);

  const [currentPayload, setCurrentPayload] = useState<HubHandoffPayload | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [ttsBusyScene, setTtsBusyScene] = useState<number | null>(null);
  const [imgBusyScene, setImgBusyScene] = useState<number | null>(null);
  const [isRestored, setIsRestored] = useState(false);

  const activeModeConfig = OS_MODES.find((m) => m.id === selectedMode) || OS_MODES[0];

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const savedOS = await loadStudioState<any>("os-brain");
        if (mounted && savedOS) {
          if (savedOS.selectedMode) setSelectedMode(savedOS.selectedMode);
          if (savedOS.briefInput !== undefined) setBriefInput(savedOS.briefInput);
          if (savedOS.aspectRatio) setAspectRatio(savedOS.aspectRatio);
          if (savedOS.sceneCount) setSceneCount(Number(savedOS.sceneCount));
          if (savedOS.politeParticle) setPoliteParticle(savedOS.politeParticle);
          if (savedOS.productPrice !== undefined) setProductPrice(savedOS.productPrice);
          if (savedOS.currentPayload) setCurrentPayload(savedOS.currentPayload);
        } else if (mounted && activeHandoff) {
          setCurrentPayload(activeHandoff);
        }
      } catch {} finally {
        if (mounted) setIsRestored(true);
      }
    })();
    return () => {
      mounted = false;
    };
  }, [activeHandoff]);

  useEffect(() => {
    if (!isRestored) return;
    saveStudioState("os-brain", {
      selectedMode,
      briefInput,
      aspectRatio,
      sceneCount,
      politeParticle,
      productPrice,
      currentPayload
    });
  }, [isRestored, selectedMode, briefInput, aspectRatio, sceneCount, politeParticle, productPrice, currentPayload]);

  const handleSelectMode = (mode: OSCreationPresetMode) => {
    setSelectedMode(mode);
    const cfg = OS_MODES.find((m) => m.id === mode);
    if (cfg) setSceneCount(cfg.defaultScenes);
  };

  const handleSwitchPoliteParticle = (nextParticle: "ครับ" | "ค่ะ") => {
    setPoliteParticle(nextParticle);
    if (currentPayload) {
      const updatedScenes = currentPayload.scenes.map((s) => ({
        ...s,
        voiceoverThai: enforceSinglePoliteParticle(s.voiceoverThai, nextParticle)
      }));
      const nextPayload: HubHandoffPayload = {
        ...currentPayload,
        hook3Sec: enforceSinglePoliteParticle(currentPayload.hook3Sec, nextParticle),
        fullScriptThai: updatedScenes.map((s) => s.voiceoverThai).join(" "),
        scenes: updatedScenes,
        updatedAt: new Date().toISOString()
      };
      setCurrentPayload(nextPayload);
      setActiveHandoff(nextPayload);
      showToast(`เปลี่ยนคำลงท้ายทุกฉากเป็น "${nextParticle}" ล้วนเรียบร้อย!`, "success");
    }
  };

  const singleMasterPrompt = useMemo(() => {
    if (!currentPayload || !currentPayload.scenes?.length) return "";
    return [
      `=== PK STUDIO BRAIN · SINGLE MASTER PROMPT ===`,
      `TITLE: ${currentPayload.title} | MODE: ${selectedMode} | RATIO: ${currentPayload.aspectRatio}`,
      `POLITE PARTICLE LOCK: "${politeParticle}" ONLY | TOTAL SHOTS: ${currentPayload.scenes.length}`,
      `3-SEC HOOK: "${currentPayload.hook3Sec}"`,
      `=========================================`,
      ...currentPayload.scenes.map(
        (s) =>
          `[SHOT ${String(s.sceneNumber).padStart(2, "0")} | ${s.timecode || `${s.durationSec}s`}] ${s.title}\n` +
          `• Visual Prompt (EN): ${s.visualPromptEn}\n` +
          `• Camera/Motion (EN): ${s.motionPromptEn}\n` +
          `• บทพากย์ไทย (${politeParticle}): "${s.voiceoverThai}"\n` +
          `• ข้อความบนจอ: "${s.onScreenText}"`
      )
    ].join("\n\n");
  }, [currentPayload, selectedMode, politeParticle]);

  const detectBestModeFromTopic = (
    text: string,
    fallback: OSCreationPresetMode
  ): OSCreationPresetMode => {
    const t = text.toLowerCase();
    if (/(mv|เพลง|ร้องเพลง|ทำนอง|มิวสิค|คัฟเวอร์|beatverse)/.test(t)) return "MV_SONG";
    if (/(หนังสั้น|ซีรีส์|ดราม่า|ละคร|ตอน|ep\.|cine|short\s*film)/.test(t)) return "SHORT_FILM";
    if (/(ส่งมอบรถ|รับรถ|โชว์รูม|handover)/.test(t)) return "CAR_HANDOVER";
    if (/(ซับ|subtitle|คาราโอเกะ|ถอดเสียง)/.test(t)) return "VIRAL_SUBTITLE";
    if (/(โฆษณา|แบรนด์|เปิดตัว|พรีเมียม|tvc|admaster|commercial)/.test(t)) return "COMMERCIAL";
    if (/(ปักตะกร้า|ขายของ|รีวิว|tiktok\s*shop|affiliate|shopclip|โปรโมชั่น)/.test(t)) return "AFFILIATE";
    return fallback;
  };

  const handleGenerateFromOS = async () => {
    const cleanBrief = briefInput.trim();
    if (!cleanBrief) {
      showToast(`กรุณาพิมพ์โจทย์หรือเลือกตัวอย่างโจทย์ก่อน${politeParticle}`, "info");
      return;
    }

    const resolvedMode = detectBestModeFromTopic(cleanBrief, selectedMode);
    if (resolvedMode !== selectedMode) {
      setSelectedMode(resolvedMode);
    }

    setIsGenerating(true);
    try {
      const goalMap: Record<OSCreationPresetMode, string> = {
        AFFILIATE: "COMMERCIAL",
        SHORT_FILM: "SHORT_FILM",
        MV_SONG: "MV_KARAOKE",
        CAR_HANDOVER: "COMMERCIAL",
        COMMERCIAL: "COMMERCIAL",
        VIRAL_SUBTITLE: "VIRAL_POV"
      };

      const res = await fetch("/api/ai/easy", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "GENERATE",
          prompt: `${cleanBrief}${productPrice ? ` (ราคา/โปรโมชัน: ${productPrice})` : ""} [บังคับใช้คำลงท้าย "${politeParticle}" เท่านั้น ห้ามใช้ "ครับ/ค่ะ" เด็ดขาด]`,
          format: "VIDEO",
          aiMode: "AI_FLOW",
          aspectRatio,
          contentGoal: goalMap[selectedMode],
          sceneCount: String(sceneCount)
        })
      });

      const data = await res.json().catch(() => ({}));
      const bp = data?.blueprint;
      const rawScenes = bp?.video_blueprint?.scenes || [];

      const mappedScenes: HubSceneItem[] =
        res.ok && rawScenes.length > 0
          ? Array.from({ length: sceneCount }).map((_, idx) => {
              const s = rawScenes[idx] || rawScenes[idx % rawScenes.length] || {};
              return {
                sceneNumber: idx + 1,
                title: s.scene_role || s.what_to_shoot || `ฉากที่ ${idx + 1}`,
                durationSec: Number(s.duration_sec) || 5,
                timecode: `00:${String(idx * 5).padStart(2, "0")} - 00:${String((idx + 1) * 5).padStart(2, "0")}`,
                voiceoverThai: enforceSinglePoliteParticle(
                  s.voiceover_text || s.what_to_shoot || "",
                  politeParticle
                ),
                onScreenText: s.on_screen_text || "",
                visualPromptEn:
                  s.flow_prompt ||
                  `[TOPIC LOCK: ${cleanBrief}] Cinematic ${aspectRatio} video shot ${idx + 1} of ${cleanBrief}, ultra-realistic 8k lighting, zero in-image text, zero unrelated objects`,
                motionPromptEn: s.camera_angle || "Smooth cinematic gimbal push-in, 4K 60fps",
                cameraAngle: s.camera_angle || "Medium Close-Up"
              };
            })
          : Array.from({ length: sceneCount }).map((_, idx) => ({
              sceneNumber: idx + 1,
              title: idx === 0 ? "ช็อตที่ 1: Hook หยุดนิ้ว 3 วิแรก" : idx === sceneCount - 1 ? `ช็อตที่ ${idx + 1}: บทสรุป & Call to Action` : `ช็อตที่ ${idx + 1}: ดำเนินเรื่อง / โชว์จุดเด่น`,
              durationSec: 5,
              timecode: `00:${String(idx * 5).padStart(2, "0")} - 00:${String((idx + 1) * 5).padStart(2, "0")}`,
              voiceoverThai: enforceSinglePoliteParticle(
                idx === 0
                  ? `ใครที่กำลังสนใจ ${cleanBrief} หยุดดูคลิปนี้ให้จบก่อนเลยนะ${politeParticle}!`
                  : idx === sceneCount - 1
                  ? `ห้ามพลาดสำหรับ ${cleanBrief} ${productPrice ? `โปรพิเศษ ${productPrice}` : ""} กดติดตามหรือสั่งซื้อได้เลยนะ${politeParticle}!`
                  : `จุดเด่นสำคัญช็อตที่ ${idx + 1} ของ ${cleanBrief} ที่หลายคนยังไม่เคยรู้มาก่อน${politeParticle}`,
                politeParticle
              ),
              onScreenText: idx === sceneCount - 1 && productPrice ? `🔥 ${productPrice}` : cleanBrief.slice(0, 28),
              visualPromptEn: `[TOPIC LOCK: ${cleanBrief}] Ultra-realistic 8K ${aspectRatio} cinematic shot ${idx + 1} of ${sceneCount} featuring ${cleanBrief}, studio lighting, zero in-image text, zero unrelated objects`,
              motionPromptEn: "Smooth 60fps commercial camera motion",
              cameraAngle: "Medium Shot"
            }));

      const fullScript = mappedScenes.map((s) => s.voiceoverThai).join(" ");
      const payload: HubHandoffPayload = {
        id: `pk-${Date.now()}`,
        title: bp?.title || cleanBrief.slice(0, 65),
        topic: cleanBrief,
        aspectRatio,
        hook3Sec: mappedScenes[0]?.voiceoverThai || cleanBrief,
        concept: bp?.concept || `สร้างโดย PK Brain โหมด ${activeModeConfig.label}`,
        fullScriptThai: fullScript,
        scenes: mappedScenes,
        productInfo: {
          productName: cleanBrief.slice(0, 50),
          price: productPrice || "โปรโมชันพิเศษวันนี้",
          sellingPoints: [cleanBrief],
          promoBadge: productPrice || `กดสั่งที่ตะกร้าซ้ายล่างได้เลย${politeParticle}!`
        },
        caption: `🔥 ${cleanBrief}\n\n${fullScript}`,
        hashtags: ["#PKStudio", "#สร้างคลิปAI", "#คลิปไวรัล"],
        sourceDept: "brain",
        updatedAt: new Date().toISOString()
      };

      setCurrentPayload(payload);
      setActiveHandoff(payload);
      saveToVault({
        id: payload.id,
        title: payload.title,
        department: activeModeConfig.targetStudioKey,
        departmentLabel: activeModeConfig.targetLabel,
        aspectRatio,
        payload
      });
      showToast(`คิดสคริปต์และแยก ${mappedScenes.length} ช็อตเรียบร้อย!`, "success");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDirectSendToApp = async (targetStudioKey: string, targetHref: string, targetLabel: string) => {
    if (!currentPayload) return;
    setActiveHandoff(currentPayload);

    try {
      if (targetStudioKey === "affiliate") {
        const prev = (await loadStudioState<any>("affiliate")) || {};
        await saveStudioState("affiliate", {
          ...prev,
          productName: currentPayload.productInfo?.productName || currentPayload.title,
          priceBadge: currentPayload.productInfo?.price || productPrice || "ลดพิเศษ 50% · ส่งฟรีวันนี้",
          sellingPoints: currentPayload.topic,
          aspectRatio: currentPayload.aspectRatio,
          sceneCount: currentPayload.scenes.length,
          politeParticle,
          payload: currentPayload
        });
      } else if (targetStudioKey === "short-film") {
        const prev = (await loadStudioState<any>("short-film")) || {};
        await saveStudioState("short-film", {
          ...prev,
          title: currentPayload.title,
          logline: currentPayload.topic,
          aspectRatio: currentPayload.aspectRatio,
          episodes: [
            {
              epNumber: 1,
              epTitle: `EP.1: ${currentPayload.title}`,
              targetDurationSec: currentPayload.scenes.length * 8,
              scenes: currentPayload.scenes.map((s, idx) => ({
                id: `ep1-sc${idx + 1}`,
                sceneNumber: idx + 1,
                actLabel: idx === 0 ? "Act 1: เปิดเรื่อง" : idx === currentPayload.scenes.length - 1 ? "Act 3: บทสรุป" : "Act 2: ดำเนินเรื่อง",
                durationSec: 8,
                locationName: "ฉากหลักตามเนื้อเรื่อง",
                actorName: "ตัวละครหลัก",
                voiceId: politeParticle === "ครับ" ? "pNInz6obpgDQGcFmaJgB" : "21m00Tcm4TlvDq8ikWAM",
                dialogueThai: s.voiceoverThai,
                actionThai: s.title,
                cameraAngle: s.cameraAngle || "Cinematic Medium Shot",
                visualPromptEn: s.visualPromptEn,
                videoPromptEn: `${s.visualPromptEn} | Camera Motion: ${s.motionPromptEn}`
              }))
            }
          ]
        });
      } else if (targetStudioKey === "mv-studio") {
        const prev = (await loadStudioState<any>("mv-studio")) || {};
        await saveStudioState("mv-studio", {
          ...prev,
          songTitle: currentPayload.title,
          lyricsRaw: currentPayload.scenes.map((s) => s.voiceoverThai).join("\n"),
          conceptPrompt: currentPayload.topic,
          aspectRatio: currentPayload.aspectRatio,
          scenes: currentPayload.scenes.map((s, idx) => ({
            sceneNumber: idx + 1,
            timecode: s.timecode || `00:${String(idx * 5).padStart(2, "0")} - 00:${String((idx + 1) * 5).padStart(2, "0")}`,
            durationClipSec: 5,
            sceneType: idx % 2 === 0 ? "SINGING_LIPSYNC" : "STORY_ACTING",
            lyricLineThai: s.voiceoverThai,
            storyActionThai: s.title,
            cameraMove: s.motionPromptEn || "Smooth Gimbal Push-In",
            imagePromptEn: s.visualPromptEn,
            videoPromptEn: s.visualPromptEn,
            status: "DONE"
          }))
        });
      } else if (targetStudioKey === "subtitles") {
        const prev = (await loadStudioState<any>("subtitles")) || {};
        let cursor = 0;
        const segments = currentPayload.scenes.map((s, idx) => {
          const dur = s.durationSec || 3.5;
          const seg = {
            id: `sub-os-${idx + 1}`,
            index: idx + 1,
            start: Number(cursor.toFixed(2)),
            end: Number((cursor + dur).toFixed(2)),
            text: s.voiceoverThai,
            words: s.voiceoverThai.split(/\s+/).filter(Boolean).map((w, wIdx, arr) => ({
              word: w,
              start: Number((cursor + (wIdx * dur) / Math.max(1, arr.length)).toFixed(2)),
              end: Number((cursor + ((wIdx + 1) * dur) / Math.max(1, arr.length)).toFixed(2))
            }))
          };
          cursor += dur;
          return seg;
        });
        await saveStudioState("subtitles", { ...prev, segments });
      }
    } catch {}

    showToast(`ส่งสคริปต์และฝังข้อมูลเข้า "${targetLabel}" เรียบร้อย!`, "success");
    router.push(targetHref);
  };

  const handleUpdateSceneField = (sceneNumber: number, field: keyof HubSceneItem, value: string) => {
    if (!currentPayload) return;
    const cleanVal = field === "voiceoverThai" ? enforceSinglePoliteParticle(value, politeParticle) : value;
    const nextScenes = currentPayload.scenes.map((sc) =>
      sc.sceneNumber === sceneNumber ? { ...sc, [field]: cleanVal } : sc
    );
    const updated: HubHandoffPayload = {
      ...currentPayload,
      scenes: nextScenes,
      fullScriptThai: nextScenes.map((s) => s.voiceoverThai).join(" "),
      updatedAt: new Date().toISOString()
    };
    setCurrentPayload(updated);
    setActiveHandoff(updated);
  };

  const handleGenerateSceneVoice = async (scene: HubSceneItem) => {
    if (!scene.voiceoverThai.trim()) return;
    setTtsBusyScene(scene.sceneNumber);
    try {
      const res = await fetch("/api/ai/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: scene.voiceoverThai,
          voiceId: politeParticle === "ครับ" ? "pNInz6obpgDQGcFmaJgB" : "21m00Tcm4TlvDq8ikWAM",
          mode: "generate_single"
        })
      });
      const data = await res.json();
      if (res.ok && data.audioBase64) {
        handleUpdateSceneField(scene.sceneNumber, "audioUrl", `data:audio/mpeg;base64,${data.audioBase64}`);
        showToast(`สร้างเสียงพากย์ฉากที่ ${scene.sceneNumber} สำเร็จ!`, "success");
      }
    } finally {
      setTtsBusyScene(null);
    }
  };

  const handleGenerateSceneImage = async (scene: HubSceneItem) => {
    setImgBusyScene(scene.sceneNumber);
    try {
      const res = await fetch("/api/ai/image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: scene.visualPromptEn,
          aspectRatio: currentPayload?.aspectRatio || aspectRatio
        })
      });
      const data = await res.json();
      if (res.ok && data.imageUrl) {
        handleUpdateSceneField(scene.sceneNumber, "imageUrl", data.imageUrl);
        showToast(`เจนภาพฉากที่ ${scene.sceneNumber} สำเร็จ!`, "success");
      }
    } finally {
      setImgBusyScene(null);
    }
  };

  const handleExportMasterScriptFile = (ext: "txt" | "json") => {
    if (!currentPayload) return;
    const safeName = (currentPayload.title || "PK_Studio_Brain_Script").replace(/[^a-zA-Z0-9ก-๙_-]/g, "_");
    const content = ext === "json" ? JSON.stringify({ ...currentPayload, singleMasterPrompt }, null, 2) : singleMasterPrompt;
    const blob = new Blob([content], {
      type: ext === "json" ? "application/json;charset=utf-8" : "text/plain;charset=utf-8"
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${safeName}_${currentPayload.scenes.length}shots.${ext}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast(`บันทึกไฟล์สคริปต์ .${ext.toUpperCase()} ลงเครื่องเรียบร้อย!`, "success");
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Universal Clip History, In-Web Monitor & Social Auto-Post Bar */}
      <StudioClipMonitorAndSocialBar
        studioId="brain"
        studioName="PK Brain (สมองกลคิดคอนเทนต์)"
        currentTitle={currentPayload?.title}
        currentTopic={currentPayload?.topic}
        currentAspectRatio={currentPayload?.aspectRatio || aspectRatio}
        currentScenes={currentPayload?.scenes || []}
        onSelectSavedProject={(proj) => {
          setCurrentPayload(proj.payload);
          setBriefInput(proj.payload.topic);
          showToast(`เปิดสคริปต์ "${proj.title}" เรียบร้อย!`, "success");
        }}
      />

      {/* Main PK Brain Script Generator */}
      <section className="pk-glass-card rounded-2xl bg-white dark:bg-[#121215] border border-zinc-950/[0.065] dark:border-white/[0.08] p-6 sm:p-7 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4 border-b border-zinc-950/[0.06] dark:border-white/[0.07] pb-5">
          <div className="space-y-1.5 max-w-2xl">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-zinc-950/[0.05] dark:bg-white/[0.08] text-zinc-700 dark:text-zinc-300 text-[11px] font-mono font-semibold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              <span>PK Brain · Central AI Scriptwriter</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-zinc-950 dark:text-white tracking-tight">
              คิดไอเดีย เขียนบทพากย์ไทย แยกช็อตสตอรี่บอร์ด และส่งต่อเข้าสตูดิโอ
            </h1>
            <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 leading-relaxed">
              สมองกลคิดคอนเทนต์ส่วนกลาง คิดเสร็จแล้วเลือกส่งต่อเข้าสตูดิโอเฉพาะทาง เรนเดอร์ตัดคลิปในหน้าเว็บ หรือคัดลอก Prompt ไป Google Flow ได้ทันที
            </p>
          </div>

          {currentPayload && (
            <button
              type="button"
              onClick={async () => {
                setBriefInput("");
                setCurrentPayload(null);
                await saveStudioState("os-brain", null);
                showToast("ล้างกระดาน PK Brain เพื่อเริ่มคิดงานใหม่แล้ว", "info");
              }}
              className="h-9 px-3.5 rounded-lg bg-white hover:bg-zinc-50 dark:bg-white/[0.05] dark:hover:bg-white/[0.09] text-zinc-700 dark:text-zinc-200 border border-zinc-200/90 dark:border-white/[0.08] text-xs font-medium inline-flex items-center gap-1.5 self-start cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5 text-zinc-400" />
              <span>เริ่มคิดงานใหม่</span>
            </button>
          )}
        </div>

        {/* Step 1: Select Content Mode */}
        <div className="space-y-2.5">
          <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300">
            1. เลือกประเภทคอนเทนต์ที่ต้องการให้คิดสคริปต์
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
            {OS_MODES.map((mode) => {
              const active = selectedMode === mode.id;
              return (
                <button
                  key={mode.id}
                  type="button"
                  onClick={() => handleSelectMode(mode.id)}
                  className={`p-3 rounded-xl border text-left transition-all active:scale-[0.98] cursor-pointer ${
                    active
                      ? "bg-zinc-900 text-white border-zinc-900 shadow-xs dark:bg-white/[0.10] dark:text-white dark:border-white/20"
                      : "bg-zinc-50/75 hover:bg-white text-zinc-800 border-zinc-950/[0.065] dark:bg-white/[0.03] dark:hover:bg-white/[0.06] dark:text-zinc-200 dark:border-white/[0.07]"
                  }`}
                >
                  <div className="text-xs font-semibold leading-snug">{mode.label}</div>
                  <div className={`text-[10px] mt-1 font-mono ${active ? "text-amber-400" : "text-zinc-400 dark:text-zinc-500"}`}>
                    {mode.badge}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Step 2: Brief Input & Controls */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-8 space-y-2.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                2. พิมพ์โจทย์ สินค้า พล็อตเรื่อง หรือไอเดียของคุณ
              </label>
              <span className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                ปลายทาง: {activeModeConfig.targetLabel}
              </span>
            </div>

            <textarea
              rows={3}
              value={briefInput}
              onChange={(e) => setBriefInput(e.target.value)}
              placeholder={activeModeConfig.placeholder}
              className="w-full rounded-xl px-4 py-3 text-sm"
            />

            <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
              <span className="text-[11px] font-medium text-zinc-400">ตัวอย่างโจทย์:</span>
              {activeModeConfig.examples.map((ex, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setBriefInput(ex)}
                  className="text-[11px] px-2.5 py-1 rounded-md bg-zinc-50 hover:bg-zinc-100 dark:bg-white/[0.04] dark:hover:bg-white/[0.08] text-zinc-600 dark:text-zinc-300 border border-zinc-200/80 dark:border-white/[0.07] cursor-pointer text-left transition-colors"
                >
                  &ldquo;{ex.slice(0, 48)}...&rdquo;
                </button>
              ))}
            </div>
          </div>

          <div className="lg:col-span-4 flex flex-col justify-between gap-3 bg-zinc-50/75 dark:bg-white/[0.03] p-4 rounded-xl border border-zinc-950/[0.065] dark:border-white/[0.08]">
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5">
                  คำลงท้ายบทพากย์
                </label>
                <div className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-zinc-950/[0.045] dark:bg-white/[0.05] border border-zinc-950/[0.06] dark:border-white/[0.08]">
                  <button
                    type="button"
                    onClick={() => handleSwitchPoliteParticle("ครับ")}
                    className={`py-1.5 rounded-md text-xs font-medium cursor-pointer transition-all ${
                      politeParticle === "ครับ"
                        ? "bg-white dark:bg-zinc-800 text-zinc-950 dark:text-white font-semibold shadow-2xs"
                        : "text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white"
                    }`}
                  >
                    ครับ (ชาย)
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSwitchPoliteParticle("ค่ะ")}
                    className={`py-1.5 rounded-md text-xs font-medium cursor-pointer transition-all ${
                      politeParticle === "ค่ะ"
                        ? "bg-white dark:bg-zinc-800 text-zinc-950 dark:text-white font-semibold shadow-2xs"
                        : "text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white"
                    }`}
                  >
                    ค่ะ (หญิง)
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5">
                    สัดส่วนภาพ
                  </label>
                  <select
                    value={aspectRatio}
                    onChange={(e) => setAspectRatio(e.target.value as "9:16" | "16:9")}
                    className="w-full h-9 px-2.5 rounded-lg text-xs font-semibold"
                  >
                    <option value="9:16">9:16 แนวตั้ง</option>
                    <option value="16:9">16:9 แนวนอน</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5">
                    จำนวนช็อต
                  </label>
                  <select
                    value={sceneCount}
                    onChange={(e) => setSceneCount(Number(e.target.value))}
                    className="w-full h-9 px-2.5 rounded-lg text-xs font-semibold"
                  >
                    <option value={4}>4 ช็อต</option>
                    <option value={5}>5 ช็อต</option>
                    <option value={6}>6 ช็อต</option>
                    <option value={8}>8 ช็อต</option>
                    <option value={10}>10 ช็อต</option>
                    <option value={12}>12 ช็อต</option>
                    <option value={20}>20 ช็อต</option>
                    <option value={30}>30 ช็อต</option>
                  </select>
                </div>
              </div>
            </div>

            <button
              type="button"
              disabled={isGenerating}
              onClick={handleGenerateFromOS}
              className="w-full h-11 px-4 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white dark:bg-white dark:hover:bg-zinc-200 dark:text-zinc-950 font-semibold text-xs sm:text-sm inline-flex items-center justify-center gap-2 cursor-pointer shadow-[0_1px_2px_rgba(0,0,0,0.16),inset_0_1px_0_rgba(255,255,255,0.15)] active:scale-[0.98] transition-all"
            >
              {isGenerating ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>กำลังคิดสคริปต์ {sceneCount} ช็อต...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-amber-400 dark:text-amber-600" />
                  <span>คิดคอนเทนต์ + แยก {sceneCount} ช็อตทันที</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Step 3: Output Handoff & Single Master Prompt */}
        {currentPayload && (
          <div className="space-y-4 pt-4 border-t border-zinc-950/[0.06] dark:border-white/[0.07]">
            <div className="p-4 rounded-xl bg-zinc-50/80 dark:bg-white/[0.03] border border-zinc-950/[0.07] dark:border-white/[0.08] space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                <div>
                  <span className="text-[10.5px] font-mono font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                    Ready to Handoff · พร้อมส่งต่อเข้าสตูดิโอ
                  </span>
                  <h3 className="text-sm font-bold text-zinc-950 dark:text-white">
                    &ldquo;{currentPayload.title}&rdquo; ({currentPayload.scenes.length} ช็อต)
                  </h3>
                  <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5">
                    ห้องหัวข้อที่ตรงกับบทนี้:{" "}
                    <a
                      href={activeModeConfig.targetHref}
                      onClick={(e) => {
                        e.preventDefault();
                        handleDirectSendToApp(
                          activeModeConfig.targetStudioKey,
                          activeModeConfig.targetHref,
                          activeModeConfig.targetLabel
                        );
                      }}
                      className="font-semibold text-indigo-600 dark:text-indigo-400 underline underline-offset-2 hover:text-indigo-500"
                    >
                      {activeModeConfig.targetLabel} ({activeModeConfig.targetHref})
                    </a>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    handleDirectSendToApp(
                      activeModeConfig.targetStudioKey,
                      activeModeConfig.targetHref,
                      activeModeConfig.targetLabel
                    )
                  }
                  className="h-9 px-4 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white dark:bg-white dark:text-zinc-950 text-xs font-semibold inline-flex items-center gap-2 self-start cursor-pointer"
                >
                  <span>ส่งเข้า {activeModeConfig.targetLabel}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {TARGET_STUDIOS.map((app) => {
                  const Icon = app.icon;
                  return (
                    <button
                      key={app.id}
                      type="button"
                      onClick={() => handleDirectSendToApp(app.studioKey, app.href, app.title)}
                      className="h-8 px-3 rounded-lg bg-white hover:bg-zinc-900 hover:text-white dark:bg-white/[0.05] dark:hover:bg-white dark:hover:text-zinc-950 text-zinc-700 dark:text-zinc-200 border border-zinc-200/90 dark:border-white/[0.08] text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer transition-all"
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span>ส่งไป {app.title}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 1-Click Single Master Prompt */}
            <div className="p-4 rounded-xl bg-zinc-50/80 dark:bg-white/[0.03] border border-zinc-950/[0.07] dark:border-white/[0.08] space-y-2.5">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                <div>
                  <span className="text-[10.5px] font-mono font-semibold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                    Single Master Prompt
                  </span>
                  <h4 className="text-xs sm:text-sm font-bold text-zinc-950 dark:text-white mt-0.5">
                    พรอมต์รวมชุดเดียวครบทั้ง {currentPayload.scenes.length} ช็อต
                  </h4>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard.writeText(singleMasterPrompt);
                      setCopiedId("os-master-prompt");
                      showToast(`คัดลอก Single Master Prompt (${currentPayload.scenes.length} ช็อต) แล้ว`, "success");
                      setTimeout(() => setCopiedId(null), 2000);
                    }}
                    className="h-8 px-3.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white dark:bg-white dark:text-zinc-950 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    {copiedId === "os-master-prompt" ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>คัดลอก Master Prompt</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleExportMasterScriptFile("txt")}
                    className="h-8 px-3 rounded-lg bg-white hover:bg-zinc-100 dark:bg-white/[0.06] border border-zinc-200 dark:border-white/[0.1] text-zinc-800 dark:text-zinc-200 text-xs font-medium inline-flex items-center gap-1 cursor-pointer"
                  >
                    <FileDown className="w-3.5 h-3.5" />
                    <span>.TXT</span>
                  </button>
                </div>
              </div>
              <textarea
                readOnly
                rows={4}
                value={singleMasterPrompt}
                className="w-full p-3 rounded-lg text-xs font-mono"
              />
            </div>

            {/* Individual Shots Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {currentPayload.scenes.map((scene) => (
                <div
                  key={scene.sceneNumber}
                  className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50/60 dark:bg-zinc-800/40 p-3.5 space-y-2.5 flex flex-col justify-between"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="px-2 py-0.5 rounded-md bg-slate-900 dark:bg-emerald-600 text-white font-mono text-[11px] font-bold">
                        ช็อต {String(scene.sceneNumber).padStart(2, "0")}
                      </span>
                      <span className="text-[10px] font-mono text-slate-500">{scene.durationSec}s</span>
                    </div>
                    <input
                      type="text"
                      value={scene.title}
                      onChange={(e) => handleUpdateSceneField(scene.sceneNumber, "title", e.target.value)}
                      className="w-full px-2 py-1 rounded bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700 text-xs font-extrabold"
                    />
                    {scene.imageUrl && (
                      <div className="rounded-lg overflow-hidden border border-slate-200 bg-black aspect-video">
                        <img src={scene.imageUrl} alt={scene.title} className="w-full h-full object-cover" />
                      </div>
                    )}
                    <textarea
                      rows={2}
                      value={scene.voiceoverThai}
                      onChange={(e) => handleUpdateSceneField(scene.sceneNumber, "voiceoverThai", e.target.value)}
                      className="w-full rounded-lg bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700 p-2 text-xs"
                    />
                    {scene.audioUrl && <audio controls src={scene.audioUrl} className="w-full h-8" />}
                    <textarea
                      rows={2}
                      value={scene.visualPromptEn}
                      onChange={(e) => handleUpdateSceneField(scene.sceneNumber, "visualPromptEn", e.target.value)}
                      className="w-full rounded-lg bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700 p-2 text-[11px] font-mono"
                    />
                  </div>

                  <div className="flex items-center justify-between gap-1.5 pt-2 border-t border-slate-200/70 dark:border-zinc-800">
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={imgBusyScene === scene.sceneNumber}
                        onClick={() => handleGenerateSceneImage(scene)}
                        className="min-h-[32px] px-2.5 py-1 rounded-lg bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700 text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                      >
                        <ImageIcon className="w-3.5 h-3.5 text-emerald-600" />
                        <span>{imgBusyScene === scene.sceneNumber ? "รอ..." : "เจนภาพ"}</span>
                      </button>
                      <button
                        type="button"
                        disabled={ttsBusyScene === scene.sceneNumber}
                        onClick={() => handleGenerateSceneVoice(scene)}
                        className="min-h-[32px] px-2.5 py-1 rounded-lg bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700 text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Volume2 className="w-3.5 h-3.5 text-blue-600" />
                        <span>{ttsBusyScene === scene.sceneNumber ? "รอ..." : "พากย์"}</span>
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard.writeText(scene.visualPromptEn);
                        showToast(`ก๊อป Prompt ช็อต ${scene.sceneNumber} แล้ว!`, "success");
                      }}
                      className="min-h-[32px] px-2.5 py-1 rounded-lg bg-slate-900 text-white text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Copy className="w-3 h-3" />
                      <span>ก๊อปช็อตนี้</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
