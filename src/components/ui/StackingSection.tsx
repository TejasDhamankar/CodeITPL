"use client";
import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";

interface StackingSectionProps {
  children: React.ReactNode;
  color: string; // Background color to ensure no transparency issues
  zIndex: number;
  className?: string;
}

export default function StackingSection({ children, color, zIndex, className = "" }: StackingSectionProps) {
  const targetRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: targetRef,
    offset: ["start end", "end start"], // Detect when this section is being covered
  });

  // Optional: Slight scale down effect as the next section covers this one
  // It gives that "Apple" depth feel.
  const scale = useTransform(scrollYProgress, [0, 1], [1, 0.95]);
  const opacity = useTransform(scrollYProgress, [0, 1], [1, 0.5]);

  return (
    <div ref={targetRef} className={`relative min-h-screen ${className}`} style={{ zIndex }}>
      <motion.div 
        className="sticky top-0 h-screen w-full overflow-hidden flex flex-col"
        style={{ backgroundColor: color }} // Logic: Next slide slides OVER this
      >
        {children}
      </motion.div>
    </div>
  );
}