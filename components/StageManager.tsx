'use client';

import { useDemoStore } from '@/store/useDemoStore';
import TargetLock from './stages/TargetLock';
import HyperReel from './stages/HyperReel';
import InkAlchemy from './stages/InkAlchemy';
import BookDrop from './stages/BookDrop';
import Reader from './stages/Reader';

export default function StageManager() {
  const stage = useDemoStore((state) => state.stage);

  return (
    <main className="w-screen h-screen relative overflow-hidden bg-[#1a1a1a]">
      {/* Global Effects */}
      <div className="bg-grain"></div>
      <div className="bg-vignette"></div>

      {stage === 'LOCK' && <TargetLock />}
      {stage === 'REEL' && <HyperReel />}
      {stage === 'ALCHEMY' && <InkAlchemy />}
      {stage === 'DROP' && <BookDrop />}
      {stage === 'READER' && <Reader />}
    </main>
  );
}