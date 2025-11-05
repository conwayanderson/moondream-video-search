import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Video Analysis - Moondream",
  description: "AI-powered video analysis using Moondream vision model",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body>{children}</body>
    </html>
  );
}

