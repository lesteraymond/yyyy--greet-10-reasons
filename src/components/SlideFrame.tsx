import { useRef, type MouseEvent, type ReactNode, type TouchEvent } from 'react';

interface SlideFrameProps {
  onPrev: () => void;
  onNext: () => void;
  children: ReactNode;
}

export function SlideFrame({ onPrev, onNext, children }: SlideFrameProps) {
  const touchStart = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  const handleClick = (e: MouseEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement;
    if (target.closest('#twistBox')) return;
    onNext();
  };

  const handleTouchStart = (e: TouchEvent<HTMLDivElement>) => {
    const touch = e.changedTouches[0];
    if (!touch) return;
    touchStart.current = { x: touch.clientX, y: touch.clientY };
  };

  const handleTouchEnd = (e: TouchEvent<HTMLDivElement>) => {
    const touch = e.changedTouches[0];
    if (!touch) return;
    const dx = touch.clientX - touchStart.current.x;
    const dy = touch.clientY - touchStart.current.y;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) {
      if (dx < 0) onNext();
      else onPrev();
    }
  };

  return (
    <main className="stage">
      <div
        className="slide-frame"
        title="Click right side or press arrow keys to advance"
        onClick={handleClick}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        {children}
      </div>
    </main>
  );
}
