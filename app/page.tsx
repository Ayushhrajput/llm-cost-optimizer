import Navbar from "@/components/Navbar";
import { ChevronRight } from "lucide-react";
import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-screen">
      <Navbar />
      <section className="flex flex-col items-center mx-auto max-w-7xl px-6 py-32 text-center">
        <h1
          className="text-6xl md:text-8xl font-bold
          tracking-tight text-center"
        >
          Turn AI Spend
          <br />
          Into Savings.
        </h1>

        <p className="mt-6 text-lg  text-gray-500 text-center">
          Compare LLM providers, find cost-efficient models, and reduce your AI
          infrastructure spending.
        </p>

        <Link
          href="/analyze"
          className="
            group inline-flex items-center gap-2
            mt-6 rounded-full
            bg-[var(--brand-blue)] px-7 py-3
            text-sm font-semibold text-white

            shadow-[0_2px_5px_rgba(0,113,227,0.2)]
            transition-all duration-200 ease-out

            hover:-translate-y-0.5
            hover:bg-[var(--brand-blue-hover)]
            hover:shadow-[0_5px_14px_rgba(0,113,227,0.28)]

            active:translate-y-0
            active:scale-[0.97]
            active:bg-blue-500
            
          "
        >
          Get Started
          <ChevronRight
            size={16}
            strokeWidth={2}
            className="transition-transform duration-200 group-hover:translate-x-1"
          />
        </Link>
      </section>
    </main>
  );
}
