interface BottomBarProps {
  current: number;
  total: number;
  onPrev: () => void;
  onNext: () => void;
  onSelect: (index: number) => void;
  isFirst: boolean;
  isLast: boolean;
}

export function BottomBar({
  current,
  total,
  onPrev,
  onNext,
  onSelect,
  isFirst,
  isLast,
}: BottomBarProps) {
  return (
    <footer className="bottombar">
      <div className="dots-row" role="tablist" aria-label="Slides">
        {Array.from({ length: total }, (_, idx) => (
          <button
            key={idx}
            type="button"
            className={`dot-btn${idx === current ? ' active' : ''}`}
            onClick={() => onSelect(idx)}
            aria-label={`Go to slide ${idx + 1}`}
            aria-selected={idx === current}
            role="tab"
          />
        ))}
      </div>
      <div className="controls-row">
        <button
          type="button"
          className="nav-btn secondary"
          onClick={onPrev}
          disabled={isFirst}
        >
          Previous
        </button>
        <button
          type="button"
          className="nav-btn"
          onClick={onNext}
          disabled={isLast}
        >
          Next
        </button>
      </div>
      <span className="hint-text">Tap the slide, use arrow keys, or swipe</span>
    </footer>
  );
}
