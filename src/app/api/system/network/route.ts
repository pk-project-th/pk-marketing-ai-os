import { NextResponse } from "next/server";
import os from "os";

export const dynamic = "force-dynamic";

export async function GET() {
  const nets = os.networkInterfaces();
  const candidates: string[] = [];

  for (const name of Object.keys(nets)) {
    const ifaceList = nets[name] || [];
    for (const net of ifaceList) {
      if (net.family === "IPv4" && !net.internal) {
        // Prioritize standard home/office Wi-Fi LAN ranges
        if (
          net.address.startsWith("192.168.") ||
          net.address.startsWith("10.") ||
          net.address.startsWith("172.")
        ) {
          candidates.unshift(net.address);
        } else {
          candidates.push(net.address);
        }
      }
    }
  }

  const primaryIp = candidates[0] || "192.168.1.83";
  const port = process.env.PORT || "3000";
  const lanUrl = `http://${primaryIp}:${port}`;

  return NextResponse.json({
    success: true,
    ip: primaryIp,
    port,
    lanUrl,
    allUrls: candidates.map((ip) => `http://${ip}:${port}`)
  });
}
