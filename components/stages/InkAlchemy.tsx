'use client';

import { useEffect, useRef } from 'react';
import { useDemoStore } from '@/store/useDemoStore';
import gsap from 'gsap';

export default function InkAlchemy() {
  const setStage = useDemoStore((state) => state.setStage);
  const containerRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const tl = gsap.timeline({
      onComplete: () => setStage('DROP')
    });

    // 1. Fade to Paper Color
    tl.to(containerRef.current, { backgroundColor: '#f4e4bc', duration: 1 });
    
    // 2. Ink Drop Spreading
    tl.fromTo(".ink-blot", 
      { scale: 0, opacity: 0 },
      { scale: 1, opacity: 0.9, duration: 1.5, ease: "power4.out" }
    );

    // Text Sequence
    const words = ["DEVELOPING...", "FIXING...", "DRYING..."];
    words.forEach((word) => {
      tl.call(() => {
        if (textRef.current) textRef.current.innerText = word;
      });
      tl.fromTo(textRef.current,
        { opacity: 0, y: 20, filter: "blur(5px)" },
        { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.5, ease: "power2.out" }
      );
      tl.to(textRef.current, { opacity: 0, duration: 0.3, delay: 0.5 });
    });

    // 4. Fill Screen with Ink (Transition to Dark)
    tl.to(".ink-blot", {
      scale: 30,
      duration: 1.5,
      ease: "power2.inOut",
      backgroundColor: "#1a1a1a"
    });

  }, [setStage]);

  return (
    <div ref={containerRef} className="h-full w-full flex items-center justify-center bg-[#1a1a1a] overflow-hidden relative z-50 transition-colors">
      
      {/* SVG Ink Filter */}
      <svg className="hidden">
        <filter id="ink-spread">
          <feTurbulence type="fractalNoise" baseFrequency="0.01" numOctaves="3" result="noise" />
          <feDisplacementMap in="SourceGraphic" in2="noise" scale="20" />
        </filter>
      </svg>

      {/* Main Ink Blot */}
      <div 
        className="ink-blot w-64 h-64 bg-black rounded-full absolute z-10"
        style={{ filter: "url(#ink-spread)" }}
      />
      
      <h1 
        ref={textRef} 
        className="relative z-20 text-6xl font-courier font-bold text-[#1a1a1a] tracking-widest"
      >
        INITIATING
      </h1>
    </div>
  );
}