"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ChevronRight } from "lucide-react";
import { Menu, X, LayoutGrid, Tag } from "lucide-react";

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [hasInteracted, setHasInteracted] = useState(false);

  useEffect(() => {
    const handleOpen = () => {
      setIsOpen(false);
    };

    window.addEventListener("click", handleOpen);

    return () => window.removeEventListener("click", handleOpen);
  }, []);

  const closeMenu = () => setIsOpen(false);

  return (
    <nav className="sticky top-0 z-50 w-full bg-secondary backdrop-blur-xl">
      <div className="mx-auto flex h-12 max-w-7xl items-center justify-between px-6">
        <Link
          href="/"
          onClick={closeMenu}
          className="flex items-center gap-2.5"
        >
          <span className="text-lg font-bold tracking-tight text-primary">
            Tokenwise
          </span>
        </Link>

        <div className="hidden items-center gap-8 md:flex">
          <Link
            href="/#how-it-works"
            className="text-sm font-medium text-neutral-600 transition-colors hover:text-black"
          >
            How it works
          </Link>

          <Link
            href="/pricing"
            className="text-sm font-medium text-neutral-600 transition-colors hover:text-black"
          >
            Pricing
          </Link>
          <Link
            href="/analyze"
            className="
                    group inline-flex items-center gap-2
                    
                    px-5 py-2 text-sm font-semibold 

                    transition-all duration-200 ease-out
                    hover:translate-y-0.5
                    hover:shadow-secondary

                    active:translate-y-0
                    active:scale-[0.97]
                "
          >
            Get Started
            <ChevronRight
              size={15}
              className="transition-transform duration-200 group-hover:translate-x-1"
            />
          </Link>
        </div>

        <div className="relative md:hidden flex items-center">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setHasInteracted(true);
              setIsOpen((prev) => !prev);
            }}
            className={`
                    relative z-50 flex h-10 w-10 items-center justify-center
                    rounded-full text-primary 
                    transition-all duration-200
                    hover:bg-gray-100
                    active:scale-90
                    ${isOpen ? "bg-gray-100" : ""}
                    `}
          >
            {isOpen ? <X size={21} /> : <Menu size={22} />}
          </button>
          <div
            className={`
                    absolute right-0 top-full z-40 mt-3 w-64
                    origin-top-right
                    rounded-lg border border-black/10
                    bg-white/95 p-2
                    shadow-[0_12px_40px_rgba(0,0,0,0.12)]
                    backdrop-blur-2xl
                    ${
                      hasInteracted
                        ? isOpen
                          ? "island-expand"
                          : "island-collapse"
                        : "opacity-0 pointer-events-none"
                    }
                    `}
          >
            <div className={`flex flex-col gap-1 ${!isOpen ? "hidden" : ""}`}>
              <Link
                href="/#how-it-works"
                onClick={closeMenu}
                tabIndex={isOpen ? 0 : -1}
                className="
                        group flex items-center gap-3
                        px-3 py-3
                        text-sm font-medium 
                        
                        hover:text-primary
                        transition-all duration-200
                        
                        "
              >
                <LayoutGrid
                  size={18}
                  className="text-gray-500 transition-colors group-hover:text-primary"
                />
                How it works
              </Link>

              <Link
                href="/pricing"
                onClick={closeMenu}
                tabIndex={isOpen ? 0 : -1}
                className="
                        group flex items-center gap-3
                        px-3 py-3
                        text-sm font-medium 
                        hover:text-primary
                        
                        transition-all duration-200
                        
                        "
              >
                <Tag
                  size={18}
                  className="text-gray-500 transition-colors group-hover:text-primary"
                />
                Pricing
              </Link>

              <div className="my-1 border-t border-black/10" />

              <Link
                href="/analyze"
                onClick={closeMenu}
                tabIndex={isOpen ? 0 : -1}
                className="
                        group flex items-center justify-between
                        bg-background
                        px-3 py-3
                        text-sm font-semibold 
                        
                        transition-all duration-200
                        
                        hover:translate-y-0.5
                        active:scale-[0.98]
                        "
              >
                Get Started
                <ChevronRight
                  size={17}
                  className="transition-transform duration-200 group-hover:translate-x-1 group-hover:translate-y-0.5"
                />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}
