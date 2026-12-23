import type { Metadata } from "next";
import "./globals.css";


export const metadata: Metadata = {
  title: "Tokenwise",
  description:
    "Analyze your LLM workloads, compare model pricing, and discover opportunities to reduce AI costs without compromising quality.",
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

