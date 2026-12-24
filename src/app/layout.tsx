import type { Metadata, Viewport } from "next";
import { Bagel_Fat_One, Figtree } from "next/font/google";
import "./globals.css";

const body = Figtree({ subsets: ["latin"], variable: "--font-body" });
const display = Bagel_Fat_One({ weight: "400", subsets: ["latin"], variable: "--font-display" });

export const metadata: Metadata = {
  title: "Imposter: the word game with a fake at the table",
  description: "A social deduction word game for friends near and far.",
  manifest: "/manifest.webmanifest",
  appleWebApp: { capable: true, title: "Imposter", statusBarStyle: "default" },
  icons: { icon: "/icon.svg", apple: "/apple-icon.png" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#f7a1b5",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${body.variable} ${display.variable}`}>
      <body>{children}</body>
    </html>
  );
}
