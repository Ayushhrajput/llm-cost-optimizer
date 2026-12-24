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

export default function AppSidebar({ collapsed, onToggle }: AppSidebarProps) {
  const pathname = usePathname();

  return (
    <aside
      className={`fixed inset-y-0 left-0 z-30 flex flex-col border-r border-[var(--border)] bg-white/80 backdrop-blur-2xl transition-[width] duration-300 ease-in-out ${
        collapsed ? "w-[68px]" : "w-[248px]"
      }`}
    >
      <div className="flex h-[76px] items-center justify-between px-5">
        <div
          className={`flex items-center gap-3 overflow-hidden transition-all duration-300 ${
            collapsed ? "w-0 opacity-0" : "w-full opacity-100"
          }`}
        ></div>

        <button
          onClick={onToggle}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          
          className="flex size-8 shrink-0 items-center justify-center rounded-full transition-all duration-200 hover:bg-gray-100  active:scale-90"
        >
          {collapsed ? (
            <PanelLeft size={18} strokeWidth={1.8} />
          ) : (
            <X size={18} strokeWidth={1.8} />
          )}
        </button>
      </div>

      <nav className="mt-5 flex-1 space-y-1 px-3">
        {links.map(({ href, label, icon: Icon }) => {
          const active =
            pathname === href || (href === "/analyze" && pathname === "/");

          return (
            <Link
              key={href}
              href={href}
              title={collapsed ? label : undefined}
              className={`group relative flex h-11 items-center   gap-3 overflow-hidden  px-3 transition-all duration-200 ${
                active
                  ? " text-primary  "
                  : "text-gray-500  hover:text-primary"
              }`}
            >
              <Icon
                size={19}
                strokeWidth={active ? 2.1 : 1.8}
                className="shrink-0 transition-transform duration-200 "
              />

              <span
                className={`whitespace-nowrap text-[13px]  transition-all duration-200 ${
                  collapsed
                    ? "translate-x-2 opacity-0 "
                    : "translate-x-0 opacity-100"
                }`}
              >
                {label}
              </span>
              {
                active && <div className="absolute inset-y-0 left-0  flex items-center">
                  <span
                className=" bg-[var(--brand-blue-active)] p-1 rounded-full"
              >

              </span>
                </div>
              }
              
              
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
