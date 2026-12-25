import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

export default function Hero() {
  return (
    <section className=" overflow-hidden bg-secondary">
      <div className="py-20 bg-linear-to-b from-[var(--gradient-start)] via-[var(--gradient-end)] to-[var(--secondary)]">
          <div className=" mx-auto  flex w-[calc(100%-32px)] max-w-5xl flex-col items-center  bg-white to-[var(--gradient-end)] shadow-inner rounded-[40px] px-6 py-24 text-center ">
        <h1 className="max-w-4xl text-[42px] font-medium  tracking-tight text-primary sm:text-6xl md:text-[76px]">
          Reduce Your LLM Costs.
          <br />
          Keep the Quality.
        </h1>

        <p className="mt-6 max-w-xl text-base leading-6 tracking-tight text-gray-500 md:text-[17px] md:leading-7">
          Find smarter models, optimize your AI workloads, and lower your LLM
          spending without compromising quality.
        </p>

        <div className="mt-8 flex flex-col items-center gap-3">
          <Link
            href="/analyze"
            className="group inline-flex items-center gap-2 rounded-full bg-[var(--brand-blue)] px-7 py-3 text-sm font-semibold text-white transition-all duration-200 hover:bg-[var(--brand-blue-hover)] hover:shadow-lg active:scale-95"
          >
            Analyze Your AI Costs
            <ArrowUpRight
              size={15}
              className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            />
          </Link>
        </div>
      </div>
      </div>
      

      <div className=" mx-auto  max-w-7xl px-6 pb-24 pt-20 text-center">
        <p className="text-xs font-medium tracking-tight text-gray-400">
          THE SMARTER WAY TO USE AI
        </p>

        <h2 className="mx-auto mt-5 max-w-2xl text-3xl font-medium leading-tight tracking-tight text-[#171717] sm:text-4xl md:text-5xl">
          Spend less on AI.
          <br />
          Build more with it.
        </h2>

        <p className="mx-auto mt-5 max-w-lg text-sm leading-6 text-gray-500">
          One place to understand your AI spending, discover better models, and
          find opportunities to optimize costs.
        </p>
      </div>
    </section>
  );
}
