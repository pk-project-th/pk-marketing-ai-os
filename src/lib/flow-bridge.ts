"use client";

/**
 * Universal Bidirectional Bridge between NOVA STUDIO OS v5.5 and Google Flow Tools
 *
 * Verified Google Flow Shared Tool URLs:
 * 1. BeatVerse Studio (MV Creator Pro: Smart Production) — Chat ea01f6c5
 *    https://flow.google.com/shared/tool/d6ef1022-b025-462c-98ef-9ee102fa4fb7
 * 2. CineSeries Studio (PKFLOW PRO FILM Studio: Multi-EP Drama & Sponsor) — Chat 9b806395
 *    https://flow.google.com/shared/tool/3cbb96ad-8d63-405b-96c4-3d40040f8a8a
 * 3. AdMaster & ShopClip Studio (Commercial Studio Pro: Triple-Anchor 8K) — Chat c3b20788 & 88c0f026
 *    https://flow.google.com/shared/tool/e287b612-e1d2-4024-9221-468fcea13966
 */

/**
 * iPhone 17 / iOS Safari Safe Synchronous Clipboard Copy:
 * Works both over HTTPS and over local HTTP Wi-Fi LAN (`http://192.168.x.x:3000`) where
 * `navigator.clipboard` is disabled by iOS Safari, and runs synchronously so `window.open`
 * is never blocked by iOS Safari's popup blocker!
 */
export function copyToClipboardSafe(text: string): boolean {
  if (!text) return false;
  try {
    if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
  } catch {}

  try {
    if (typeof document !== "undefined") {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.top = "0";
      ta.style.left = "-9999px";
      ta.style.fontSize = "16px";
      document.body.appendChild(ta);
      ta.focus();
      ta.select();
      ta.setSelectionRange(0, text.length);
      const ok = document.execCommand("copy");
      document.body.removeChild(ta);
      return ok;
    }
  } catch {}
  return true;
}

export const VERIFIED_FLOW_TOOLS = {
  "mv-studio": {
    id: "d6ef1022-b025-462c-98ef-9ee102fa4fb7",
    url: "https://flow.google.com/shared/tool/d6ef1022-b025-462c-98ef-9ee102fa4fb7",
    name: "BeatVerse Flow Tool (MV Creator Pro)",
    shortLabel: "🎵 เปิด BeatVerse Flow Tool",
    projectType: "MV_STUDIO" as const
  },
  "short-film": {
    id: "3cbb96ad-8d63-405b-96c4-3d40040f8a8a",
    url: "https://flow.google.com/shared/tool/3cbb96ad-8d63-405b-96c4-3d40040f8a8a",
    name: "CineSeries Flow Tool (Multi-EP Film)",
    shortLabel: "🎬 เปิด CineSeries Flow Tool",
    projectType: "SHORT_FILM" as const
  },
  commercial: {
    id: "e287b612-e1d2-4024-9221-468fcea13966",
    url: "https://flow.google.com/shared/tool/e287b612-e1d2-4024-9221-468fcea13966",
    name: "AdMaster Flow Tool (Commercial Pro)",
    shortLabel: "📺 เปิด AdMaster Flow Tool",
    projectType: "COMMERCIAL_SOCIAL" as const
  },
  affiliate: {
    id: "e287b612-e1d2-4024-9221-468fcea13966",
    url: "https://flow.google.com/shared/tool/e287b612-e1d2-4024-9221-468fcea13966",
    name: "ShopClip & AdMaster Flow Tool",
    shortLabel: "🛒 เปิด ShopClip Flow Tool",
    projectType: "COMMERCIAL_SOCIAL" as const
  }
} as const;

export interface UniversalBridgeSceneInput {
  sceneNumber: number;
  title?: string;
  voiceoverThai?: string;
  onScreenText?: string;
  popupBadge?: string;
  visualPromptEn?: string;
  motionPromptEn?: string;
  cameraAngle?: string;
  actBadge?: string;
  durationSec?: number;
  isVocal?: boolean;
}

/**
 * Strips any accidental Thai characters from English visual prompts so Imagen 3 / Veo
 * never renders garbled Thai letters inside the video frame (pro creator rule: text overlays
 * are rendered cleanly via Canvas/AutoCut instead of AI pixel hallucination).
 */
export function sanitizeEnglishVisualPrompt(rawPrompt: string, fallbackTopic: string, shotNum: number): string {
  const withoutThai = (rawPrompt || "")
    .replace(/[\u0E00-\u0E7F]+/g, "")
    .replace(/\s{2,}/g, " ")
    .trim();

  if (withoutThai.length >= 12) {
    return `${withoutThai.replace(/\.$/, "")}, clean footage, strictly no garbled text, no watermark`;
  }
  return `Cinematic 8K photorealistic shot ${shotNum} featuring ${fallbackTopic || "featured subject"}, studio lighting, crisp focus, strictly no text on screen, no watermark`;
}

/**
 * Builds the 100% Unified Flow JSON Schema accepted simultaneously by:
 * - Tool 1 (`d6ef1022` MV Creator Pro -> `handlePasteFromOS` & `applyImportedProjectData`)
 * - Tool 2 (`3cbb96ad` PKFLOW PRO FILM -> `import-os` & JSON loader)
 * - Tool 3 (`e287b612` PK Commercial Studio Pro -> `source: "PK-Marketing-AI-OS"` & `[SHOT X]`)
 */
export function buildUniversalFlowToolJson(params: {
  studioId: string;
  title: string;
  topic?: string;
  aspectRatio?: "9:16" | "16:9" | "4:5";
  episodesCount?: number;
  style?: string;
  scenes: UniversalBridgeSceneInput[];
}): string {
  const cleanTitle = (params.title || params.topic || "Nova Studio Project").trim();
  const normalizedRatio: "9:16" | "16:9" = params.aspectRatio === "16:9" ? "16:9" : "9:16";
  const epCount = Math.max(1, Number(params.episodesCount) || 1);
  const isFilm = params.studioId === "short-film";
  const isMV = params.studioId === "mv-studio";

  const masterDirective = buildUniversalMasterDirectiveText({
    title: cleanTitle,
    aspectRatio: normalizedRatio,
    scenes: params.scenes
  });

  const mappedScenes = params.scenes.map((sc, idx) => {
    const num = sc.sceneNumber || idx + 1;
    const dur = Math.max(2, Math.min(10, Number(sc.durationSec) || (isFilm ? 8 : 5)));
    const thaiLine = (sc.voiceoverThai || sc.onScreenText || sc.title || `ฉากที่ ${num}`).trim();
    const cleanVisualEn = sanitizeEnglishVisualPrompt(
      sc.visualPromptEn || "",
      params.topic || cleanTitle,
      num
    );
    const motionEn = (sc.motionPromptEn || sc.cameraAngle || "Smooth 60fps gimbal push-in").trim();
    const startSec = idx * dur;
    const endSec = (idx + 1) * dur;
    const fmt = (s: number) =>
      `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

    return {
      id: `scene_${num}_${Date.now()}_${idx}`,
      sceneNumber: num,
      scene_number: num,
      episode: 1,
      title: sc.title || `ช็อตที่ ${num}`,
      shotType: sc.title || `Shot ${String(num).padStart(2, "0")}`,
      // Thai script / lyrics / voiceover aliases
      lyrics: thaiLine,
      voiceover_text: thaiLine,
      thaiVoiceover: thaiLine,
      // Popup & overlay badges for Commercial / Affiliate / CapCut
      popupBadge: sc.popupBadge || `ช็อต ${String(num).padStart(2, "0")}`,
      onScreenText: sc.onScreenText || thaiLine.slice(0, 38),
      onScreenTextTh: sc.onScreenText || thaiLine.slice(0, 38),
      subtitleLine: thaiLine,
      // English Visual & Motion Prompt aliases (100% clean English)
      prompt: `${cleanVisualEn} [Camera Motion: ${motionEn}]`,
      flow_prompt: `${cleanVisualEn} [Camera Motion: ${motionEn}]`,
      visualPromptEn: cleanVisualEn,
      motionPrompt: motionEn,
      motionPromptEn: motionEn,
      cameraMovement: motionEn,
      camera_angle: sc.cameraAngle || motionEn,
      // Timing & Badges
      duration: dur,
      duration_sec: dur,
      durationSec: dur,
      timecode: `${fmt(startSec)} - ${fmt(endSec)}`,
      pacingLabel: `⏱️ ${dur}s`,
      actBadge: sc.actBadge || `🎬 ฉากที่ ${num}`,
      cameraBadge: `🎥 ${sc.cameraAngle || "Cinematic Gimbal"}`,
      thaiStory: `${sc.title || `ฉากที่ ${num}`}: ${thaiLine}`,
      isVocal: sc.isVocal ?? isMV,
      status: "idle",
      retryAttempt: 0,
      variationIndex: 0
    };
  });

  const payload = {
    version: "5.5-NOVA-UNIVERSAL",
    exportedAt: new Date().toISOString(),
    // Keep exact legacy key `PK-Marketing-AI-OS` alongside `NOVA-STUDIO-OS` so live Flow Tools accept it immediately!
    source: "PK-Marketing-AI-OS",
    novaSource: "NOVA-STUDIO-OS",
    projectType: isFilm ? "SHORT_FILM" : isMV ? "MV_STUDIO" : "COMMERCIAL_SOCIAL",
    isCustomOSProject: true,
    preserveExactScenes: true,
    aspectRatio: normalizedRatio,
    episodesCount: epCount,
    project: {
      id: `proj_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      name: cleanTitle,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      sceneCount: mappedScenes.length,
      episodesCount: epCount,
      doneCount: 0
    },
    lyrics: mappedScenes.map((s) => `[Scene ${s.sceneNumber}] ${s.lyrics}`).join("\n"),
    masterDirective,
    style: params.style || "Cinematic 8K Photorealistic",
    targetDuration: isFilm ? "🎬 Cinematic Film Pacing" : "⚡ Dynamic Pacing",
    subtitleMode: "none",
    performanceMode: isMV ? "lipsync" : "acting",
    cameraMode: isFilm ? "smooth_pov" : "dynamic_mv",
    firstFrameChain: true,
    scenes: mappedScenes
  };

  return JSON.stringify(payload, null, 2);
}

/**
 * Builds the structured `[SHOT 1]` Master Directive Text accepted by Commercial / CineBoard text boxes.
 */
export function buildUniversalMasterDirectiveText(params: {
  title: string;
  aspectRatio?: string;
  scenes: UniversalBridgeSceneInput[];
}): string {
  const ratio = params.aspectRatio || "9:16";
  const header = [
    `=== NOVA STUDIO OS v5.5 · MASTER PRODUCTION DIRECTIVE ===`,
    `Campaign / Title: ${params.title}`,
    `Aspect Ratio: ${ratio} | Total Shots: ${params.scenes.length}`,
    `--- SHOT-BY-SHOT BLUEPRINT & LOCKED THAI VOICEOVERS ---`
  ].join("\n");

  const body = params.scenes
    .map((s, idx) => {
      const num = s.sceneNumber || idx + 1;
      const dur = Number(s.durationSec) || 5;
      const startSec = idx * dur;
      const endSec = (idx + 1) * dur;
      const fmt = (sec: number) =>
        `${String(Math.floor(sec / 60)).padStart(2, "0")}:${String(sec % 60).padStart(2, "0")}`;
      const cleanEn = sanitizeEnglishVisualPrompt(s.visualPromptEn || "", params.title, num);
      const motionEn = (s.motionPromptEn || s.cameraAngle || "Smooth cinematic dolly push-in, 60fps").trim();
      const vo = (s.voiceoverThai || "").replace(/"/g, "'").trim();
      const badge = (s.onScreenText || vo.slice(0, 32)).replace(/"/g, "'").trim();

      return [
        `[SHOT ${num}] ${s.title || `Scene ${num}`} | Timecode: ${fmt(startSec)} - ${fmt(endSec)}`,
        `- Duration: ${dur}s`,
        `- On-Screen Text (TH): "${badge}"`,
        `- Text Position: Lower Third`,
        `- Thai Voiceover Script: "${vo}"`,
        `- Visual Prompt (EN): "${cleanEn.replace(/"/g, "'")}"`,
        `- Camera & Physical Motion (Veo 2): ${motionEn}`
      ].join("\n");
    })
    .join("\n\n");

  return `${header}\n\n${body}`;
}

/**
 * Pro-Creator / Agency Master Upgrade Prompts tailored for each of the 3 verified Google Flow Tools
 */
export const PRO_FLOW_TOOL_UPGRADE_PROMPTS: Record<string, { title: string; url: string; prompt: string }> = {
  "mv-studio": {
    title: "BeatVerse Studio (MV Creator Pro — d6ef1022)",
    url: "https://flow.google.com/shared/tool/d6ef1022-b025-462c-98ef-9ee102fa4fb7",
    prompt: `อัปเกรดเครื่องมือนี้ให้เป็นระดับ Pro Production House ("BeatVerse Studio Pro v5.5 — Nova Studio OS Connected") แบบไร้ข้อผิดพลาด 100%:

1. เปลี่ยนชื่อหัวเว็บเป็น "BeatVerse Studio Pro v5.5" (ลบคำว่า PK ออกทั้งหมด) พร้อมแสดงตัวนับจำนวนโปรเจกต์ที่สร้างแล้ว ("🎬 สร้างแล้ว X เพลง") และดูสรุปเนื้อเพลงย้อนหลังได้ในคลังโปรเจกต์
2. อัปเกรดปุ่ม "📋 วางจาก OS" (handlePasteFromOS) ให้ฉลาดและไม่มีวัน Error:
   - รองรับทั้ง JSON จาก NOVA STUDIO OS (source: "PK-Marketing-AI-OS" หรือ novaSource: "NOVA-STUDIO-OS")
   - หากผู้ใช้เผลอก๊อปปี้แบบข้อความ [SHOT 1] หรือวางเนื้อเพลงธรรมดา ให้ระบบแปลงเป็นฉากให้อัตโนมัติทันทีโดยห้ามขึ้นกล่องแดง Error!
3. แก้บั๊กการรวมไฟล์วิดีโอ Master (services/videoAssembler.ts):
   - ตอนอ่านไฟล์จาก FFmpeg.wasm ต้องแปลงด้วย new Uint8Array(data) ก่อนใส่ใน new Blob([new Uint8Array(data)], { type: 'video/mp4' }) เสมอ ห้ามใช้ data.buffer ตรงๆ เพราะจะติดหน่วยความจำ WASM ทำให้ไฟล์เปิดไม่ได้บน iPhone/Windows
   - รองรับการเรนเดอร์สัดส่วนจริง: ถ้าเลือก 9:16 ให้เรนเดอร์แนวตั้งแท้ 720x1280 (ห้ามบีบลงกรอบแนวนอน 1280x720) และถ้าเลือก 16:9 ให้เรนเดอร์ 1280x720
4. เมื่อกด "+ สร้างโปรเจกต์ใหม่" ต้องได้กระดานว่างสะอาด 100% (ห้ามโหลดเพลงตัวอย่าง 29 ฉากมาทับงานใหม่)
5. คงระบบ Smart 4-Angle Character Reference, สลับโหมดร้อง Lip-Sync / แสดงเนื้อเรื่อง, ปุ่มสร้างต่อเฉพาะฉากที่เหลือ (ไม่ทับฉากที่เสร็จแล้ว), และปุ่มดาวน์โหลดแยกช็อตเรียงชื่อ 01_Shot.mp4 .. N_Shot.mp4 เพื่อส่งกลับไปใส่ซับเด้งและโพสต์โซเชียลอัตโนมัติใน NOVA STUDIO OS`
  },
  "short-film": {
    title: "CineSeries Studio (Multi-EP Film — 3cbb96ad)",
    url: "https://flow.google.com/shared/tool/3cbb96ad-8d63-405b-96c4-3d40040f8a8a",
    prompt: `อัปเกรดเครื่องมือนี้ให้เป็นระดับผู้กำกับซีรีส์มืออาชีพ ("CineSeries Studio Pro v5.5 — Nova Studio OS Connected") โทนสีทองพรีเมียม Golden-Amber (#FBBF24 บน #11141D):

1. เปลี่ยนชื่อหัวเว็บเป็น "CineSeries Studio Pro — Multi-EP AI Film & Sponsor Workstation" (ลบคำว่า PK ออกทั้งหมด) พร้อมป้ายนับจำนวนเรื่องที่สร้างแล้ว ("🎬 สร้างแล้ว X เรื่อง") และดูเรื่องย่อย้อนหลังได้
2. เชื่อมช่องรับข้อมูลจาก NOVA STUDIO OS ให้ตรงกัน 100%:
   - ปุ่ม "📋 วางจาก Nova OS" และ "📂 โหลด .JSON" รองรับทั้ง JSON มาตรฐาน (source: "PK-Marketing-AI-OS" / "NOVA-STUDIO-OS") และข้อความ [SHOT 1]..[SHOT N] โดยดึงบทพูดไทย (lyrics/thaiVoiceover), มุมกล้อง (cameraMovement), และ Visual Prompt ภาษาอังกฤษเข้าการ์ดรายช็อตทันที
   - ล็อกสัดส่วนเริ่มต้นเป็น 9:16 แนวตั้ง (สลับ 16:9 ได้) และรองรับ 1–10 ตอน (EP.1 - EP.10) ไม่จำกัดจำนวนฉาก
3. ระบบ Zero-Crash & Continuity Lock:
   - ล็อกใบหน้านักแสดง (Actor Reference), สถานที่ (Location Reference), และสินค้าสปอนเซอร์ (Sponsor Product Reference) ข้ามทุกฉากและข้าม EP
   - หุ้มคิวเจนภาพ/วิดีโอด้วย try/catch รายช็อต พร้อมปุ่ม "▶️ เจนต่อเฉพาะฉากที่ยังไม่เสร็จ" (ห้ามทับฉากที่ผ่านแล้ว)
4. แก้บั๊กการรวมไฟล์วิดีโอ Master:
   - ห้ามตั้งชื่อไฟล์ ZIP เป็น .mp4 เด็ดขาด! แยกเป็น 2 ปุ่มชัดเจน: (1) "🎬 รวมทุกฉากเป็นไฟล์ .MP4 เดียว (เปิดดูได้ทันที)" โดยใช้ new Uint8Array(data) และ (2) "📦 โหลดแยกทุกช็อต (.ZIP)" เรียงชื่อ EP01_Shot01.mp4 เพื่อส่งกลับไปพากย์เสียงและโพสต์โซเชียลใน NOVA STUDIO OS`
  },
  commercial: {
    title: "AdMaster & ShopClip Studio (Commercial Pro — e287b612)",
    url: "https://flow.google.com/shared/tool/e287b612-e1d2-4024-9221-468fcea13966",
    prompt: `อัปเกรดเครื่องมือนี้ให้เป็นระดับเอเจนซี่โฆษณาและไลฟ์โค้ชขายของมืออาชีพ ("AdMaster & ShopClip Studio Pro v5.5 — Luxury Emerald Edition") แบบไร้ข้อผิดพลาด 100%:

1. เปลี่ยนชื่อหัวเว็บเป็น "AdMaster & ShopClip Studio Pro" (ลบคำว่า PK ออกทั้งหมด) โทนสีเขียวมรกตสุดหรู (#0A120E / #10B981) พร้อมป้ายนับจำนวนแคมเปญที่สร้างแล้ว ("🎬 สร้างแล้ว X คลิป")
2. รับข้อมูลจาก NOVA STUDIO OS ได้ทั้ง 2 รูปแบบในช่องเดียวโดยไม่งง 100%:
   - รองรับทั้งการกดปุ่ม "📋 วางจาก Nova OS" (JSON ที่มี scenes[], popupBadge, onScreenText, subtitleLine, prompt, duration, cameraBadge)
   - และรองรับการวางข้อความ Master Directive [SHOT 1]..[SHOT 50] รองรับตั้งแต่ 4 ถึง 50 ช็อตต่อเนื่อง (ไม่จำกัดแค่ 4 ฉาก)
3. คง 3 ช่องแนบรูปอ้างอิง (Triple Reference Anchors): 🛍️ รูปสินค้าจริง, 👤 รูปพรีเซนเตอร์/นางแบบ, 🏞️ รูปสถานที่ พร้อมฝังรูปลง IndexedDB รีเฟรชไม่หาย และล้างกระดานสะอาดทันทีเมื่อกด "+ แคมเปญใหม่" (ห้ามมีรูปนาฬิกา/รถยนต์ค้างข้ามโปรเจกต์เด็ดขาด)
4. การ์ดแสดง "💬 ตัวหนังสือป๊อปอัพขายของบนจอ" (popupBadge & onScreenText) ประจำช็อต พร้อมสวิตช์เลือกเปิด/ปิด "ฝังป้ายข้อความภาษาไทยลงคลิปด้วย Canvas คมชัด" (ห้ามส่งภาษาไทยเข้า AI Veo Prompt เพื่อกันตัวหนังสือเพี้ยน)
5. แยกปุ่มดาวน์โหลดชัดเจน 2 ปุ่ม (แก้บั๊กไฟล์ Master เปิดไม่ได้ 100%):
   - ปุ่ม "🎬 รวมคลิปเป็นไฟล์ .MP4 เดียวพร้อมใช้งาน" (ใช้ FFmpeg.wasm new Uint8Array(data) หรือ Canvas MediaRecorder ตาม mimeType จริง)
   - ปุ่ม "📦 โหลดแยกทุกช็อต (.ZIP เรียงเลข 01_Shot.mp4)" สำหรับส่งกลับเข้าห้องตัดต่อและโพสต์โซเชียลอัตโนมัติใน NOVA STUDIO OS`
  }
};
