'use client';

import { useEffect, useRef, useState } from 'react';
import { useDemoStore } from '@/store/useDemoStore';
import gsap from 'gsap';

export default function TargetLock() {
  const setStage = useDemoStore((state) => state.setStage);
  const setVideoUrl = useDemoStore((state) => state.setVideoUrl);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [locked, setLocked] = useState(false);
  const [previewId, setPreviewId] = useState<string | null>(null);

  useEffect(() => {
    // Intro animation: Iris Open
    gsap.fromTo(containerRef.current, 
      { clipPath: 'circle(0% at 50% 50%)' }, 
      { clipPath: 'circle(100% at 50% 50%)', duration: 1.5, ease: "power2.inOut" }
    );
  }, []);

  const handleInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const url = e.target.value;
    // Extract YouTube ID
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
    const match = url.match(regExp);

    if (match && match[2].length === 11) {
      setPreviewId(match[2]);
      
      // Animate Preview In
      gsap.fromTo(".preview-frame", 
        { scale: 0.8, opacity: 0, rotation: -2 },
        { scale: 1, opacity: 1, rotation: 0, duration: 0.5, ease: "back.out(1.7)" }
      );
    } else {
      setPreviewId(null);
    }
  };

  const handleEnter = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && inputRef.current?.value && previewId) {
      const url = inputRef.current.value;
      setVideoUrl(url);
      setLocked(true);

      // Shutter Click Animation
      const tl = gsap.timeline({
        onComplete: () => {
          setTimeout(() => setStage('REEL'), 500);
        }
      });

      // Flash
      tl.to(".flash-overlay", { opacity: 1, duration: 0.05 })
        .to(".flash-overlay", { opacity: 0, duration: 0.2 });

      // Shutter close
      tl.to(".shutter-blade", {
         height: "50%",
         duration: 0.1,
         ease: "power1.in"
      }, "<")
      .to(".shutter-blade", {
         height: "0%",
         duration: 0.2,
         delay: 0.1,
         ease: "power1.out"
      });

      tl.to(".target-text", {
        opacity: 1,
        scale: 1.1,
        duration: 0.5,
        color: "var(--gold)"
      }, "<");
    }
  };

  return (
    <div ref={containerRef} className="flex flex-col items-center justify-center h-full w-full relative bg-[#1a1a1a]">
      
      {/* Flash Overlay */}
      <div className="flash-overlay absolute inset-0 bg-white opacity-0 pointer-events-none z-[60]" />

      {/* Shutter Blades Effect */}
      <div className="absolute top-0 left-0 w-full h-0 bg-black z-50 shutter-blade" />
      <div className="absolute bottom-0 left-0 w-full h-0 bg-black z-50 shutter-blade" />

      {/* Vintage Camera UI Overlay */}
      <div className="absolute inset-4 border-2 border-white/20 rounded-lg pointer-events-none z-10">
        {/* Corner Brackets */}
        <div className="absolute top-0 left-0 w-16 h-16 border-t-4 border-l-4 border-white/40" />
        <div className="absolute top-0 right-0 w-16 h-16 border-t-4 border-r-4 border-white/40" />
        <div className="absolute bottom-0 left-0 w-16 h-16 border-b-4 border-l-4 border-white/40" />
        <div className="absolute bottom-0 right-0 w-16 h-16 border-b-4 border-r-4 border-white/40" />
        
        {/* Crosshair Center */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 opacity-50">
           <div className="absolute top-1/2 left-0 w-full h-[1px] bg-white"></div>
           <div className="absolute left-1/2 top-0 h-full w-[1px] bg-white"></div>
        </div>

        {/* Data readout */}
        <div className="absolute bottom-4 right-8 font-mono text-white/60 text-lg tracking-widest">
            ISO 400 &bull; 1/60 &bull; F/2.8
        </div>
      </div>

      <div className="z-20 w-full max-w-2xl px-12 text-center relative flex flex-col items-center gap-8">
           {/* Preview Frame */}
           {previewId && !locked && (
             <div className="preview-frame relative w-[320px] h-[180px] border-4 border-[#c5a059] shadow-[0_20px_50px_rgba(0,0,0,0.5)] bg-black rotate-1">
                {/* Image */}
                <img 
                  src={`https://img.youtube.com/vi/${previewId}/hqdefault.jpg`} 
                  alt="Preview" 
                  className="w-full h-full object-cover sepia-[0.5] opacity-80"
                />
                
                {/* Vintage Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                <div className="absolute top-2 left-2 text-[#c5a059] font-mono text-xs bg-black/50 px-2 py-1">
                  FILM REEL DETECTED
                </div>
                
                {/* Dust/Scratch Overlay */}
                <div className="absolute inset-0 opacity-20 pointer-events-none" 
                     style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")` }} 
                />
             </div>
           )}

           {!locked && (
             <div className="relative group w-full">
                {/* Input with Paper Texture */}
                <input 
                  ref={inputRef}
                  type="text" 
                  placeholder="Insert Film Reel (URL)"
                  className="w-full bg-[#f4e4bc] text-[#1a1a1a] text-center text-3xl font-courier tracking-tight border-4 border-[#5c4033] shadow-[5px_5px_15px_rgba(0,0,0,0.5)] outline-none placeholder:text-[#1a1a1a]/40 py-6 px-4 rounded-sm"
                  onChange={handleInput}
                  onKeyDown={handleEnter}
                  autoFocus
                />
                {/* Paper decorative tape */}
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-32 h-8 bg-[#d4c5a0]/80 rotate-1 backdrop-blur-sm pointer-events-none" />
             </div>
           )}
           
           <h1 className="target-text opacity-0 text-6xl font-cinzel text-[#f4e4bc] absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full tracking-widest drop-shadow-2xl pointer-events-none">
             FOCUS ACQUIRED
           </h1>
      </div>
      
      {!previewId && !locked && (
        <div className="mt-12 text-[#f4e4bc]/40 font-courier text-sm tracking-[0.2em] animate-pulse">
            WAITING FOR SUBJECT...
        </div>
      )}
    </div>
  );
}