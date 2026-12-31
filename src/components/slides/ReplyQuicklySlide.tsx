export function ReplyQuicklySlide() {
  return (
    <section className="slide slide-warm">
      <h2 className="slide-heading">3. I will reply quickly</h2>
      <p className="slide-sub">no seen and delivered</p>
      <div className="slide-row">
        <svg
          className="slide-svg"
          style={{ width: 'clamp(72px, 16vw, 128px)' }}
          viewBox="0 0 140 140"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-label="Fast reply"
        >
          <line x1="8" y1="40" x2="48" y2="40" stroke="#1B2A4A" strokeWidth="5.5" strokeLinecap="round" />
          <line x1="16" y1="70" x2="42" y2="70" stroke="#1B2A4A" strokeWidth="5.5" strokeLinecap="round" />
          <line x1="6" y1="100" x2="50" y2="100" stroke="#1B2A4A" strokeWidth="5.5" strokeLinecap="round" />
          <polygon
            points="88,12 52,74 82,74 68,128 118,60 86,60"
            fill="#C6973B"
            stroke="#1B2A4A"
            strokeWidth="4.5"
            strokeLinejoin="round"
          />
        </svg>
        <div className="chat-stack">
          <div className="chat-bubble incoming">you: &ldquo;hey&rdquo;</div>
          <div className="chat-bubble outgoing">
            me: &ldquo;YES HELLO&rdquo; <em>(0.1s)</em>
          </div>
        </div>
      </div>
    </section>
  );
}
