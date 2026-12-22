import type { Metadata } from "next";
import "./globals.css";
import { siteUrl } from "../lib/site";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: "TokenTrim: find out if you're overpaying for LLM APIs",
  description:
    "Free calculator. Describe your LLM workload and see which cheaper models, caching and batch pricing could cut your API bill.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
