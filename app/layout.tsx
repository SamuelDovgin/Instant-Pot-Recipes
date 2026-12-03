import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "Pot Notes · Instant Pot and Other Recipes",
  description: "Keep your recipes, cooking settings, and notes in one personal diary.",
  manifest: "/manifest.webmanifest",
  icons: { icon: "/pot-notes.svg", apple: "/apple-touch-icon.png" },
  appleWebApp: { capable: true, statusBarStyle: "default", title: "Pot Notes" },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#faf7ef", viewportFit: "cover" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
