export function NeverCheatSlide() {
  return (
    <section className="slide">
      <h2 className="slide-heading">1. I never cheat</h2>
      <p className="slide-sub slide-pill-badge">Cheatig is bad</p>
      <div className="slide-row">
        <svg
          className="slide-svg"
          style={{ width: 'clamp(72px, 16vw, 138px)' }}
          viewBox="0 0 160 160"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-label="Angry no cheating face"
        >
          <circle cx="80" cy="80" r="60" fill="#C96A7A" stroke="#1B2A4A" strokeWidth="4.5" />
          <line x1="46" y1="54" x2="72" y2="66" stroke="#1B2A4A" strokeWidth="5.5" strokeLinecap="round" />
          <line x1="114" y1="54" x2="88" y2="66" stroke="#1B2A4A" strokeWidth="5.5" strokeLinecap="round" />
          <circle cx="60" cy="76" r="6" fill="#FFFFFF" stroke="#1B2A4A" strokeWidth="3" />
          <circle cx="100" cy="76" r="6" fill="#FFFFFF" stroke="#1B2A4A" strokeWidth="3" />
          <path d="M54 110 Q80 92 106 110" stroke="#1B2A4A" strokeWidth="4.5" strokeLinecap="round" fill="none" />
          <rect x="96" y="8" width="58" height="26" rx="8" fill="#FFFFFF" stroke="#C6973B" strokeWidth="2.5" />
          <text
            x="125"
            y="25"
            textAnchor="middle"
            fontFamily="Quicksand, sans-serif"
            fontWeight="700"
            fontSize="11"
            fill="#1B2A4A"
          >
            NO NO!
          </text>
        </svg>
        <svg
          className="slide-svg"
          style={{ width: 'clamp(80px, 18vw, 152px)' }}
          viewBox="0 0 160 160"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-label="No cheating sign"
        >
          <circle cx="80" cy="80" r="62" fill="#FFFFFF" stroke="#C96A7A" strokeWidth="13" />
          <line x1="36" y1="124" x2="124" y2="36" stroke="#C96A7A" strokeWidth="13" />
          <rect x="14" y="64" width="132" height="32" rx="6" fill="#FFFFFF" />
          <text
            x="80"
            y="87"
            textAnchor="middle"
            fontFamily="Quicksand, sans-serif"
            fontWeight="700"
            fontSize="21"
            fill="#1B2A4A"
          >
            CHEATING
          </text>
        </svg>
      </div>
    </section>
  );
}
