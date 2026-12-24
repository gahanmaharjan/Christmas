import {useCallback, useEffect, useRef, useState} from 'react';
import {Pause, PenLine, Play, RotateCcw, Volume2, VolumeX} from 'lucide-react';
import {ChristmasTree} from './components/ChristmasTree';
import {FinalWishModal} from './components/FinalWishModal';
import {MessageCard} from './components/MessageCard';
import {PersonalizeDrawer} from './components/PersonalizeDrawer';
import {SnowCanvas, type SparkleBurst} from './components/SnowCanvas';
import {
  clearSavedConfig,
  DEFAULT_CONFIG,
  type GreetingConfig,
  loadConfig,
  saveConfig,
} from './data/messages';
import {playFinaleChime, playNoteChime, playSparkleTap} from './utils/chimes';
import {christmasSong} from './utils/christmasSong';

const BACKDROP_IMAGE = '/src/assets/images/snowy_night_clearing_1798043152862.jpg';

export default function App() {
  const [config, setConfig] = useState<GreetingConfig>(() => loadConfig());
  const [backdropFailed, setBackdropFailed] = useState(false);

  const [unlockedIds, setUnlockedIds] = useState<number[]>([]);
  const [activeNoteIndex, setActiveNoteIndex] = useState<number | null>(null);
  const [isFinale, setIsFinale] = useState(false);
  const [showFinalModal, setShowFinalModal] = useState(false);
  const [showPersonalize, setShowPersonalize] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [isSongPlaying, setIsSongPlaying] = useState(false);
  const [burst, setBurst] = useState<SparkleBurst | null>(null);

  const burstCounterRef = useRef(0);
  const finaleTimerRef = useRef<number | null>(null);

  const triggerBurst = useCallback(
    (x: number, y: number, count = 30, color: SparkleBurst['color'] = 'gold') => {
      burstCounterRef.current += 1;
      setBurst({id: burstCounterRef.current, x, y, count, color});
    },
    [],
  );

  const handleToggleSong = useCallback(() => {
    if (isSongPlaying) {
      christmasSong.pause();
      setIsSongPlaying(false);
    } else {
      const started = christmasSong.start();
      if (started) setIsSongPlaying(true);
    }
  }, [isSongPlaying]);

  // Clean up pending finale timer and song playback on unmount
  useEffect(() => {
    return () => {
      if (finaleTimerRef.current) window.clearTimeout(finaleTimerRef.current);
      christmasSong.pause();
    };
  }, []);

  const launchFinale = useCallback(
    (originX?: number, originY?: number) => {
      const cx = originX ?? window.innerWidth / 2;
      const cy = originY ?? window.innerHeight * 0.28;

      setActiveNoteIndex(null);
      setUnlockedIds(config.notes.map((n) => n.id));
      setIsFinale(true);
      playFinaleChime(soundEnabled);

      // Cascading multi-point golden sparkle bursts around the tree & star
      triggerBurst(cx, cy, 52, 'star');
      window.setTimeout(() => {
        triggerBurst(window.innerWidth * 0.44, window.innerHeight * 0.46, 28, 'gold');
      }, 220);
      window.setTimeout(() => {
        triggerBurst(window.innerWidth * 0.56, window.innerHeight * 0.42, 28, 'ice');
      }, 420);

      // Let the user savor the entire tree lighting up & snow swirling before the wish unfolds
      if (finaleTimerRef.current) window.clearTimeout(finaleTimerRef.current);
      finaleTimerRef.current = window.setTimeout(() => {
        setShowFinalModal(true);
      }, 1150);
    },
    [config.notes, soundEnabled, triggerBurst],
  );

  const openNoteAt = useCallback(
    (index: number, x?: number, y?: number) => {
      const note = config.notes[index];
      if (!note) return;

      if (x !== undefined && y !== undefined) {
        triggerBurst(x, y, 28, 'gold');
      } else {
        triggerBurst(window.innerWidth / 2, window.innerHeight * 0.48, 26, 'gold');
      }

      setUnlockedIds((prev) => (prev.includes(note.id) ? prev : [...prev, note.id]));
      setActiveNoteIndex(index);
      playNoteChime(index, soundEnabled);
    },
    [config.notes, soundEnabled, triggerBurst],
  );

  const handleTreeClick = useCallback(
    (x: number, y: number) => {
      if (showPersonalize) return;

      // If finale is already lit, clicking the tree triggers sparkles & reopens the final wish
      if (isFinale) {
        triggerBurst(x, y, 32, 'star');
        playSparkleTap(soundEnabled);
        setShowFinalModal(true);
        return;
      }

      // Find the next unrevealed note in order
      const nextIndex = config.notes.findIndex((n) => !unlockedIds.includes(n.id));
      if (nextIndex === -1) {
        launchFinale(x, y);
        return;
      }

      openNoteAt(nextIndex, x, y);
    },
    [config.notes, isFinale, launchFinale, openNoteAt, showPersonalize, soundEnabled, triggerBurst, unlockedIds],
  );

  const handleOrnamentClick = useCallback(
    (index: number, x: number, y: number) => {
      if (showPersonalize) return;
      openNoteAt(index, x, y);
    },
    [openNoteAt, showPersonalize],
  );

  const handleStarClick = useCallback(
    (x: number, y: number) => {
      if (showPersonalize) return;
      const allFound = unlockedIds.length >= config.notes.length;
      if (isFinale || allFound) {
        launchFinale(x, y);
      } else {
        // Gentle shimmer nudge toward the tree notes
        triggerBurst(x, y, 24, 'star');
        playSparkleTap(soundEnabled);
        const nextIndex = config.notes.findIndex((n) => !unlockedIds.includes(n.id));
        if (nextIndex !== -1) openNoteAt(nextIndex, x, y);
      }
    },
    [config.notes, isFinale, launchFinale, openNoteAt, soundEnabled, showPersonalize, triggerBurst, unlockedIds],
  );

  const handleCardNext = useCallback(() => {
    if (activeNoteIndex === null) return;
    if (activeNoteIndex >= config.notes.length - 1) {
      launchFinale();
      return;
    }
    openNoteAt(activeNoteIndex + 1);
  }, [activeNoteIndex, config.notes.length, launchFinale, openNoteAt]);

  const handleCardPrev = useCallback(() => {
    if (activeNoteIndex === null || activeNoteIndex <= 0) return;
    openNoteAt(activeNoteIndex - 1);
  }, [activeNoteIndex, openNoteAt]);

  const handleReplay = useCallback(() => {
    if (finaleTimerRef.current) window.clearTimeout(finaleTimerRef.current);
    setShowFinalModal(false);
    setActiveNoteIndex(null);
    setIsFinale(false);
    setUnlockedIds([]);
    triggerBurst(window.innerWidth / 2, window.innerHeight * 0.45, 22, 'ice');
    playSparkleTap(soundEnabled);
  }, [soundEnabled, triggerBurst]);

  const handleSaveConfig = useCallback((next: GreetingConfig) => {
    setConfig(next);
    saveConfig(next);
  }, []);

  const handleResetConfig = useCallback(() => {
    setConfig(DEFAULT_CONFIG);
    clearSavedConfig();
  }, []);

  const unlockedCount = unlockedIds.length;
  const totalNotes = config.notes.length;
  const snowIntensity = isFinale ? 1 : Math.min(0.65, unlockedCount / totalNotes * 0.55);
  const activeNote = activeNoteIndex !== null ? config.notes[activeNoteIndex] : null;
  const cardOpen = activeNote !== null || showFinalModal;

  return (
    <div className="relative h-[100svh] w-full overflow-hidden bg-[#050b16] text-[#f5efe6]">
      {/* Layer 0: Atmospheric snowy winter clearing backdrop painting + resilient fallback */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          background:
            'radial-gradient(ellipse at 72% 20%, rgba(164, 192, 224, 0.24) 0%, rgba(14, 28, 52, 0) 42%), linear-gradient(180deg, #040914 0%, #091529 44%, #16263d 68%, #22354d 100%)',
        }}
      >
        {!backdropFailed && (
          <img
            src={BACKDROP_IMAGE}
            alt=""
            referrerPolicy="no-referrer"
            onError={() => setBackdropFailed(true)}
            className="h-full w-full object-cover object-center transition-all duration-1000"
            style={{
              opacity: isFinale ? 0.92 : 0.78,
              filter: isFinale ? 'brightness(1.06) saturate(1.08)' : 'brightness(0.88)',
            }}
          />
        )}

        {/* Measured night scrim so headlines and bottom whispers stay crisp everywhere */}
        <div
          className="absolute inset-0 transition-opacity duration-1000"
          style={{
            background: isFinale
              ? 'linear-gradient(180deg, rgba(5,11,22,0.5) 0%, rgba(5,11,22,0.12) 45%, rgba(5,11,22,0.56) 100%)'
              : 'linear-gradient(180deg, rgba(5,11,22,0.62) 0%, rgba(5,11,22,0.18) 46%, rgba(5,11,22,0.68) 100%)',
          }}
        />
      </div>

      {/* Layer 1: Live Snowfall, Twinkling Stars, Aurora Whisper & Sparkle Bursts */}
      <SnowCanvas intensity={snowIntensity} isFinale={isFinale} burst={burst} />

      {/* Layer 2: Discreet Top Bar with Play/Pause Christmas Song control at the very top */}
      <header className="relative z-20 mx-auto flex w-full max-w-[1440px] items-center justify-between gap-4 px-5 py-4 sm:gap-8 sm:px-10 sm:py-5">
        <span className="hidden truncate whitespace-nowrap text-sm font-medium tracking-wide text-amber-100/85 md:block">
          {config.recipientName ? `For ${config.recipientName}` : 'Winter Keepsake'}
        </span>

        {/* Center/Left Play-Pause Christmas Song control */}
        <button
          type="button"
          onClick={handleToggleSong}
          aria-pressed={isSongPlaying}
          aria-label={isSongPlaying ? 'Pause Christmas song' : 'Play Christmas song'}
          className="flex h-10 shrink-0 cursor-pointer items-center gap-2.5 whitespace-nowrap rounded-full border border-amber-200/28 bg-[#0b1629]/72 px-4 text-sm font-medium text-amber-50 backdrop-blur-md transition-colors duration-200 hover:border-amber-200/55 hover:bg-[#11223d]/82 focus-visible:outline-2 focus-visible:outline-amber-200/80"
        >
          {isSongPlaying ? (
            <Pause className="h-3.5 w-3.5 text-amber-200" />
          ) : (
            <Play className="h-3.5 w-3.5 fill-amber-200 text-amber-200" />
          )}
          <span>{isSongPlaying ? 'Pause song' : 'Play song'}</span>
          <span aria-hidden="true" className="hidden text-amber-200/45 sm:inline">
            ·
          </span>
          <span className="hidden text-xs font-normal text-amber-100/75 sm:inline">
            We Wish You a Merry Christmas
          </span>
        </button>

        <div className="flex shrink-0 items-center gap-3 text-sm sm:gap-5">
          {(unlockedCount > 0 || isFinale) && (
            <button
              type="button"
              onClick={handleReplay}
              className="flex h-10 cursor-pointer items-center gap-1.5 whitespace-nowrap text-amber-100/75 transition-colors duration-200 hover:text-amber-50 focus-visible:outline-2 focus-visible:outline-amber-200/70"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Replay</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setShowPersonalize(true)}
            className="flex h-10 cursor-pointer items-center gap-1.5 whitespace-nowrap text-amber-100/75 transition-colors duration-200 hover:text-amber-50 focus-visible:outline-2 focus-visible:outline-amber-200/70"
          >
            <PenLine className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Personalize</span>
          </button>

          <button
            type="button"
            onClick={() => setSoundEnabled((s) => !s)}
            aria-label={soundEnabled ? 'Mute chimes' : 'Enable chimes'}
            aria-pressed={soundEnabled}
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full text-amber-100/80 transition-colors duration-200 hover:bg-white/10 hover:text-amber-50 focus-visible:outline-2 focus-visible:outline-amber-200/70"
          >
            {soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
          </button>
        </div>
      </header>

      {/* Layer 3: Main Full-Viewport Snowy Stage */}
      <main className="relative z-20 flex h-[calc(100svh-80px)] w-full flex-col items-center justify-between px-6 pb-7 pt-2 sm:pb-9">
        {/* Opening First Message ("Merry Christmas! 🎄") */}
        <section
          className="flex flex-col items-center text-center transition-opacity duration-500"
          style={{opacity: cardOpen ? 0.16 : 1}}
        >
          <h1
            className={`font-display animate-greeting text-[clamp(2.45rem,5.4vw,4.35rem)] leading-[1.06] font-medium tracking-tight text-[#fffaf0] ${
              isFinale ? 'text-glow-finale' : 'text-glow-gold'
            }`}
            style={{textWrap: 'balance'}}
          >
            {config.openingGreeting}
          </h1>
          <p className="animate-greeting-delay mt-2.5 max-w-[46ch] text-sm tracking-wide text-[#e2e8f2]/85 sm:text-[15px]">
            {isFinale
              ? 'Wishing you a cozy, joyful holiday season!'
              : config.openingSubtitle}
          </p>
        </section>

        {/* Centerpiece Interactive Glowing Christmas Tree */}
        <div className="my-auto flex w-full max-w-[680px] flex-1 items-end justify-center pb-1">
          <ChristmasTree
            notes={config.notes}
            unlockedIds={unlockedIds}
            isFinale={isFinale}
            onTreeClick={handleTreeClick}
            onOrnamentClick={handleOrnamentClick}
            onStarClick={handleStarClick}
          />
        </div>

        {/* Quiet Bottom Interactive Prompt & Progress (unboxed, clean typography) */}
        <footer
          className="flex flex-col items-center gap-3 text-center transition-opacity duration-500"
          style={{opacity: cardOpen ? 0 : 1}}
        >
          {!isFinale ? (
            <>
              <button
                type="button"
                onClick={() =>
                  handleTreeClick(window.innerWidth / 2, window.innerHeight * 0.48)
                }
                className="animate-hint-breath h-11 cursor-pointer whitespace-nowrap px-4 text-sm font-medium tracking-wide text-amber-100/90 transition-colors duration-200 hover:text-amber-50 focus-visible:outline-2 focus-visible:outline-amber-200/70"
              >
                {unlockedCount === 0
                  ? 'Click the tree to reveal your first message'
                  : unlockedCount < totalNotes
                    ? `Click the tree for another surprise · ${unlockedCount} of ${totalNotes} lit`
                    : 'Click the star on top for your final wish'}
              </button>

              {/* Quiet tactile ornament dots for jumping straight to any note */}
              <div className="flex items-center gap-3" role="group" aria-label="Message progress">
                {config.notes.map((note, idx) => {
                  const unlocked = unlockedIds.includes(note.id);
                  return (
                    <button
                      key={note.id}
                      type="button"
                      onClick={() => openNoteAt(idx)}
                      aria-label={`Open message ${idx + 1}: ${note.label}`}
                      className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full transition-transform duration-200 hover:scale-125 focus-visible:outline-2 focus-visible:outline-amber-200/70"
                    >
                      <span
                        className="block rounded-full transition-all duration-500"
                        style={{
                          width: unlocked ? 10 : 7,
                          height: unlocked ? 10 : 7,
                          backgroundColor: unlocked
                            ? note.ornamentColor
                            : 'rgba(245, 239, 230, 0.28)',
                          boxShadow: unlocked
                            ? `0 0 12px ${note.ornamentColor}, 0 0 4px #ffe4a3`
                            : 'none',
                        }}
                      />
                    </button>
                  );
                })}
              </div>
            </>
          ) : (
            <button
              type="button"
              onClick={() => setShowFinalModal(true)}
              className="btn-gold h-11 cursor-pointer whitespace-nowrap rounded-full px-7 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-200"
            >
              Read final Christmas wish
            </button>
          )}
        </footer>
      </main>

      {/* Layer 4: Animated Message Card */}
      {activeNote && activeNoteIndex !== null && (
        <MessageCard
          note={activeNote}
          index={activeNoteIndex}
          total={totalNotes}
          isLastStep={activeNoteIndex === totalNotes - 1}
          onClose={() => setActiveNoteIndex(null)}
          onPrev={handleCardPrev}
          onNext={handleCardNext}
          canGoPrev={activeNoteIndex > 0}
        />
      )}

      {/* Layer 5: Final Surprise Wish Modal */}
      {showFinalModal && (
        <FinalWishModal
          config={config}
          onAdmireTree={() => setShowFinalModal(false)}
          onReplay={handleReplay}
          onPersonalize={() => {
            setShowFinalModal(false);
            setShowPersonalize(true);
          }}
        />
      )}

      {/* Layer 6: Personalize Drawer */}
      {showPersonalize && (
        <PersonalizeDrawer
          config={config}
          onSave={handleSaveConfig}
          onReset={handleResetConfig}
          onClose={() => setShowPersonalize(false)}
        />
      )}
    </div>
  );
}
