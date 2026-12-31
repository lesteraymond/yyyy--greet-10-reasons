export function TitleSlide() {
  return (
    <section className="slide slide-warm">
      <div className="slide-row">
        <div style={{ textAlign: 'left', maxWidth: '60%' }}>
          <p className="slide-kicker">A tiny presentation</p>
          <h1 className="title-main">9 reasons why you should date me</h1>
          <p className="title-sub">(#9 is CRAZYYYYY 😭😭😭🙏🥀)</p>
        </div>
        <svg
          className="slide-svg"
          viewBox="0 0 180 180"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-label="Giving a heart"
        >
          <circle cx="96" cy="80" r="56" fill="#EAD196" stroke="#1B2A4A" strokeWidth="4.5" />
          <circle cx="78" cy="70" r="6" fill="#1B2A4A" />
          <circle cx="114" cy="70" r="6" fill="#1B2A4A" />
          <path d="M78 96 Q96 112 114 96" stroke="#1B2A4A" strokeWidth="4.5" strokeLinecap="round" fill="none" />
          <path
            d="M52 154 C52 154 20 132 20 112 C20 100 30 92 40 92 C46 92 50 96 52 100 C54 96 58 92 64 92 C74 92 84 100 84 112 C84 132 52 154 52 154 Z"
            fill="#C96A7A"
            stroke="#1B2A4A"
            strokeWidth="4"
          />
        </svg>
      </div>
    </section>
  );
}
