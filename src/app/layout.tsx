"use client";

import React, { useState } from "react";
import "./globals.css";
import { BrandProvider } from "@/context/BrandContext";
import { HubProvider } from "@/context/HubContext";
import { ToastProvider } from "@/components/ui/ToastProvider";
import { WorkspaceSidebar } from "@/components/layout/WorkspaceSidebar";
import { WorkspaceHeader } from "@/components/layout/WorkspaceHeader";
import { WorkspaceBottomNav } from "@/components/layout/WorkspaceBottomNav";

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <html lang="th" className="dark">
      <head>
        <title>PK Studio · All-in-One AI Content, Video Editor & Social AutoPilot</title>
        <meta
          name="description"
          content="PK Studio — แดชบอร์ดภาพรวมช่อง สมองกลคิดคอนเทนต์ สตูดิโอทำคลิปขายของปักตะกร้า หนังสั้น MV เพลง ตัดซับอัตโนมัติ และโพสต์โซเชียล MCP ครบจบในที่เดียว"
        />
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
        <link rel="alternate icon" href="/favicon-32x32.png" type="image/png" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        <link rel="manifest" href="/manifest.json" />
        <meta name="theme-color" content="#09090B" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <meta name="apple-mobile-web-app-title" content="PK Studio" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Anuphan:wght@300;400;500;600;700&family=JetBrains+Mono:wght@400;500;600&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-[#F6F7F9] dark:bg-[#09090B] text-[#09090B] dark:text-[#FAFAFA] min-h-[100dvh] antialiased flex selection:bg-zinc-900/15 selection:text-zinc-950 dark:selection:bg-amber-400/25 dark:selection:text-amber-100 transition-colors duration-200">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:px-4 focus:py-2 focus:rounded-lg focus:bg-zinc-900 focus:text-white dark:focus:bg-white dark:focus:text-zinc-950 focus:text-xs focus:font-semibold"
        >
          ข้ามไปยังเนื้อหาหลัก
        </a>
        <BrandProvider>
          <ToastProvider>
            <HubProvider>
              {/* Sleek Architectural Sidebar (Docked from 768px md+ upward; Drawer on <768px phones) */}
              <WorkspaceSidebar mobileOpen={mobileOpen} onCloseMobile={() => setMobileOpen(false)} />

              {/* Main Studio Canvas */}
              <div className="flex-1 flex flex-col min-w-0 md:pl-64">
                <WorkspaceHeader onOpenMobile={() => setMobileOpen(true)} />
                <main
                  id="main-content"
                  className="flex-1 px-4 py-6 sm:px-6 lg:px-8 max-w-6xl w-full mx-auto pb-[calc(5.5rem+env(safe-area-inset-bottom))] md:pb-14"
                >
                  {children}
                </main>
              </div>

              {/* Mobile Phone Bottom Dock (Strictly <768px phones so desktop split-windows stay clean) */}
              <WorkspaceBottomNav />
            </HubProvider>
          </ToastProvider>
        </BrandProvider>
      </body>
    </html>
  );
}
