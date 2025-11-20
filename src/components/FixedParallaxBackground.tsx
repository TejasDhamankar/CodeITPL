// src/components/FixedParallaxBackground.tsx
import React from 'react';

interface FixedParallaxProps {
  image: string;
}

const FixedParallaxBackground = ({ image }: FixedParallaxProps) => {
  return (
    <section 
      className="relative h-screen w-full flex items-center justify-center overflow-hidden"
      style={{
        backgroundImage: `url(${image})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        // CRITICAL: This CSS property creates the fixed parallax effect
        backgroundAttachment: "fixed", 
      }}
    >
      {/* Optional overlay for better text readability */}
      <div className="absolute inset-0 bg-black/30"></div> 
    </section>
  );
};

export default FixedParallaxBackground;