"use client";

import { useState } from "react";
import type { ReactNode } from "react";
import AppSidebar from "@/components/AppSidebar";
import Link from "next/link";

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
          collapsed ? "lg:pl-[76px]" : "lg:pl-[248px]"
        }`}
      >
        

        <main className="mx-auto max-w-[1440px] ml-20 px-5  py-8 sm:px-8 lg:px-10">
          {children}
        </main>
      </div>
    </div>
  );
}
