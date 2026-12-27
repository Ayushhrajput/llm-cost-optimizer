import Link from "next/link";
import { ArrowRight } from "lucide-react";

const steps = [
  { number: "01", title: "Describe your workload", description: "Enter your current models, request volume, token usage, and task types manually or in plain English." },
  { number: "02",  title: "Compare real cost levers", description: "The deterministic engine evaluates model alternatives, caching, batch pricing, routing, and committed capacity." },
  { number: "03",  title: "Share a clear report", description: "Review monthly and annual savings, download a PDF, and email yourself a private link to a shareable report." },
];

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="scroll-mt-24 bg-white px-6 py-24">
      <div className="mx-auto max-w-6xl">
        <p className="text-center text-xs font-semibold uppercase tracking-[.16em] text-[#86868b]">A simpler workflow</p>
        <h2 className="mx-auto mt-4 max-w-2xl text-center text-3xl font-semibold tracking-[-.05em] text-[#1d1d1f] sm:text-5xl">From usage data to a smarter AI bill.</h2>
        <div className="mt-14 grid gap-4 md:grid-cols-3">
          {steps.map(({ number, title, description }) => (
            <article key={number} className="rounded-[28px] bg-[#f5f5f7] p-7">
              <div className="flex items-center justify-between"></div>
              <h3 className=" text-xl font-semibold tracking-tight text-[#1d1d1f]">{title}</h3>
              <p className=" text-sm leading-6 text-[#6e6e73]">{description}</p>
            </article>
          ))}
        </div>
        <div className="mt-10 text-center"><Link href="/analyze" className="inline-flex items-center gap-2 rounded-full bg-[var(--brand-blue)] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[var(--brand-blue-hover)]">Analyze a workload <ArrowRight size={16}/></Link></div>
      </div>
    </section>
  );
}
