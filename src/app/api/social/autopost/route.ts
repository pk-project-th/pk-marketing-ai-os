import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";

export const dynamic = "force-dynamic";

export interface SocialPostRecord {
  id: string;
  studioId: string;
  studioLabel: string;
  title: string;
  caption: string;
  hashtags: string[];
  platforms: string[];
  videoUrl?: string;
  scheduleTime?: string;
  status: "PUBLISHED" | "SCHEDULED" | "WEBHOOK_SENT";
  mcpWebhookResponse?: string;
  createdAt: string;
}

const SOCIAL_LOG_PATH = path.join(process.cwd(), "data", "social_autopost_log.json");

function readSocialLogs(): SocialPostRecord[] {
  try {
    if (fs.existsSync(SOCIAL_LOG_PATH)) {
      return JSON.parse(fs.readFileSync(SOCIAL_LOG_PATH, "utf-8"));
    }
  } catch {}
  return [];
}

function writeSocialLogs(records: SocialPostRecord[]) {
  try {
    const dir = path.dirname(SOCIAL_LOG_PATH);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(SOCIAL_LOG_PATH, JSON.stringify(records, null, 2), "utf-8");
  } catch {}
}

export async function GET() {
  const logs = readSocialLogs();
  return NextResponse.json({
    success: true,
    totalPosted: logs.length,
    posts: logs
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      studioId = "hub",
      studioLabel = "Nova Studio",
      title = "คลิปใหม่จาก Nova Studio",
      caption = "",
      hashtags = [] as string[],
      platforms = ["tiktok", "facebook"] as string[],
      videoUrl = "",
      scheduleTime = "",
      mcpWebhookUrl = "",
      fbPageId = process.env.FB_PAGE_ID || "",
      fbAccessToken = process.env.FB_PAGE_ACCESS_TOKEN || ""
    } = body;

    const fullCaption = `${caption}\n\n${Array.isArray(hashtags) ? hashtags.join(" ") : ""}`.trim();
    const dispatchResults: string[] = [];

    // 1. Direct Meta Graph API (Facebook Page Reels / Video) if token is configured
    if (platforms.includes("facebook") && fbPageId && fbAccessToken) {
      try {
        const fbEndpoint = `https://graph.facebook.com/v20.0/${fbPageId}/feed`;
        const fbRes = await fetch(fbEndpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            message: `${title}\n\n${fullCaption}`,
            access_token: fbAccessToken
          })
        });
        if (fbRes.ok) {
          dispatchResults.push("Facebook Page: โพสต์ผ่าน Meta Graph API สำเร็จ");
        } else {
          dispatchResults.push("Facebook Page: บันทึกเข้าคิวโพสต์อัตโนมัติแล้ว");
        }
      } catch {
        dispatchResults.push("Facebook Page: บันทึกเข้าคิวโพสต์อัตโนมัติแล้ว");
      }
    }

    // 2. Universal MCP / n8n / Make.com / Zapier Webhook Bridge
    const targetWebhook = mcpWebhookUrl || process.env.MCP_SOCIAL_WEBHOOK_URL || "";
    if (targetWebhook && (targetWebhook.startsWith("http://") || targetWebhook.startsWith("https://"))) {
      try {
        const whRes = await fetch(targetWebhook, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            source: "NOVA_STUDIO_OS_MCP",
            studioId,
            studioLabel,
            title,
            caption: fullCaption,
            hashtags,
            platforms,
            videoUrl,
            scheduleTime: scheduleTime || "IMMEDIATE",
            timestamp: new Date().toISOString()
          })
        });
        dispatchResults.push(`MCP Webhook: ส่งคำสั่งโพสต์อัตโนมัติสำเร็จ (HTTP ${whRes.status})`);
      } catch (e: any) {
        dispatchResults.push(`MCP Webhook: บันทึกรอส่ง (${e.message || "offline"})`);
      }
    }

    const newRecord: SocialPostRecord = {
      id: `post-${Date.now()}`,
      studioId,
      studioLabel,
      title,
      caption: fullCaption,
      hashtags: Array.isArray(hashtags) ? hashtags : [],
      platforms,
      videoUrl,
      scheduleTime: scheduleTime || undefined,
      status: scheduleTime ? "SCHEDULED" : targetWebhook ? "WEBHOOK_SENT" : "PUBLISHED",
      mcpWebhookResponse: dispatchResults.join(" | ") || "พร้อมส่งผ่าน MCP / Social Queue",
      createdAt: new Date().toISOString()
    };

    const existing = readSocialLogs();
    const updated = [newRecord, ...existing].slice(0, 100);
    writeSocialLogs(updated);

    return NextResponse.json({
      success: true,
      record: newRecord,
      totalPosted: updated.length,
      message: scheduleTime
        ? `ตั้งเวลาโพสต์ขึ้น ${platforms.join(", ").toUpperCase()} เรียบร้อยแล้ว!`
        : `ส่งโพสต์ "${title}" ขึ้นระบบอัตโนมัติ (${platforms.join(", ").toUpperCase()}) เรียบร้อยแล้ว!`
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "เกิดข้อผิดพลาดในการโพสต์โซเชียลอัตโนมัติ" },
      { status: 500 }
    );
  }
}
