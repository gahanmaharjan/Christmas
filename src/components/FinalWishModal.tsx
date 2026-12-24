import {useEffect} from 'react';
import {PenLine, RotateCcw, X} from 'lucide-react';
import type {GreetingConfig} from '../data/messages';

interface FinalWishModalProps {
  config: GreetingConfig;
  onAdmireTree: () => void;
  onReplay: () => void;
  onPersonalize: () => void;
}

export function FinalWishModal({
  config,
  onAdmireTree,
  onReplay,
  onPersonalize,
}: FinalWishModalProps) {
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onAdmireTree();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onAdmireTree]);

  return (
    <div
      className="fixed inset-0 z-30 flex items-center justify-center p-5 sm:p-8"
      role="dialog"
      aria-modal="true"
      aria-labelledby="final-wish-title"
    >
      {/* Lighter veil so the fully illuminated Christmas tree and falling snow shine right behind */}
      <button
        type="button"
        onClick={onAdmireTree}
        aria-label="Hide wish to admire the tree"
        className="absolute inset-0 cursor-pointer bg-[#050b16]/30 backdrop-blur-[1.5px] transition-opacity duration-500"
      />

      <article className="keepsake-surface-finale animate-card-rise relative z-10 w-full max-w-[540px] rounded-2xl p-8 text-center sm:p-11">
        <button
          type="button"
          onClick={onAdmireTree}
          aria-label="Close wish"
          className="absolute right-4 top-4 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full text-amber-100/70 transition-colors duration-200 hover:bg-white/8 hover:text-amber-100 focus-visible:outline-2 focus-visible:outline-amber-200/70"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Radiant star crest */}
        <svg
          viewBox="0 0 120 28"
          className="mx-auto mb-4 h-7 w-28 text-amber-200"
          aria-hidden="true"
        >
          <line x1="8" y1="14" x2="42" y2="14" stroke="currentColor" strokeWidth="0.8" opacity="0.45" />
          <line x1="78" y1="14" x2="112" y2="14" stroke="currentColor" strokeWidth="0.8" opacity="0.45" />
          <path
            d="M60 1 L63.5 10.2 L73 8 L66.2 14 L73 20 L63.5 17.8 L60 27 L56.5 17.8 L47 20 L53.8 14 L47 8 L56.5 10.2 Z"
            fill="currentColor"
          />
        </svg>

        <p className="mb-3 text-xs tracking-wide text-amber-200/80">
          {config.finalWish.eyebrow}
          {config.recipientName ? (
            <>
              <span aria-hidden="true" className="mx-2 text-amber-200/40">
                ·
              </span>
              <span>For {config.recipientName}</span>
            </>
          ) : null}
        </p>

        <h2
          id="final-wish-title"
          className="font-display text-glow-gold mb-6 text-[clamp(2.15rem,4.4vw,3rem)] leading-[1.08] font-medium text-[#fff9ed]"
          style={{textWrap: 'balance'}}
        >
          {config.finalWish.title}
        </h2>

        <p className="mx-auto mb-7 max-w-[44ch] text-[15.5px] leading-[1.78] text-[#e4e9f2]/92">
          {config.finalWish.body}
        </p>

        <div className="mb-9">
          <p className="text-sm text-amber-100/75">{config.finalWish.signOff}</p>
          <p className="font-display mt-1 text-2xl italic text-[#f6d992]">
            {config.finalWish.senderName}
          </p>
        </div>

        {/* Clean action row */}
        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={onAdmireTree}
            className="btn-gold h-11 shrink-0 cursor-pointer whitespace-nowrap rounded-full px-6 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-200"
          >
            Admire the tree
          </button>

          <button
            type="button"
            onClick={onReplay}
            className="flex h-11 shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap rounded-full border border-white/15 px-5 text-sm font-medium text-[#e9edf5]/90 transition-colors duration-200 hover:border-amber-200/40 hover:text-white focus-visible:outline-2 focus-visible:outline-amber-200/70"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Replay</span>
          </button>

          <button
            type="button"
            onClick={onPersonalize}
            className="flex h-11 shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap rounded-full border border-white/15 px-5 text-sm font-medium text-[#e9edf5]/90 transition-colors duration-200 hover:border-amber-200/40 hover:text-white focus-visible:outline-2 focus-visible:outline-amber-200/70"
          >
            <PenLine className="h-3.5 w-3.5" />
            <span>Personalize</span>
          </button>
        </div>
      </article>
    </div>
  );
}
