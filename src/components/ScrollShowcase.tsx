// src/components/ScrollShowcase.tsx
"use client";

import React, { JSX, useEffect, useRef, useState } from "react";
// Assuming gsap and ScrollTrigger are correctly exposed from this path
import { gsap, ScrollTrigger } from "@/lib/gsap"; 

/**
 * ScrollShowcase
 * ----------------
 * A standard flow section with a sticky left column and scroll-activated scenes on the right.
 * It features image entrance animations and subtle parallax on background layers, 
 * synchronized with the main window scroll.
 */

type Scene = {
  id: string;
  image: string;
  title: string;
  lineA: string;
  accent?: string;
};

const SCENES: Scene[] = [
  {
    id: "s1",
    image: "/images/hero-img-1.png",
    title: "Customer Support",
    lineA:
      "We deliver friendly, responsive support whenever you need it. Our team ensures your issues are resolved quickly and effectively.",
  },
  {
    id: "s2",
    image: "/images/hero-img-2.png",
    title: "Exceptional Service",
    lineA:
      "Experience high-quality service built around speed and accuracy. We help your business operate smoothly with reliable solutions.",
  },
  {
    id: "s3",
    image: "/images/hero-img-3.png",
    title: "Tech Solutions",
    lineA:
      "Advanced technology solutions designed for modern businesses. We optimize your systems to improve performance and efficiency.",
  },
  {
    id: "s4",
    image: "/images/hero-img-4.png",
    title: "System Repair",
    lineA:
      "Fast and dependable repair for all your system issues. We diagnose and fix problems to restore smooth operation.",
  },
  {
    id: "s5",
    image: "/images/hero-img-5.png",
    title: "Secure Network",
    lineA:
      "Protect your business with strong, modern security measures. We safeguard your data and keep your network fully secured.",
  },
];

export default function ScrollShowcase(): JSX.Element {
  // refs
  const rootRef = useRef<HTMLElement | null>(null);
  const sectionsRef = useRef<Array<HTMLElement | null>>([]);
  const layersRef = useRef<Array<HTMLElement | null>>([]);
  const imageWrapsRef = useRef<Array<HTMLElement | null>>([]);

  // active scene index (for left panel)
  const [activeIndex, setActiveIndex] = useState<number>(0);

  // helper ref setters
  const setSectionRef = (el: HTMLElement | null, i: number) => {
    sectionsRef.current[i] = el;
  };
  const setLayerRef = (el: HTMLElement | null, i: number) => {
    layersRef.current[i] = el;
  };
  const setImageWrapRef = (el: HTMLElement | null, i: number) => {
    imageWrapsRef.current[i] = el;
  };

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    // use matchMedia to support desktop vs mobile animations
    const mm = gsap.matchMedia();

    mm.add(
      {
        // desktop & tablet
        isDesktop: "(min-width: 768px)",
      },
      (context: { conditions?: { isDesktop?: boolean } }) => {
        // For each scene we create entrance animation + parallax layer + activation trigger
        sectionsRef.current.forEach((el, i) => {
          if (!el) return;

          // ---------- IMAGE ENTRANCE (fade/slide) ----------
          const imgWrap = imageWrapsRef.current[i];
          if (imgWrap) {
            gsap.fromTo(
              imgWrap,
              { y: 50, autoAlpha: 0, scale: 0.98 },
              {
                y: 0,
                autoAlpha: 1,
                scale: 1,
                duration: 0.9,
                ease: "power3.out",
                scrollTrigger: {
                  trigger: el,
                  start: "top 75%",
                  end: "bottom 25%",
                  toggleActions: "play reverse play reverse",
                  // REMOVED: scroller: root, 
                },
              }
            );
          }

          // ---------- PARALLAX LAYER (subtle) ----------
          const layer = layersRef.current[i];
          if (layer) {
            // each layer moves slightly different to add depth
            const yPercent = -6 - i * 1.2; // slightly increasing movement per scene
            gsap.to(layer, {
              yPercent,
              ease: "none",
              scrollTrigger: {
                trigger: el,
                start: "top bottom",
                end: "bottom top",
                scrub: 0.6,
                // REMOVED: scroller: root,
              },
            });
          }

          // ---------- CENTER ACTIVATION: update left panel when scene is centered ----------
          ScrollTrigger.create({
            trigger: el,
            start: "top center",
            end: "bottom center",
            onEnter: () => setActiveIndex(i),
            onEnterBack: () => setActiveIndex(i),
            // REMOVED: scroller: root, 
          });
        });

        return () => {
          // mm.revert will handle cleaning
        };
      }
    );

    mm.add(
      {
        // mobile
        isMobile: "(max-width: 767px)",
      },
      () => {
        sectionsRef.current.forEach((el, i) => {
          if (!el) return;

          const imgWrap = imageWrapsRef.current[i];
          if (imgWrap) {
            gsap.fromTo(
              imgWrap,
              { y: 20, autoAlpha: 0, scale: 0.995 },
              {
                y: 0,
                autoAlpha: 1,
                scale: 1,
                duration: 0.6,
                ease: "power1.out",
                scrollTrigger: {
                  trigger: el,
                  start: "top 90%",
                  toggleActions: "play reverse play reverse",
                  // REMOVED: scroller: root,
                },
              }
            );
          }

          ScrollTrigger.create({
            trigger: el,
            start: "top 65%",
            end: "bottom 35%",
            onEnter: () => setActiveIndex(i),
            onEnterBack: () => setActiveIndex(i),
            // REMOVED: scroller: root,
          });
        });

        return () => {
          // cleanup handled by mm
        };
      }
    );

    // cleanup
    return () => {
      mm.revert();
      // Ensure all specific triggers created in this component are killed
      ScrollTrigger.getAll().forEach(trigger => trigger.kill());
    };
  }, []); // empty deps - run once

  // left panel text swap animation (runs whenever activeIndex changes)
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const leftA = root.querySelector(".left-a") as HTMLElement | null;
    const leftB = root.querySelector(".left-b") as HTMLElement | null;
    if (!leftA || !leftB) return;

    // timeline to fade out -> content switch -> fade in
    const tl = gsap.timeline();
    tl.to([leftA, leftB], {
      y: -10,
      autoAlpha: 0,
      duration: 0.22,
      ease: "power1.in",
    })
      .call(() => {
        // React state has already updated content (activeIndex). No DOM text set here.
      })
      .to([leftA, leftB], {
        y: 0,
        autoAlpha: 1,
        duration: 0.5,
        ease: "power3.out",
      });

    return () => {
      tl.kill();
    };
  }, [activeIndex]);

  return (
    // FIX: Reverted to a standard, non-scrolling flow section 
    // The main page handles the scroll. Removed h-full, overflow-y-auto, no-scrollbar
    <section 
      ref={rootRef} 
      className="relative w-full bg-slate-50" // Keeps the background color
    >
      <div className="container mx-auto max-w-7xl px-6 py-20"> 
        <div className="grid grid-cols-1 md:grid-cols-2 gap-16 items-start">
          
          {/* LEFT: Sticky panel - stays sticky relative to the page scroll now */}
          <div className="left-panel sticky top-28 self-start min-h-[220px] md:w-[55%]">
            <h2 className="left-main-title text-4xl md:text-5xl font-extrabold text-[#133B31] mb-6">
              CODE IT
            </h2>

            <p className="left-a text-2xl md:text-3xl font-semibold text-slate-800 mb-4">
              {SCENES[activeIndex].title}
            </p>

            <p className="left-b text-base md:text-lg text-slate-600 leading-relaxed">
              {SCENES[activeIndex].lineA}
            </p>
          </div>

          {/* RIGHT: Scrollable scenes - These scenes define the height of the entire section */}
          <div className="right-panel space-y-12"> 
            {SCENES.map((s, i) => (
              <section
                key={s.id}
                ref={(el) => setSectionRef(el, i)}
                // min-h-[100vh] ensures enough scroll distance for the animations to happen
                className="scene relative min-h-[70vh] md:min-h-[100vh] flex items-center justify-center"
                aria-labelledby={`scene-${s.id}-title`}
              >
                <div className="relative w-full max-w-[720px]">
                  
                  {/* layered background (Parallax Target) */}
                  <div
                    ref={(el) => setLayerRef(el, i)}
                    className="layer parallax-layer absolute inset-0 rounded-3xl pointer-events-none"
                    style={{
                      background:
                        "linear-gradient(135deg, rgba(0,184,148,0.08), rgba(0,0,0,0.04))",
                      transform: "translateZ(0)",
                      filter: "saturate(1.05)",
                    }}
                    aria-hidden="true"
                  />

                  {/* image card (Entrance Animation Target) */}
                  <div
                    ref={(el) => setImageWrapRef(el, i)}
                    className="img-wrap relative z-20 rounded-3xl overflow-hidden shadow-xl bg-white"
                  >
                    <img
                      src={s.image}
                      alt={s.title}
                      className="w-full h-[360px] md:h-[420px] object-cover block"
                      style={{ display: "block" }}
                    />
                    {/* small caption overlay (optional) */}
                    <div className="absolute left-6 bottom-6 rounded-full bg-white/80 px-4 py-2 text-sm font-medium text-slate-800">
                      {s.title}
                    </div>
                  </div>
                </div>
              </section>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}