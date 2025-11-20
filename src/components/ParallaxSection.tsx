"use client";

import { useEffect, useRef } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";

export default function ParallaxSection({
  background,
  title,
  subtitle,
}: {
  background: string;
  title: string;
  subtitle: string;
}) {
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    // Parallax Background Movement
    gsap.to(el, {
      backgroundPositionY: "40%",
      ease: "none",
      scrollTrigger: {
        trigger: el,
        start: "top bottom",
        end: "bottom top",
        scrub: true,
      },
    });

    // Text Fade-In Animation
    gsap.from(el.querySelector(".para-text"), {
      opacity: 0,
      y: 40,
      duration: 1,
      ease: "power3.out",
      scrollTrigger: {
        trigger: el,
        start: "top 80%",
      },
    });
  }, []);

  return (
    <section
      ref={ref}
      className="relative h-[80vh] md:h-[100vh] flex items-center justify-center text-center px-8"
      style={{
        backgroundImage: `url(${background})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundAttachment: "fixed", // the mindblowing effect
      }}
    >
      <div className="para-text max-w-3xl text-white drop-shadow-xl">
        <h2 className="text-4xl md:text-6xl font-extrabold mb-4">{title}</h2>
        <p className="text-lg md:text-2xl opacity-90">{subtitle}</p>
      </div>
    </section>
  );
}
