export function CoolSlide() {
  return (
    <section className="slide">
      <h2 className="slide-heading">5. I&rsquo;m cool</h2>
      <p className="slide-sub">Super cool</p>
      <svg
        className="slide-svg"
        viewBox="0 0 200 140"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-label="Cool sunglasses face"
      >
        <circle cx="100" cy="70" r="54" fill="#EAD196" stroke="#1B2A4A" strokeWidth="4.5" />
        <rect x="52" y="50" width="42" height="24" rx="6" fill="#1B2A4A" />
        <rect x="106" y="50" width="42" height="24" rx="6" fill="#1B2A4A" />
        <line x1="94" y1="58" x2="106" y2="58" stroke="#1B2A4A" strokeWidth="5" />
        <path d="M72 96 Q100 112 128 96" stroke="#1B2A4A" strokeWidth="4.5" strokeLinecap="round" fill="none" />
      </svg>
    </section>
  );
}
