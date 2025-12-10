'use client';

import { useEffect, useState, useRef, forwardRef } from 'react';
import gsap from 'gsap';
import { ArrowLeft, ArrowRight, ArrowDown, ArrowUp } from 'lucide-react';
import HTMLFlipBook from 'react-pageflip';

const TOTAL_SPREADS = 5;
const TOTAL_PAGES = TOTAL_SPREADS * 2;
const PANELS_PER_PAGE = 4;

const MANGA_IMAGES = [
  "styled_Scene-001-Frame-58.png",
  "styled_Scene-002-Frame-175.png",
  "styled_Scene-003-Frame-253.png",
  "styled_Scene-005-Frame-330.png",
  "styled_Scene-006-Frame-378.png",
  "styled_Scene-007-Frame-406.png",
  "styled_Scene-008-Frame-511.png",
  "styled_Scene-010-Frame-642.png",
  "styled_Scene-011-Frame-669.png",
  "styled_Scene-012-Frame-713.png",
  "styled_Scene-013-Frame-792.png",
  "styled_Scene-014-Frame-849.png",
  "styled_Scene-015-Frame-889.png",
  "styled_Scene-018-Frame-980.png",
  "styled_Scene-019-Frame-1035.png",
  "styled_Scene-020-Frame-1081.png",
  "styled_Scene-021-Frame-1114.png",
  "styled_Scene-023-Frame-1157.png",
  "styled_Scene-024-Frame-1182.png",
  "styled_Scene-025-Frame-1227.png",
  "styled_Scene-026-Frame-1301.png",
  "styled_Scene-027-Frame-1379.png",
  "styled_Scene-029-Frame-1532.png",
  "styled_Scene-030-Frame-1601.png",
  "styled_Scene-034-Frame-1816.png",
  "styled_Scene-035-Frame-1902.png",
  "styled_Scene-036-Frame-1945.png",
  "styled_Scene-037-Frame-1983.png",
  "styled_Scene-038-Frame-2014.png",
  "styled_Scene-039-Frame-2050.png",
  "styled_Scene-040-Frame-2117.png",
  "styled_Scene-041-Frame-2175.png",
  "styled_Scene-042-Frame-2199.png"
];

export default function Reader() {
  const [focusIndex, setFocusIndex] = useState(-1);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const bookRef = useRef<any>(null);
  const zoomContainerRef = useRef<HTMLDivElement>(null);

  // We need to track current page manually to sync with Focus Mode
  const [currentPageIndex, setCurrentPageIndex] = useState(0);

  const zoomToPanel = (globalPanelIndex: number) => {
      const pageIndex = Math.floor(globalPanelIndex / PANELS_PER_PAGE);
      const panelOnPage = globalPanelIndex % PANELS_PER_PAGE;
      const isRightPage = pageIndex % 2 !== 0;
      
      const row = Math.floor(panelOnPage / 2);
      const col = panelOnPage % 2;

      // Coordinate System:
      // Book Center is (0,0).
      // Left Page Width = 50%, Right Page Width = 50%.
      // Panel Width = 25% of Total Width.
      // Panel Height = 50% of Total Height.
      
      // Horizontal Centers (relative to Book Width 0-100%):
      // Left Col 0: 12.5%  -> Offset needed: 50% - 12.5% = +37.5%
      // Left Col 1: 37.5%  -> Offset needed: 50% - 37.5% = +12.5%
      // Right Col 0: 62.5% -> Offset needed: 50% - 62.5% = -12.5%
      // Right Col 1: 87.5% -> Offset needed: 50% - 87.5% = -37.5%
      
      let xOffset = 0;
      if (!isRightPage) {
          xOffset = col === 0 ? 37.5 : 12.5;
      } else {
          xOffset = col === 0 ? -12.5 : -37.5;
      }

      // Vertical Centers (relative to Book Height 0-100%):
      // Row 0: 25% -> Offset needed: 50% - 25% = +25%
      // Row 1: 75% -> Offset needed: 50% - 75% = -25%
      const yOffset = row === 0 ? 25 : -25;

      // Scale Logic:
      // Panel Height is ~50% of Book Height.
      // Book Height is ~92vh.
      // Panel Height is ~46vh.
      // To fill screen safe area (say 90vh), Scale = 90 / 46 ≈ 1.95.
      // We use 1.9 to be safe and avoid cropping borders.
      
      gsap.to(zoomContainerRef.current, {
          scale: 1.9,
          xPercent: xOffset,
          yPercent: yOffset,
          duration: 0.5,
          ease: "power2.inOut"
      });
  }

  const exitFocus = () => {
    setFocusIndex(-1);
    gsap.to(zoomContainerRef.current, {
      scale: 1,
      x: 0,
      y: 0,
      duration: 0.5,
      ease: "power2.out",
      onComplete: () => {
        gsap.set(zoomContainerRef.current, { clearProps: "transform" });
      }
    });
  };

  const enterFocus = (panelGlobalIndex: number) => {
    setFocusIndex(panelGlobalIndex);
    zoomToPanel(panelGlobalIndex);
  };

  const nextPanel = () => {
      enterFocus(focusIndex + 1);
  };

  const prevPanel = () => {
      if (focusIndex > 0) enterFocus(focusIndex - 1);
      else exitFocus();
  };

  const onFlip = (e: { data: number }) => {
      setCurrentPageIndex(e.data);
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Focus Mode Navigation
      if (focusIndex !== -1) {
          if (e.key === 'ArrowRight' || e.key === 'ArrowDown') nextPanel();
          else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') prevPanel();
          else if (e.key === 'Escape' || e.key === ' ') {
            e.preventDefault();
            exitFocus();
          }
          return;
      }

      // Page Navigation
      switch (e.key) {
        case ' ':
          e.preventDefault();
          // Optional: Space to flip next? Or just ignored if not focused.
          break;
        case 'ArrowRight':
          bookRef.current?.pageFlip().flipNext();
          break;
        case 'ArrowLeft':
          bookRef.current?.pageFlip().flipPrev();
          break;
        case 'ArrowDown':
           // Enter focus on the first visible panel
           enterFocus(currentPageIndex * PANELS_PER_PAGE); 
           break;
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [focusIndex, currentPageIndex]);

  return (
    <div className="h-screen w-screen flex flex-col items-center justify-between bg-[#2b2b2b] overflow-hidden relative">
      <div className="bg-grain opacity-30 absolute inset-0 pointer-events-none"></div>
      
      <div className="absolute inset-0 bg-[#3e2723] opacity-80 pointer-events-none" 
           style={{ backgroundImage: `repeating-linear-gradient(45deg, transparent, transparent 10px, rgba(0,0,0,0.1) 10px, rgba(0,0,0,0.1) 20px)` }}
      />

      {/* Header */}
      <div className="z-50 pt-4 pb-1 font-cinzel text-xl text-[#c5a059] drop-shadow-md shrink-0 select-none">
        ARCHIVE FILE
      </div>

      {/* Book Area */}
      {/* LOCKED CONTAINER SIZE */}
      <div className="flex-1 w-full flex items-center justify-center relative z-40 min-h-0 py-2 px-4">
        <div 
            ref={zoomContainerRef} 
            className="relative flex items-center justify-center transition-transform will-change-transform"
            style={{ 
              width: 'auto', 
              height: '98%', 
              maxHeight: '92vh', 
              aspectRatio: '3/2' // LOCKED 3:2 Spread Ratio
            }}
        >
            <HTMLFlipBook 
               width={600}  // 600x800 = 3:4 Page Ratio. 2 Pages = 6:4 = 3:2 Spread Ratio. PERFECT MATCH.
               height={800} 
               size="stretch"
               minWidth={300}
               maxWidth={1000}
               minHeight={400}
               maxHeight={1400}
               maxShadowOpacity={0.5}
               showCover={false} 
               mobileScrollSupport={true}
               className="shadow-[0_30px_60px_rgba(0,0,0,0.5)]" // Match previous shadow
               ref={bookRef}
               onFlip={onFlip}
               style={{}} 
               startPage={0} 
               drawShadow={true} 
               flippingTime={1000} 
               usePortrait={false} 
               startZIndex={0} 
               autoSize={true} 
               clickEventForward={true} 
               useMouseEvents={true} 
               swipeDistance={0} 
               showPageCorners={true} 
               disableFlipByClick={false}
            >
                {/* Generate Pages */}
                {Array.from({ length: TOTAL_PAGES }).map((_, i) => (
                    <Page key={i} number={i} />
                ))}
            </HTMLFlipBook>
        </div>
      </div>

      {/* Footer */}
      <div className="z-50 pb-4 pt-1 flex gap-8 text-[#f4e4bc]/60 font-courier text-[10px] tracking-widest shrink-0 select-none">
        <div className="flex items-center gap-2"><ArrowLeft size={12}/> PREV</div>
        <div className="flex items-center gap-2"><ArrowDown size={12}/> FOCUS</div>
        <div className="flex items-center gap-2"><ArrowUp size={12}/> / SPACE BACK</div>
        <div className="flex items-center gap-2">NEXT <ArrowRight size={12}/></div>
      </div>
    </div>
  );
}

// Page Component (must be forwardRef for react-pageflip)
const Page = forwardRef<HTMLDivElement, { number: number }>(({ number }, ref) => {
    const isEven = number % 2 === 0; // 0, 2, 4 are Left pages in 0-indexed no-cover mode
    const startPanel = 0; // Each page has 0-3 panel indices internally
    const panelIndices = [0, 1, 2, 3];

    return (
        <div ref={ref} className={`bg-[#f4e4bc] h-full w-full border-[#d4c5a0] overflow-hidden shadow-inner relative
            ${isEven ? 'border-r' : ''}
        `}>
            {/* Paper Texture */}
            <div className="absolute inset-0 bg-paper opacity-50 pointer-events-none" />
            
            {/* LOCKED PANEL SIZING: p-2 gap-2 */}
            <div className="h-full w-full p-2 grid grid-cols-2 grid-rows-2 gap-2">
                {panelIndices.map((panelIdx) => (
                     <Panel key={panelIdx} page={number} panel={panelIdx} />
                ))}
            </div>

            <div className="absolute bottom-2 left-1/2 -translate-x-1/2 text-[#1a1a1a]/50 font-mono text-xs">
                - {number + 1} -
            </div>
            
            {/* Spine Gradient Shadow */}
            <div className={`absolute top-0 bottom-0 ${isEven ? 'right-0' : 'left-0'} w-8 bg-gradient-to-${isEven ? 'l' : 'r'} from-black/10 to-transparent pointer-events-none`} />
        </div>
    );
});
Page.displayName = 'Page';

function Panel({ page, panel }: { page: number, panel: number }) {
  const globalIndex = page * 4 + panel;
  const imageFilename = MANGA_IMAGES[globalIndex];

  // Revised Panel: Centered Square
  return (
    <div className="relative w-full h-full flex items-center justify-center">
       <div className="relative border-2 border-[#1a1a1a] bg-white overflow-hidden shadow-sm aspect-square w-full max-h-full object-contain flex items-center justify-center">
            {/* Inner Content */}
            <div className="absolute inset-0 bg-white flex items-center justify-center overflow-hidden">
                {imageFilename ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img 
                        src={`/manga/${imageFilename}`} 
                        alt={`Manga panel ${globalIndex + 1}`}
                        className="w-full h-full object-cover"
                    />
                ) : (
                    <div className="w-full h-full bg-[#eee] flex items-center justify-center relative overflow-hidden grayscale-0 contrast-100">
                        <span className="text-2xl md:text-4xl text-gray-400 font-cinzel opacity-30">END</span>
                    </div>
                )}
            </div>
            
            <div className="absolute bottom-1 right-1 text-[#1a1a1a] text-[10px] font-sans opacity-50 bg-white/80 px-1 rounded">
                {globalIndex + 1}
            </div>
       </div>
    </div>
  );
}
