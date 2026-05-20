import type { Metadata } from "next";
import { Newsreader, JetBrains_Mono, Inter_Tight } from "next/font/google";
import "./globals.css";

const newsreader = Newsreader({
  variable: "--font-newsreader",
  subsets: ["latin"],
  weight: ["300", "400"],
  style: ["normal", "italic"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
});

const interTight = Inter_Tight({
  variable: "--font-inter-tight",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  title: "AI Model Strategy — Benchmark-Driven Selection",
  description: "Performance benchmarks and selection strategy for Gemini, Claude, and GPT models across coding, agentic, multimodal, reasoning, and long-context tasks.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${newsreader.variable} ${jetbrainsMono.variable} ${interTight.variable}`}>
      <body style={{ margin: 0, padding: 0, background: '#FFFFFF', fontFamily: 'var(--font-inter-tight), system-ui, sans-serif' }}>
        {children}
      </body>
    </html>
  );
}
