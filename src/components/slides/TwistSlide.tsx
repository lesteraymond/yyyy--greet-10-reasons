import { useState, type KeyboardEvent } from 'react';

export function TwistSlide() {
  const [revealed, setRevealed] = useState(false);

  const toggleTwist = () => {
    setRevealed((prev) => !prev);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      toggleTwist();
    }
  };

  return (
    <section className="slide">
      <h2 className="slide-heading">9. CRAZYYYYY 😭😭😭🙏🥀</h2>
      <div
        id="twistBox"
        className={`ppt-placeholder${revealed ? ' revealed' : ''}`}
        role="button"
        tabIndex={0}
        onClick={toggleTwist}
        onKeyDown={handleKeyDown}
      >
        {revealed
          ? 'just kidding, i forgot what to put here... but seriously date me?'
          : 'Click to reveal'}
      </div>
    </section>
  );
}
