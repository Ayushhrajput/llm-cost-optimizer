import type { Metadata } from "next";
import "./globals.css";


export const metadata: Metadata = {
  title: "Meterline",
  description:
    "Optimize LLM workloads, compare model costs, and find opportunities to reduce your AI spending.",
};

export default function RootLayout({
  children,
}: LayoutProps<"/">) {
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

