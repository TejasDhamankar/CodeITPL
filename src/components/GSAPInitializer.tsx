// src/components/GSAPInitializer.tsx
"use client";

import { useEffect } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";

export default function GSAPInitializer() {
  useEffect(() => {
    if (typeof window !== "undefined") {
      gsap.registerPlugin(ScrollTrigger);

      // --- CRITICAL FIX 1: Delay the initial global refresh ---
      // This allows React and Lenis to stabilize the DOM structure first.
      const timeout = setTimeout(() => {
        ScrollTrigger.refresh();
      }, 100); // 100ms delay

      // --- CRITICAL FIX 2: Set scroll restoration to manual ---
      // Prevents the browser from jumping and confusing ScrollTrigger
      if ('scrollRestoration' in history) {
        history.scrollRestoration = 'manual';
      }

      return () => clearTimeout(timeout);
    }
  }, []);

  return null;
}