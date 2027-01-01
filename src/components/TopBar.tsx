interface TopBarProps {
  current: number;
  total: number;
  isAudioPlaying: boolean;
  isAudioReady: boolean;
  onToggleAudio: () => void;
  onReplay: () => void;
  onDownload: () => void;
}

export function TopBar({
  current,
  total,
  isAudioPlaying,
  isAudioReady,
  onToggleAudio,
  onReplay,
  onDownload,
}: TopBarProps) {
  return (
    <header className="topbar">
      <div className="topbar-actions">
        <button
          type="button"
          className="audio-btn"
          onClick={onToggleAudio}
          disabled={!isAudioReady}
          aria-pressed={isAudioPlaying}
          aria-label={isAudioPlaying ? 'Pause music' : 'Play music'}
          title={isAudioPlaying ? 'Pause music' : 'Play music'}
          data-audio-toggle
        >
          {isAudioPlaying ? (
            <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
              <rect x="7" y="5" width="3.5" height="14" rx="1" fill="currentColor" />
              <rect x="13.5" y="5" width="3.5" height="14" rx="1" fill="currentColor" />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
              <path d="M8 5.5v13l11-6.5-11-6.5Z" fill="currentColor" />
            </svg>
          )}
          <span>Music</span>
        </button>
        <button
          type="button"
          className="download-btn"
          onClick={onReplay}
          disabled={!isAudioReady}
          aria-label="Play again from the first slide"
        >
          Play again
        </button>
        <button
          type="button"
          className="download-btn download-file-btn"
          onClick={onDownload}
          aria-label="Download presentation as a PowerPoint file"
        >
          <span className="download-label-full">Download .pptx</span>
          <span className="download-label-compact">Download</span>
        </button>
        <div className="slide-count">
          <span className="slide-count-full">
            {total > 0 ? `Slide ${current + 1} of ${total}` : 'Loading...'}
          </span>
          <span className="slide-count-compact">
            {total > 0 ? `Slide ${current + 1}/${total}` : 'Slide...'}
          </span>
        </div>
      </div>
    </header>
  );
}
