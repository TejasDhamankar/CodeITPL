import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

// GSAP/Scroll Components
// REMOVED: import ScrollReveal from "@/components/ScrollReveal"; 
import SmoothScroll from "@/components/SmoothScroll";
import GSAPInitializer from "@/components/GSAPInitializer"; 

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "CODE IT | Cinematic Digital Solutions",
  description: "A premium, cinematic, scroll-driven storytelling website by CODE IT.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable}`}>
      <body>
        {/* Component to ensure GSAP and ScrollTrigger are registered once */}
        <GSAPInitializer />
        
        {/* Wrap the entire application with SmoothScroll (Lenis) */}
        <SmoothScroll>
          {/* REMOVED: <ScrollReveal /> */}
          
          {children}
        </SmoothScroll>
      </body>
    </html>
  );
}