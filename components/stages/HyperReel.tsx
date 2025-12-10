'use client';

import { useEffect, useRef } from 'react';
import { useDemoStore } from '@/store/useDemoStore';
import gsap from 'gsap';

export default function HyperReel() {
  const setStage = useDemoStore((state) => state.setStage);
  const stripRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const captureFrame = (index: number) => {
    const frame = document.getElementById(`frame-${index}`);
    if (frame) {
      // Flash Highlight
      gsap.fromTo(frame, 
        { borderColor: "white", boxShadow: "0 0 20px white" },
        { borderColor: "transparent", boxShadow: "none", duration: 0.5 }
      );
      
      // Drop into "Developer Bucket"
      gsap.to(frame, {
        y: 800,
        rotation: Math.random() * 20 - 10,
        opacity: 0,
        filter: "sepia(1)",
        duration: 1,
        ease: "power2.in",
        delay: 0.2
      });
    }
  };

  const FRAME_IMAGES = [
    "Scene-001-Frame-58.jpg", "Scene-002-Frame-175.jpg", "Scene-003-Frame-253.jpg",
    "Scene-004-Frame-281.jpg", "Scene-005-Frame-330.jpg", "Scene-006-Frame-378.jpg",
    "Scene-007-Frame-406.jpg", "Scene-008-Frame-511.jpg", "Scene-009-Frame-610.jpg",
    "Scene-010-Frame-642.jpg", "Scene-011-Frame-669.jpg", "Scene-012-Frame-713.jpg",
    "Scene-013-Frame-792.jpg", "Scene-014-Frame-849.jpg", "Scene-015-Frame-889.jpg",
    "Scene-016-Frame-925.jpg", "Scene-017-Frame-943.jpg", "Scene-018-Frame-980.jpg",
    "Scene-019-Frame-1035.jpg", "Scene-020-Frame-1081.jpg", "Scene-021-Frame-1114.jpg",
    "Scene-022-Frame-1139.jpg", "Scene-023-Frame-1157.jpg", "Scene-024-Frame-1182.jpg",
    "Scene-025-Frame-1227.jpg", "Scene-026-Frame-1301.jpg", "Scene-027-Frame-1379.jpg",
    "Scene-029-Frame-1532.jpg", "Scene-030-Frame-1601.jpg", "Scene-031-Frame-1644.jpg",
    "Scene-032-Frame-1681.jpg", "Scene-033-Frame-1725.jpg", "Scene-034-Frame-1816.jpg",
    "Scene-035-Frame-1902.jpg", "Scene-036-Frame-1945.jpg", "Scene-037-Frame-1983.jpg",
    "Scene-038-Frame-2014.jpg", "Scene-039-Frame-2050.jpg", "Scene-040-Frame-2117.jpg",
    "Scene-041-Frame-2175.jpg", "Scene-042-Frame-2199.jpg", "Scene-043-Frame-2246.jpg",
    "Scene-044-Frame-2342.jpg", "Scene-045-Frame-2740.jpg"
  ];

  useEffect(() => {
    const ctx = gsap.context(() => {
      const tl = gsap.timeline();

      // Mechanical sound visualization (shake)
      gsap.to(containerRef.current, {
        y: "+=2",
        duration: 0.05,
        repeat: -1,
        yoyo: true,
        ease: "rough"
      });

      // Scroll film strip
      tl.to(stripRef.current, {
        x: "-1250px",
        duration: 2,
        ease: "none",
      });

      tl.to(stripRef.current, {
        x: "-=125px",
        duration: 0.5,
        ease: "power2.out",
      });
      
      tl.call(() => captureFrame(5));
      tl.to({}, { duration: 0.8 }); // Wait for shutter

      tl.to(stripRef.current, {
        x: "-3125px",
        duration: 1.5,
        ease: "power1.inOut",
      });

      tl.call(() => captureFrame(12));
      tl.to({}, { duration: 0.8 });

      tl.to(stripRef.current, {
        x: "-5125px",
        duration: 1,
        ease: "power1.in",
      });
      
      tl.call(() => captureFrame(20));
      tl.to({}, { duration: 1 });
      tl.call(() => setStage('ALCHEMY'));

    }, containerRef);

    return () => ctx.revert();
  }, [setStage]);

  return (
    <div ref={containerRef} className="h-full w-full flex flex-col justify-center bg-[#1a1a1a] overflow-hidden relative">
      <div className="absolute top-10 left-10 font-courier text-xl text-[#d4c5a0] border border-[#d4c5a0] px-4 py-2 rounded">
        SPOOLING FILM...
      </div>
      
      {/* Center Highlight Zone */}
      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[290px] h-[190px] border-4 border-[#c5a059] z-20 pointer-events-none shadow-[0_0_50px_rgba(197,160,89,0.2)] rounded-sm" />

      {/* Film Strip */}
      <div 
        ref={stripRef}
        className="flex gap-0 pl-[50vw]"
      >
        {FRAME_IMAGES.map((imgName, i) => (
          <div 
            key={i} 
            className="relative flex-shrink-0"
          >
             {/* Film Holes Top */}
             <div className="h-6 bg-black flex justify-between px-2 items-center border-b border-gray-800">
                <div className="w-3 h-4 bg-white/20 rounded-sm"></div>
                <div className="w-3 h-4 bg-white/20 rounded-sm"></div>
             </div>

             {/* Frame Content */}
             <div 
                id={`frame-${i}`}
                className="w-[250px] h-[150px] bg-[#222] border-x-4 border-black relative overflow-hidden flex items-center justify-center"
             >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img 
                  src={`/frame/${imgName}`} 
                  alt={`Frame ${i}`}
                  className="w-full h-full object-cover opacity-80"
                />
                {/* Vintage Filter Overlay */}
                <div className="absolute inset-0 bg-sepia-[0.5] opacity-20" />
             </div>

             {/* Film Holes Bottom */}
             <div className="h-6 bg-black flex justify-between px-2 items-center border-t border-gray-800">
                <div className="w-3 h-4 bg-white/20 rounded-sm"></div>
                <div className="w-3 h-4 bg-white/20 rounded-sm"></div>
             </div>
          </div>
        ))}
      </div>
    </div>
  );
}