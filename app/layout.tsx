import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "EVE Production Planner",
  description: "Plan EVE Online industry chains with market-aware build vs buy decisions.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
