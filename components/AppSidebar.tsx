
"use client";

import {
  BarChart3,
  FileText,
  Layout,
  PanelLeft,
  Layers3,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

const links = [
  { href: "/analyze", label: "Workload analyzer", icon: Layout },
  { href: "/results", label: "Latest results", icon: BarChart3 },
  { href: "/reports", label: "Reports", icon: FileText },
  { href: "/pricing", label: "Pricing & models", icon: Layers3 },
];

interface AppSidebarProps {
  collapsed: boolean;
  onToggle: () => void;
}

export default function AppSidebar({
  collapsed,
  onToggle,
}: AppSidebarProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <>
      
      
      <button
        onClick={() => setMobileOpen(true)}
        aria-label="Open navigation menu"
        className={`fixed left-4 top-4 z-50 flex size-10 items-center justify-center rounded-full   bg-white/80  backdrop-blur-xl transition-all duration-200  active:scale-90 md:hidden ${mobileOpen? "hidden": ""}`}
      >
        <PanelLeft size={19} strokeWidth={1.8} />
      </button>

      
      <div
        onClick={() => setMobileOpen(false)}
        className={`fixed inset-0 z-40 bg-black/20 backdrop-blur-[3px] transition-opacity duration-300 md:hidden ${
          mobileOpen
            ? "pointer-events-auto opacity-100"
            : "pointer-events-none opacity-0"
        }`}
      />

      <aside
        className={`
          fixed inset-y-0 left-0 z-40 flex flex-col
          
          bg-white/80 backdrop-blur-2xl
          transition-all duration-300 ease-in-out

          ${collapsed ? "md:w-[68px]" : "md:w-[248px]"}
          w-[248px]

          ${
            mobileOpen
              ? "translate-x-0"
              : "-translate-x-full md:translate-x-0"
          }
        `}
      >
        <div className="flex h-[76px] shrink-0 items-center justify-between px-4">
          <Link href="/" aria-label="Tokenwise home" className={`flex min-w-0 items-center gap-3 overflow-hidden transition-all duration-300 ${collapsed ? "md:w-0 md:opacity-0" : "w-full opacity-100"}`}>
            
            <span className="truncate text-[17px] font-semibold tracking-[-.04em] text-[#1d1d1f]">Tokenwise</span>
          </Link>
          

          <button
            onClick={() => {
              if (window.innerWidth < 768) {
                setMobileOpen(false);
              } else {
                onToggle();
              }
            }}
            aria-label="Close or collapse sidebar"
            className="flex size-8 shrink-0 items-center justify-center bg-gray-200 rounded-full transition-all duration-200 hover:bg-gray-100 active:scale-90"
          >
            <X
              size={18}
              strokeWidth={1.8}
              
              className="md:hidden "
            />
            {collapsed ? (
              <PanelLeft
                size={18}
                strokeWidth={1.8}
                className="hidden md:block"
              />
            ) : (
              <X
                size={18}
                strokeWidth={1.8}
                className="hidden md:block"
              />
            )}
          </button>
        </div>

        <nav className="mt-5 flex-1 space-y-1 px-3">
          {links.map(({ href, label, icon: Icon }) => {
            const active = pathname === href || pathname.startsWith(`${href}/`);

            return (
              <Link
                key={href}
                href={href}
                onClick={() => setMobileOpen(false)}
                title={collapsed ? label : undefined}
                className={`group relative flex h-11 items-center gap-3 overflow-hidden px-3 transition-all duration-200 ${
                  active
                    ? "text-primary"
                    : "text-gray-500 hover:text-primary"
                }`}
              >
                <Icon
                  size={19}
                  strokeWidth={active ? 2.1 : 1.8}
                  className="shrink-0 transition-transform duration-200"
                />

                <span
                  className={`whitespace-nowrap text-[13px] transition-all duration-200 ${
                    collapsed
                      ? "md:translate-x-2 md:opacity-0"
                      : "translate-x-0 opacity-100"
                  }`}
                >
                  {label}
                </span>

                {active && (
                  <div className="absolute inset-y-0 left-0 flex items-center">
                    <span className="rounded-full bg-[var(--brand-blue-active)] p-1" />
                  </div>
                )}
              </Link>
            );
          })}
        </nav>
      </aside>
    </>
  );
}

