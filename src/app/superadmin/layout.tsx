"use client";

import React, { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { SessionProvider } from "next-auth/react";
import { Toaster } from "react-hot-toast";
import { AiOutlineClose, AiOutlineMenu } from "react-icons/ai";
import { ThemeProvider } from "@/app/utils/theme-provider";
import { Providers } from "@/app/Provider";
import AdminSidebar from "@/app/components/Admin/AdminSidebar";
import AdminHeader from "@/app/components/Admin/AdminHeader3";
import AdminProtected from "@/hooks/AdminProtected";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  // Shared modal states for header
  const [openAuthModal, setOpenAuthModal] = useState(false);
  const [authModalRoute, setAuthModalRoute] = useState("Login");

  // Mobile sidebar drawer state
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  // Auto-close mobile drawer on navigation
  useEffect(() => {
    setMobileSidebarOpen(false);
  }, [pathname]);

  // Close mobile drawer on Escape key
  useEffect(() => {
    if (!mobileSidebarOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMobileSidebarOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mobileSidebarOpen]);

  return (
    <Providers>
      <SessionProvider>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          <div className="h-screen w-full overflow-hidden bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100 antialiased transition-colors">
            <AdminProtected>
              <div className="flex h-full w-full overflow-hidden">
                {/* 1. Desktop Sidebar */}
                <aside className="hidden md:flex shrink-0 h-full border-r border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950">
                  <AdminSidebar className="flex h-full" />
                </aside>

                {/* Mobile Slide-Over Sidebar Drawer */}
                {mobileSidebarOpen && (
                  <div
                    className="fixed inset-0 z-50 flex md:hidden"
                    role="dialog"
                    aria-modal="true"
                    aria-label="Admin navigation"
                  >
                    {/* Backdrop */}
                    <div
                      className="fixed inset-0 bg-black/50 backdrop-blur-sm transition-opacity"
                      onClick={() => setMobileSidebarOpen(false)}
                    />

                    {/* Drawer Panel */}
                    <div className="relative z-10 flex h-full max-w-[85vw] bg-white dark:bg-neutral-950 border-r border-neutral-200 dark:border-neutral-800 shadow-2xl">
                      <button
                        type="button"
                        onClick={() => setMobileSidebarOpen(false)}
                        aria-label="Close navigation menu"
                        className="absolute top-3 right-3 z-20 p-1.5 rounded-lg text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-100 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
                      >
                        <AiOutlineClose size={18} />
                      </button>

                      <AdminSidebar className="flex h-full" />
                    </div>
                  </div>
                )}

                {/* 2. Main Workspace Column */}
                <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
                  {/* Top Header Bar */}
                  <header className="shrink-0 z-30 flex items-center gap-2 border-b border-neutral-200 dark:border-neutral-800 bg-white/90 dark:bg-neutral-950/90 backdrop-blur-md">
                    <button
                      type="button"
                      onClick={() => setMobileSidebarOpen(true)}
                      aria-label="Open navigation menu"
                      className="md:hidden ml-3 p-2 rounded-lg text-neutral-600 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors cursor-pointer shrink-0"
                    >
                      <AiOutlineMenu size={20} />
                    </button>

                    <div className="flex-1 min-w-0">
                      <AdminHeader
                        open={openAuthModal}
                        setOpen={setOpenAuthModal}
                        route={authModalRoute}
                        setRoute={setAuthModalRoute}
                      />
                    </div>
                  </header>

                  {/* Scrollable Page Viewport */}
                  <main className="flex-1 min-w-0 overflow-y-auto overflow-x-hidden">
                    <div className="w-full max-w-[1600px] mx-auto">
                      {children}
                    </div>
                  </main>
                </div>
              </div>
            </AdminProtected>

            <Toaster
              position="bottom-right"
              toastOptions={{
                duration: 3500,
                className:
                  "!bg-white dark:!bg-neutral-900 !text-neutral-900 dark:!text-neutral-100 !border !border-neutral-200 dark:!border-neutral-800 !shadow-lg !text-sm",
              }}
            />
          </div>
        </ThemeProvider>
      </SessionProvider>
    </Providers>
  );
}