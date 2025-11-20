"use client";

import { useEffect } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export default function ParallaxTransition() {
  useEffect(() => {
    // HERO slides up slowly
    gsap.to(".hero-wrapper", {
      yPercent: -20,
      ease: "none",
      scrollTrigger: {
        trigger: ".hero-wrapper",
        start: "bottom bottom",
        end: "+=300",
        scrub: true,
      },
    });

    // SEQUENCE slides in upward
    gsap.from(".pinned-start", {
      yPercent: 20,
      opacity: 0,
      ease: "none",
      scrollTrigger: {
        trigger: ".hero-wrapper",
        start: "bottom bottom",
        end: "+=300",
        scrub: true,
      },
    });
  }, []);

  return null; // it's invisible
}
