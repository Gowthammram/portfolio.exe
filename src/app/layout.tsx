import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono, Space_Grotesk } from "next/font/google";
import { AnimationProvider } from "@/components/effects/AnimationProvider";
import { EffectsLayer } from "@/components/effects/EffectsLayer";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "GOWTHAM.EXE — Gowtham Gowda R",
  description:
    "Personal portfolio of Gowtham Gowda R — Engineering student exploring Artificial Intelligence, Machine Learning, and software development.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#040607",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${spaceGrotesk.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="min-h-dvh flex flex-col bg-[var(--bg-void)] text-[var(--text-primary)] selection:bg-[#00ff88]/20">
        <AnimationProvider>
          <EffectsLayer />
          {children}
        </AnimationProvider>
      </body>
    </html>
  );
}
