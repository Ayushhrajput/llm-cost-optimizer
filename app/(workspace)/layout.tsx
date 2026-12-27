"use client";

import { useState } from "react";
import type { ReactNode } from "react";
import AppSidebar from "@/components/AppSidebar";

export default function WorkspaceLayout({
  children,
}: {
  children: ReactNode;
}) {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className="min-h-screen bg-secondary">
      <AppSidebar
        collapsed={collapsed}
        
        onToggle={() => setCollapsed((prev) => !prev)}
      />

      <div
        className={`min-h-screen transition-[padding] duration-300 ease-in-out ${
          collapsed ? "md:pl-[68px]" : "md:pl-[248px]"
        }`}
      >
        

        <main className="mx-auto max-w-[1440px] px-5 py-10 sm:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}
