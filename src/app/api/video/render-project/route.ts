import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import os from "os";
import { exec } from "child_process";
import { promisify } from "util";

const execAsync = promisify(exec);

export const dynamic = "force-dynamic";

interface RenderSceneInput {
  sceneNumber: number;
  title?: string;
  voiceoverThai?: string;
  onScreenText?: string;
  visualPromptEn?: string;
  imageUrl?: string;
  videoUrl?: string;
  audioUrl?: string;
  durationSec?: number;
}

/**
 * In-Web Video Editor & Renderer API (/api/video/render-project)
 * Renders a complete MP4 video directly inside the web app without requiring Google Flow:
 * - Uses uploaded video clips, scene images, or auto-fetches AI scene images
 * - Applies smooth Ken Burns camera motion (zoom/pan) via FFmpeg
 * - Mixes scene voiceover audio (if present)
 * - Outputs a ready-to-play & ready-to-post MP4 in /output/
 */
export async function POST(req: NextRequest) {
  const tempDir = path.join(os.tmpdir(), `nova_render_${Date.now()}`);
  try {
    const body = await req.json();
    const {
      title = "Nova Studio Project",
      aspectRatio = "9:16",
      scenes = [] as RenderSceneInput[],
      uploadedVideoUrls = [] as string[]
    } = body;

    fs.mkdirSync(tempDir, { recursive: true });
    const publicOutputDir = path.join(process.cwd(), "public", "output");
    fs.mkdirSync(publicOutputDir, { recursive: true });

    const isVertical = aspectRatio !== "16:9";
    const width = isVertical ? 720 : 1280;
    const height = isVertical ? 1280 : 720;

    const segmentFiles: string[] = [];

    // Case A: User uploaded multiple footage files (.mp4/.mov) to merge & edit in-web
    if (Array.isArray(uploadedVideoUrls) && uploadedVideoUrls.length > 0) {
      for (let i = 0; i < uploadedVideoUrls.length; i++) {
        const u = uploadedVideoUrls[i];
        const rawPath = path.join(tempDir, `raw_${i}.mp4`);
        const normPath = path.join(tempDir, `seg_${i}.mp4`);

        if (u.startsWith("data:")) {
          const base64Data = u.split(",")[1] || "";
          fs.writeFileSync(rawPath, Buffer.from(base64Data, "base64"));
        } else if (u.startsWith("/api/storage/media") || u.startsWith("/output/")) {
          const localCandidate = u.startsWith("/output/")
            ? path.join(process.cwd(), "public", u)
            : "";
          if (localCandidate && fs.existsSync(localCandidate)) {
            fs.copyFileSync(localCandidate, rawPath);
          } else {
            continue;
          }
        } else if (u.startsWith("http://") || u.startsWith("https://")) {
          const res = await fetch(u);
          if (res.ok) {
            fs.writeFileSync(rawPath, Buffer.from(await res.arrayBuffer()));
          } else {
            continue;
          }
        } else {
          continue;
        }

        const cmd = `ffmpeg -y -i "${rawPath}" -vf "scale=${width}:${height}:force_original_aspect_ratio=decrease,pad=${width}:${height}:(ow-iw)/2:(oh-ih)/2,setsar=1,fps=24" -c:v libx264 -preset ultrafast -crf 22 -pix_fmt yuv420p -an "${normPath}"`;
        await execAsync(cmd);
        if (fs.existsSync(normPath)) segmentFiles.push(normPath);
      }
    }

    // Case B: Render directly from Storyboard Scenes (Images / AI Keyframes + Dynamic Zoom/Pan + Audio)
    if (segmentFiles.length === 0 && Array.isArray(scenes) && scenes.length > 0) {
      const maxScenes = Math.min(scenes.length, 15);
      for (let i = 0; i < maxScenes; i++) {
        const sc = scenes[i];
        const dur = Math.max(2, Math.min(10, Number(sc.durationSec) || 3));
        const segPath = path.join(tempDir, `scene_${i}.mp4`);
        const imgPath = path.join(tempDir, `img_${i}.jpg`);
        let hasImage = false;

        // 1. Check if scene has imageUrl
        if (sc.imageUrl && sc.imageUrl.startsWith("data:image")) {
          const b64 = sc.imageUrl.split(",")[1] || "";
          fs.writeFileSync(imgPath, Buffer.from(b64, "base64"));
          hasImage = true;
        } else if (sc.imageUrl && (sc.imageUrl.startsWith("http://") || sc.imageUrl.startsWith("https://"))) {
          try {
            const r = await fetch(sc.imageUrl);
            if (r.ok) {
              fs.writeFileSync(imgPath, Buffer.from(await r.arrayBuffer()));
              hasImage = true;
            }
          } catch {}
        }

        // 2. If no image yet, auto-fetch a clean AI keyframe from Pollinations Flux
        if (!hasImage) {
          try {
            const promptText = encodeURIComponent(
              (sc.visualPromptEn || sc.title || title).slice(0, 180) + ", cinematic 8k photorealistic, no text"
            );
            const pollUrl = `https://image.pollinations.ai/prompt/${promptText}?width=${width}&height=${height}&nologo=true&seed=${i + 101}`;
            const r = await fetch(pollUrl, { signal: AbortSignal.timeout(12000) });
            if (r.ok) {
              fs.writeFileSync(imgPath, Buffer.from(await r.arrayBuffer()));
              hasImage = true;
            }
          } catch {}
        }

        // 3. Check if scene has voiceover audioBase64
        const audPath = path.join(tempDir, `aud_${i}.mp3`);
        let hasAudio = false;
        if (sc.audioUrl && sc.audioUrl.startsWith("data:audio")) {
          const b64 = sc.audioUrl.split(",")[1] || "";
          fs.writeFileSync(audPath, Buffer.from(b64, "base64"));
          hasAudio = true;
        }

        if (hasImage && fs.existsSync(imgPath)) {
          // Apply smooth Ken Burns zoom-in effect + standard H.264 + optional voiceover audio
          const totalFrames = dur * 24;
          const vf = `scale=${width * 2}:${height * 2}:force_original_aspect_ratio=increase,crop=${width * 2}:${height * 2},zoompan=z='min(zoom+0.0015,1.18)':d=${totalFrames}:x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':s=${width}x${height}:fps=24,setsar=1`;

          if (hasAudio && fs.existsSync(audPath)) {
            const cmd = `ffmpeg -y -loop 1 -i "${imgPath}" -i "${audPath}" -vf "${vf}" -c:v libx264 -preset ultrafast -crf 22 -pix_fmt yuv420p -c:a aac -b:a 128k -shortest -t ${dur + 1} "${segPath}"`;
            await execAsync(cmd);
          } else {
            // Add silent audio track so concat works cleanly when mixed
            const cmd = `ffmpeg -y -loop 1 -i "${imgPath}" -f lavfi -i anullsrc=channel_layout=stereo:sample_rate=44100 -vf "${vf}" -c:v libx264 -preset ultrafast -crf 22 -pix_fmt yuv420p -c:a aac -b:a 128k -t ${dur} "${segPath}"`;
            await execAsync(cmd);
          }
        } else {
          // Fallback gradient slate if offline
          const colors = ["0x0f172a", "0x1e1b4b", "0x064e3b", "0x3b0764", "0x431407"];
          const bg = colors[i % colors.length];
          const cmd = `ffmpeg -y -f lavfi -i color=c=${bg}:s=${width}x${height}:r=24:d=${dur} -f lavfi -i anullsrc=channel_layout=stereo:sample_rate=44100 -c:v libx264 -preset ultrafast -pix_fmt yuv420p -c:a aac -t ${dur} "${segPath}"`;
          await execAsync(cmd);
        }

        if (fs.existsSync(segPath)) {
          segmentFiles.push(segPath);
        }
      }
    }

    if (segmentFiles.length === 0) {
      return NextResponse.json(
        { error: "ไม่มีฉากหรือไฟล์ฟุตเทจสำหรับเรนเดอร์วิดีโอ กรุณาสร้างสคริปต์หรืออัปโหลดฟุตเทจก่อนครับ" },
        { status: 400 }
      );
    }

    const listPath = path.join(tempDir, "concat.txt");
    fs.writeFileSync(
      listPath,
      segmentFiles.map((f) => `file '${f.replace(/\\/g, "/")}'`).join("\n"),
      "utf-8"
    );

    const outName = `nova_cut_${Date.now()}.mp4`;
    const outPath = path.join(publicOutputDir, outName);

    await execAsync(`ffmpeg -y -f concat -safe 0 -i "${listPath}" -c:v libx264 -preset ultrafast -crf 22 -c:a aac "${outPath}"`);

    setTimeout(() => {
      try {
        fs.rmSync(tempDir, { recursive: true, force: true });
      } catch {}
    }, 15000);

    return NextResponse.json({
      success: true,
      videoUrl: `/output/${outName}`,
      fileName: outName,
      sceneCount: segmentFiles.length,
      aspectRatio,
      title
    });
  } catch (err: any) {
    console.error("In-Web Video Render Error:", err);
    return NextResponse.json(
      { error: err.message || "เกิดข้อผิดพลาดในการเรนเดอร์วิดีโอในหน้าเว็บ" },
      { status: 500 }
    );
  }
}
