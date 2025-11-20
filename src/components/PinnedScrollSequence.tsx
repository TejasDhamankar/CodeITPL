// src/components/PinnedScrollSequence.tsx
"use client";

import React, { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const SEQUENCE_DATA = [
  {
    id: 1,
    text: "Step 1: The web today is Global.",
    image: "/images/hero-img-1.png",
    color: "bg-gradient-to-br from-[#00C6FF] via-[#0096C7] to-[#005F73]", // Blue
  },
  {
    id: 2,
    text: "Step 2: Connected, but complicated.",
    image: "/images/hero-img-2.png",
    color: "bg-gradient-to-br from-[#D1FAE5] via-[#34D399] to-[#059669]", // Green
  },
  {
    id: 3,
    text: "Step 3: Simplify your digital journey.",
    image: "/images/hero-img-3.png",
    color: "bg-gradient-to-br from-[#064E3B] via-[#0F766E] to-[#0A9396]", // Dark Teal
  },
  {
    id: 4,
    text: "Step 4: Ready to see the results.",
    image: "/images/hero-img-4.png",
    color: "bg-gradient-to-br from-[#5B21B6] via-[#4338CA] to-[#312E81]", // Dark Purple
  },
];

export default function PinnedScrollSequence() {
  const pinRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = pinRef.current;
    if (!el) return;

    const scenes = gsap.utils.toArray<HTMLElement>(".pinned-scene");

    /** 🟢 FIX 1: MUCH longer scroll for slow, predictable animation */
    // 4 scenes * 2500px per scene = 10000px total scroll distance
    const TOTAL_SCROLL = scenes.length * 1000; 

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: el,
        start: "top top",
        end: `+=${TOTAL_SCROLL}`,
        scrub: 1.2,
        pin: true,
        invalidateOnRefresh: true,
      },
    });

    /** Cleanup initial state */
    scenes.forEach((scene, i) => {
      gsap.set(scene, { autoAlpha: i === 0 ? 1 : 0 });
      gsap.set(scene.querySelector(".scene-inner"), {
        autoAlpha: 0,
        y: 40,
      });
      // Ensure mask starts correctly
      gsap.set(scene.querySelector(".mask"), { width: "0%", left: "0%" });
    });

    /** 🟢 FIX 2: Corrected Normalized Timeline Durations */
    scenes.forEach((scene, i) => {
      const start = i / scenes.length; // Scene start point (e.g., 0, 0.25, 0.5)
      const end = (i + 1) / scenes.length; // Scene end point (e.g., 0.25, 0.5, 0.75)

      const inner = scene.querySelector(".scene-inner")!;
      const mask = scene.querySelector(".mask")!;
      
      // Calculate specific points in the 0-1 timeline scale for smoother transitions
      const revealStart = start + 0.01; 
      const contentStart = start + 0.05;
      const exitStart = end - 0.15;
      const maskRetractStart = end - 0.12;
      const sceneHide = end - 0.1;

      // 1. Reveal Scene Container (opacity=1)
      tl.to(scene, { autoAlpha: 1, duration: 0.001 }, start); 

      // 2. Mask Bar Grows (The reveal)
      tl.to(mask, {
          width: "100%",
          duration: 0.15, // Short duration in normalized time
          ease: "power3.out",
        }, revealStart)
        
        // 3. Content Slides In
        .to(inner, {
          autoAlpha: 1,
          y: 0,
          duration: 0.15, // Short duration
          ease: "power3.out",
        }, contentStart);

      // --- Scene Exit Logic ---
      if (i < scenes.length - 1) {
        // 4. Content Slides Out (Exit)
        tl.to(inner, {
            autoAlpha: 0,
            y: -40,
            duration: 0.1,
            ease: "power2.inOut",
          }, exitStart)
          
          // 5. Mask Retracts (Hides the scene)
          .to(mask, {
            width: "0%",
            left: "100%",
            duration: 0.15,
            ease: "power3.inOut",
          }, maskRetractStart)
          
          // 6. Hide Scene Layer
          .to(scene, { autoAlpha: 0, duration: 0.001 }, sceneHide)
          
          // 7. CRITICAL FIX: Reset mask's left position for the next scene's reveal
          .set(mask, { left: "0%" }); 
      }
    });

    // NOTE: Mouse parallax and particle float loops were removed from this useEffect
    // as they rely on external mouse events/RAF and are best handled outside the main TL.

    return () => {
      tl.kill();
      ScrollTrigger.getAll().forEach((t) => t.kill());
    };
  }, []);

  return (
    <section
      ref={pinRef}
      className="relative w-full min-h-screen overflow-hidden " 
    >
      {/* Container that gets PINNED (h-screen is the viewport) */}
      <div className="sticky top-0 h-screen w-full flex items-center justify-center overflow-hidden">
        {SEQUENCE_DATA.map((scene, i) => (
          <div
            key={scene.id}
            className={`pinned-scene absolute inset-0 ${scene.color}`}
            style={{ zIndex: i + 10 }}
          >
            {/* Mask that reveals the scene Left -> Right */}
            <div className="mask absolute top-0 left-0 h-full bg-white z-20 w-0" />

            {/* Inner Content Wrapper */}
            <div className="scene-inner relative z-30 flex items-center justify-between px-12 h-full">
              
              {/* Text Content */}
              <div className="max-w-xl drop-shadow-xl">
                {/* FIX 3: Ensures text is white for high contrast */}
                <p className="text-4xl md:text-6xl font-extrabold leading-tight text-black">
                  {scene.text}
                </p>
              </div>

              {/* Image Content */}
              <div className="w-1/3 max-w-sm relative">
                <div className="absolute inset-0 bg-black/25 blur-xl rounded-xl"></div>
                <img
                  src={scene.image}
                  className="relative w-full h-full object-cover rounded-xl shadow-2xl"
                  alt={`Scene ${scene.id}`}
                  style={{ transform: "translateZ(0)" }}
                />
              </div>
            </div>

            {/* Large faint number in background for style */}
            <div className="absolute top-1/2 left-1/2 text-white/10 text-[25vw] font-black -translate-x-1/2 -translate-y-1/2">
              {scene.id}
            </div>
          </div>
        ))}
      </div>
      {/* Small spacer to ensure the section is taller than the viewport before pinning */}
      <div className="h-8" />
    </section>
  );
}