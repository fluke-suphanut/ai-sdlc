import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./nova.css";

export const metadata: Metadata = {
  title: "NovaTrend | Discover Products You’ll Love",
  description: "Shop trending fashion, electronics, beauty, fitness, and home products.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body>{children}</body>
    </html>
  );
}
