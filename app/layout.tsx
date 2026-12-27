import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";


export const metadata: Metadata = {
  title: "Tokenwise",
  description:
    "Analyze your LLM workloads, compare model pricing, and discover opportunities to reduce AI costs without compromising quality.",
  icons: { icon: "/tokenwise-mark.svg", shortcut: "/tokenwise-mark.svg" },
};

export default function RootLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <html
      lang="en"
      className={` h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        {children}
      </body>
    </html>
  );
}
