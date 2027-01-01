import { useCallback, useEffect, useRef, useState } from 'react';
import { convert } from 'pptx2html';
import reasonsUrl from './assets/reasons.pptx';
import bgUrl from './assets/bg.ogg';
import { BottomBar } from './components/BottomBar.tsx';
import { HorizonBank } from './components/HorizonBank.tsx';
import { TopBar } from './components/TopBar.tsx';

const EMBED_CSS = `
:root { color-scheme: light dark !important; }
html, body {
  margin: 0 !important;
  width: 100% !important;
  height: 100% !important;
  background: transparent !important;
  overflow: hidden !important;
  color-scheme: light dark !important;
  forced-color-adjust: none !important;
  -webkit-text-size-adjust: none !important;
}
.pp-deck, .pp-stage, .pp-slide, .pp-bg {
  color-scheme: light dark !important;
  forced-color-adjust: none !important;
  filter: none !important;
}
.pp-deck.pp-deck-active { background: transparent !important; }
.pp-ui, .pp-progress { display: none !important; }
`;

const SLIDE_INTERVAL_SECONDS = 5;

interface EmbedPlayer {
  next: () => void;
  prev: () => void;
  goto: (index: number, opts?: Record<string, unknown>) => void;
  state: () => { slide: number; step: number; steps: number; running: boolean };
}

interface EmbedWindow extends Window {
  pptxPlayer?: EmbedPlayer;
}

function installClickZones(win: EmbedWindow) {
  const player = win.pptxPlayer;
  const doc = win.document as Document & { __clickZonesInstalled?: boolean };
  if (!player || !doc || doc.__clickZonesInstalled) {
    return;
  }
  doc.addEventListener(
    'click',
    (event: MouseEvent) => {
      if (event.button !== 0) {
        return;
      }
      const target = event.target as Element | null;
      if (
        target &&
        typeof target.closest === 'function' &&
        target.closest('.pp-ui, [data-slide], [data-jump], a[href], .pp-media, .pp-notes, .pp-blank')
      ) {
        return;
      }
      const deck = doc.querySelector('.pp-deck');
      if (!deck) {
        return;
      }
      const rect = deck.getBoundingClientRect();
      if (
        event.clientX < rect.left ||
        event.clientX > rect.right ||
        event.clientY < rect.top ||
        event.clientY > rect.bottom
      ) {
        return;
      }
      event.preventDefault();
      event.stopImmediatePropagation();
      event.stopPropagation();
      const state = player.state();
      if (event.clientX < rect.left + rect.width / 2) {
        if (state.step > 0) {
          player.prev();
        } else if (state.slide > 0) {
          player.goto(state.slide - 1);
        }
      } else {
        player.next();
      }
    },
    true
  );
  doc.__clickZonesInstalled = true;
}

export default function App() {
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const removeGestureFallbackRef = useRef<(() => void) | null>(null);
  const totalRef = useRef(0);
  const slideScheduleStartTimeRef = useRef(0);
  const lastSyncedSlideRef = useRef<number | null>(null);
  const isPresentationReadyRef = useRef(false);
  const [html, setHtml] = useState<string | null>(null);
  const [current, setCurrent] = useState(0);
  const [total, setTotal] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [isAudioPlaying, setIsAudioPlaying] = useState(false);
  const [showAudioStartPrompt, setShowAudioStartPrompt] = useState(false);
  const [isPresentationReady, setIsPresentationReady] = useState(false);
  const [presentationProgress, setPresentationProgress] = useState<number | null>(null);

  const attemptAudioPlayback = useCallback((audio: HTMLAudioElement) => {
    if (!isPresentationReadyRef.current) {
      return;
    }
    audio.play().then(() => {
      setShowAudioStartPrompt(false);
    }).catch((error: unknown) => {
      setShowAudioStartPrompt(true);
      if (!(error instanceof DOMException && error.name === 'NotAllowedError')) {
        console.error('Audio playback failed', error);
      }
    });
  }, []);

  useEffect(() => {
    const audio = new Audio(bgUrl);
    audio.loop = true;
    audio.preload = 'auto';
    audio.volume = 0.6;
    audioRef.current = audio;
    let started = false;
    let resumeWhenVisible = false;
    let presentationStarted = false;
    let slideSyncTimer: number | null = null;
    let lastAudioTime = 0;

    function syncPresentationToMusic() {
      const win = iframeRef.current?.contentWindow as EmbedWindow | null;
      const player = win?.pptxPlayer;
      const slideCount = totalRef.current;
      if (!player || !slideCount) {
        return;
      }

      const currentTime = audio.currentTime;
      const looped = currentTime + 0.5 < lastAudioTime;
      const state = player.state();

      if (!presentationStarted) {
        slideScheduleStartTimeRef.current = currentTime;
        lastSyncedSlideRef.current = 0;
        player.goto(0, { instant: true });
        presentationStarted = true;
      } else if (looped) {
        slideScheduleStartTimeRef.current = currentTime;
        lastSyncedSlideRef.current = 0;
        player.goto(0);
      } else {
        if (
          lastSyncedSlideRef.current !== null &&
          state.slide !== lastSyncedSlideRef.current
        ) {
          slideScheduleStartTimeRef.current =
            currentTime - state.slide * SLIDE_INTERVAL_SECONDS;
        }
        const elapsed = currentTime - slideScheduleStartTimeRef.current;
        const target = Math.floor(elapsed / SLIDE_INTERVAL_SECONDS) % slideCount;
        if (state.slide !== target) {
          player.goto(target);
        }
        lastSyncedSlideRef.current = target;
      }
      lastAudioTime = currentTime;
    }

    function startSlideSync() {
      if (slideSyncTimer !== null) {
        return;
      }
      syncPresentationToMusic();
      slideSyncTimer = window.setInterval(syncPresentationToMusic, 100);
    }

    function stopSlideSync() {
      if (slideSyncTimer !== null) {
        window.clearInterval(slideSyncTimer);
        slideSyncTimer = null;
      }
    }

    function removeGestureListeners() {
      window.removeEventListener('pointerdown', tryPlay);
      window.removeEventListener('keydown', tryPlay);
      window.removeEventListener('touchstart', tryPlay);
      window.removeEventListener('load', startPlayback);
      removeGestureFallbackRef.current = null;
    }

    function startPlayback() {
      if (started || !isPresentationReadyRef.current) {
        return;
      }
      attemptAudioPlayback(audio);
    }

    function stopPlayback() {
      audio.pause();
      removeGestureListeners();
    }

    function handleVisibilityChange() {
      if (document.visibilityState === 'hidden') {
        resumeWhenVisible = !audio.paused;
        stopPlayback();
      } else if (resumeWhenVisible) {
        resumeWhenVisible = false;
        attemptAudioPlayback(audio);
      }
    }

    function handlePageHide() {
      resumeWhenVisible = false;
      stopPlayback();
    }

    function tryPlay(event: Event) {
      if (!isPresentationReadyRef.current) {
        return;
      }
      const target = event.target as Element | null;
      if (
        target &&
        typeof target.closest === 'function' &&
        target.closest('[data-audio-toggle], [data-audio-start]')
      ) {
        return;
      }
      startPlayback();
    }

    const handlePlay = () => {
      started = true;
      removeGestureListeners();
      setIsAudioPlaying(true);
      setShowAudioStartPrompt(false);
      startSlideSync();
    };

    const handlePause = () => {
      setIsAudioPlaying(false);
      stopSlideSync();
    };

    audio.addEventListener('play', handlePlay);
    audio.addEventListener('pause', handlePause);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('pagehide', handlePageHide);
    window.addEventListener('pointerdown', tryPlay, { passive: true });
    window.addEventListener('keydown', tryPlay);
    window.addEventListener('touchstart', tryPlay, { passive: true });
    window.addEventListener('load', startPlayback, { once: true });
    removeGestureFallbackRef.current = removeGestureListeners;
    startPlayback();

    return () => {
      removeGestureListeners();
      stopSlideSync();
      audio.removeEventListener('play', handlePlay);
      audio.removeEventListener('pause', handlePause);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('pagehide', handlePageHide);
      audio.pause();
      audio.removeAttribute('src');
      audio.load();
      if (audioRef.current === audio) {
        audioRef.current = null;
      }
    };
  }, [attemptAudioPlayback]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const response = await fetch(reasonsUrl);
        if (!response.ok) {
          throw new Error(`Failed to load presentation (${response.status})`);
        }
        const contentLength = Number(response.headers.get('content-length'));
        const hasContentLength = Number.isFinite(contentLength) && contentLength > 0;
        setPresentationProgress(hasContentLength ? 0 : null);

        let bytes: Uint8Array;
        if (response.body) {
          const reader = response.body.getReader();
          const chunks: Uint8Array[] = [];
          let received = 0;
          while (true) {
            const { done, value } = await reader.read();
            if (done) {
              break;
            }
            if (!value) {
              continue;
            }
            chunks.push(value);
            received += value.byteLength;
            if (hasContentLength) {
              setPresentationProgress(
                Math.min(90, Math.round((received / contentLength) * 90))
              );
            }
          }
          bytes = new Uint8Array(received);
          let offset = 0;
          for (const chunk of chunks) {
            bytes.set(chunk, offset);
            offset += chunk.byteLength;
          }
        } else {
          bytes = new Uint8Array(await response.arrayBuffer());
        }

        setPresentationProgress(95);
        await new Promise<void>((resolve) => {
          window.requestAnimationFrame(() => resolve());
        });
        if (cancelled) {
          return;
        }
        const { html: documentHtml, presentation } = convert(bytes, {
          title: 'reasons.pptx',
          extraCss: EMBED_CSS,
        });
        if (cancelled) {
          return;
        }
        const protectedHtml = documentHtml.replace(
          /<head([^>]*)>/i,
          '<head$1><meta name="color-scheme" content="light dark" /><meta name="supported-color-schemes" content="light dark" />'
        );
        totalRef.current = presentation.slides.length;
        setTotal(presentation.slides.length);
        setHtml(protectedHtml);
        setError(null);
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : String(err));
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const getPlayer = useCallback((): EmbedPlayer | null => {
    const win = iframeRef.current?.contentWindow as EmbedWindow | null;
    if (win) {
      installClickZones(win);
    }
    return win?.pptxPlayer ?? null;
  }, []);

  const resetSlideSchedule = useCallback((player: EmbedPlayer) => {
    const audio = audioRef.current;
    if (!audio) {
      return;
    }
    const slide = player.state().slide;
    slideScheduleStartTimeRef.current =
      audio.currentTime - slide * SLIDE_INTERVAL_SECONDS;
    lastSyncedSlideRef.current = slide;
  }, []);

  const handleIframeLoad = useCallback(() => {
    const win = iframeRef.current?.contentWindow as EmbedWindow | null;
    if (win) {
      installClickZones(win);
    }
  }, []);

  useEffect(() => {
    if (!html) {
      return;
    }
    const timer = window.setInterval(() => {
      const player = getPlayer();
      if (!player) {
        return;
      }
      if (!isPresentationReadyRef.current) {
        isPresentationReadyRef.current = true;
        setIsPresentationReady(true);
        setPresentationProgress(100);
        const audio = audioRef.current;
        if (audio) {
          attemptAudioPlayback(audio);
        }
      }
      const state = player.state();
      if (typeof state.slide === 'number') {
        setCurrent(state.slide);
      }
    }, 100);
    return () => window.clearInterval(timer);
  }, [html, getPlayer, attemptAudioPlayback]);

  const goPrev = useCallback(() => {
    const player = getPlayer();
    if (!player) {
      return;
    }
    const state = player.state();
    if (state.step > 0) {
      player.prev();
      resetSlideSchedule(player);
      return;
    }
    const order = state.slide;
    if (order > 0) {
      player.goto(order - 1);
    }
    resetSlideSchedule(player);
  }, [getPlayer, resetSlideSchedule]);

  const goNext = useCallback(() => {
    const player = getPlayer();
    if (!player) {
      return;
    }
    player.next();
    resetSlideSchedule(player);
  }, [getPlayer, resetSlideSchedule]);

  const goTo = useCallback(
    (index: number) => {
      const player = getPlayer();
      if (!player) {
        return;
      }
      player.goto(index);
      resetSlideSchedule(player);
    },
    [getPlayer, resetSlideSchedule]
  );

  useEffect(() => {
    if (!html) {
      return;
    }
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT|BUTTON)$/.test(target.tagName))
      ) {
        return;
      }
      if (event.key === 'ArrowRight' || event.key === 'PageDown' || event.key === ' ') {
        event.preventDefault();
        goNext();
      } else if (event.key === 'ArrowLeft' || event.key === 'PageUp') {
        event.preventDefault();
        goPrev();
      } else if (event.key === 'Home') {
        event.preventDefault();
        goTo(0);
      } else if (event.key === 'End') {
        event.preventDefault();
        goTo(Math.max(0, total - 1));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [html, total, goNext, goPrev, goTo]);

  const toggleAudio = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) {
      return;
    }
    if (audio.paused) {
      attemptAudioPlayback(audio);
    } else {
      audio.pause();
      removeGestureFallbackRef.current?.();
    }
  }, [attemptAudioPlayback]);

  const replayPresentation = useCallback(() => {
    const audio = audioRef.current;
    const player = getPlayer();
    slideScheduleStartTimeRef.current = 0;
    lastSyncedSlideRef.current = 0;
    player?.goto(0, { instant: true });

    if (audio) {
      if (audio.currentTime !== 0) {
        audio.currentTime = 0;
      }
      if (audio.paused) {
        attemptAudioPlayback(audio);
      }
    }
  }, [attemptAudioPlayback, getPlayer]);

  const handleDownload = useCallback(() => {
    const link = document.createElement('a');
    link.href = reasonsUrl;
    link.download = 'reasons.pptx';
    document.body.appendChild(link);
    link.click();
    link.remove();
  }, []);

  return (
    <>
      <HorizonBank />
      <div className="viewer">
        <TopBar
          current={current}
          total={total}
          isAudioPlaying={isAudioPlaying}
          isAudioReady={isPresentationReady}
          onToggleAudio={toggleAudio}
          onReplay={replayPresentation}
          onDownload={handleDownload}
        />
        <main className="stage">
          <div className="slide-frame">
            {error ? (
              <div className="viewer-error" role="alert">
                {error}
              </div>
            ) : html ? (
              <iframe
                ref={iframeRef}
                className="pptx-embed"
                title="reasons.pptx"
                srcDoc={html}
                onLoad={handleIframeLoad}
              />
            ) : null}
          </div>
        </main>
        <BottomBar
          current={current}
          total={total}
          onPrev={goPrev}
          onNext={goNext}
          onSelect={goTo}
          isFirst={current === 0}
          isLast={total === 0 || current >= total - 1}
        />
      </div>
      {!isPresentationReady && !error && (
        <div
          className="presentation-loading-overlay"
          role="status"
          aria-live="polite"
        >
          <div className="presentation-loading-card">
            <div className="presentation-loading-label">
              <span>Loading presentation</span>
              {presentationProgress !== null && <span>{presentationProgress}%</span>}
            </div>
            <div
              className="presentation-progress-track"
              role="progressbar"
              aria-label="Presentation loading progress"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={presentationProgress ?? undefined}
            >
              <span
                className={`presentation-progress-bar${presentationProgress === null ? ' indeterminate' : ''}`}
                style={
                  presentationProgress === null
                    ? undefined
                    : { width: `${presentationProgress}%` }
                }
              />
            </div>
          </div>
        </div>
      )}
      {showAudioStartPrompt && isPresentationReady && (
        <button
          type="button"
          className="audio-start-overlay"
          data-audio-start
          aria-label="Start music and presentation"
          onClick={() => {
            const audio = audioRef.current;
            if (audio) {
              attemptAudioPlayback(audio);
            }
          }}
        >
          <span>Tap to start</span>
        </button>
      )}
    </>
  );
}
