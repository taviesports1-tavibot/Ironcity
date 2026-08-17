import type { Metadata } from "next";
import "./globals.css";
import { gameConfig } from "@/lib/game/config";

export const metadata: Metadata = {
  title: gameConfig.name,
  description: `${gameConfig.name} — сучасна браузерна MMORPG про славу, сталь і вибір.`,
  other: {
    "codex-preview": "development",
  },
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="uk">
      <body className="antialiased">{children}</body>
    </html>
  );
}
