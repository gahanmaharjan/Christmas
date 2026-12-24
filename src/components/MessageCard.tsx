import {useEffect} from 'react';
import {ChevronLeft, ChevronRight, X} from 'lucide-react';
import type {TreeNote} from '../data/messages';

interface MessageCardProps {
  note: TreeNote;
  index: number;
  total: number;
  isLastStep: boolean;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
  canGoPrev: boolean;
}

export function MessageCard({
  note,
  index,
  total,
  isLastStep,
  onClose,
  onPrev,
  onNext,
  canGoPrev,
}: MessageCardProps) {
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') onNext();
      if (e.key === 'ArrowLeft' && canGoPrev) onPrev();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose, onNext, onPrev, canGoPrev]);

  return (
    <div
      className="fixed inset-0 z-30 flex items-center justify-center p-5 sm:p-8"
      role="dialog"
      aria-modal="true"
      aria-labelledby={`note-title-${note.id}`}
    >
      {/* Gentle backdrop veil that lets the glowing tree breathe behind */}
      <button
        type="button"
        onClick={onClose}
        aria-label="Close message card"
        className="absolute inset-0 cursor-pointer bg-[#040914]/45 backdrop-blur-[2px] transition-opacity duration-300"
      />

      {/* Animated keepsake card — single elevation surface, zero nested boxes */}
      <article
        key={note.id}
        className="keepsake-surface animate-card-rise relative z-10 w-full max-w-[460px] rounded-2xl p-8 text-center sm:p-10"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close note"
          className="absolute right-4 top-4 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full text-amber-100/65 transition-colors duration-200 hover:bg-white/8 hover:text-amber-100 focus-visible:outline-2 focus-visible:outline-amber-200/70"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Quiet pine sprig divider ornament */}
        <svg
          viewBox="0 0 120 20"
          className="mx-auto mb-5 h-5 w-28 text-amber-200/70"
          aria-hidden="true"
        >
          <line x1="12" y1="10" x2="48" y2="10" stroke="currentColor" strokeWidth="0.8" opacity="0.5" />
          <line x1="72" y1="10" x2="108" y2="10" stroke="currentColor" strokeWidth="0.8" opacity="0.5" />
          <path
            d="M60 2 L62.2 7.8 L68 10 L62.2 12.2 L60 18 L57.8 12.2 L52 10 L57.8 7.8 Z"
            fill="currentColor"
          />
          <circle cx="44" cy="10" r="1.4" fill="currentColor" opacity="0.7" />
          <circle cx="76" cy="10" r="1.4" fill="currentColor" opacity="0.7" />
        </svg>

        {/* Clean unboxed ordinal metadata */}
        <p className="mb-3 text-xs tracking-wide text-amber-200/75 tabular-nums">
          <span>
            Note {index + 1} of {total}
          </span>
          <span aria-hidden="true" className="mx-2 text-amber-200/40">
            ·
          </span>
          <span>{note.label}</span>
        </p>

        {/* Serif Title */}
        <h2
          id={`note-title-${note.id}`}
          className="font-display mb-5 text-[clamp(1.9rem,3.6vw,2.45rem)] leading-[1.12] font-medium text-[#fbf5ea]"
          style={{textWrap: 'balance'}}
        >
          {note.title}
        </h2>

        {/* Tender body message */}
        <p className="mx-auto mb-8 max-w-[38ch] text-[15px] leading-[1.72] text-[#dce3ef]/90">
          {note.body}
        </p>

        {/* Subtle progress pips */}
        <div className="mb-7 flex items-center justify-center gap-2" aria-hidden="true">
          {Array.from({length: total}).map((_, i) => (
            <span
              key={i}
              className="h-1.5 rounded-full transition-all duration-500"
              style={{
                width: i === index ? 20 : 6,
                backgroundColor:
                  i === index
                    ? '#f0c97a'
                    : i < index
                      ? 'rgba(240, 201, 122, 0.55)'
                      : 'rgba(255, 255, 255, 0.2)',
              }}
            />
          ))}
        </div>

        {/* Clean single-line action row */}
        <div className="flex items-center justify-center gap-3">
          {canGoPrev && (
            <button
              type="button"
              onClick={onPrev}
              aria-label="Previous note"
              className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/14 text-amber-50/80 transition-colors duration-200 hover:border-amber-200/40 hover:text-amber-50 focus-visible:outline-2 focus-visible:outline-amber-200/70"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
          )}

          <button
            type="button"
            onClick={onClose}
            className="h-11 shrink-0 cursor-pointer whitespace-nowrap rounded-full border border-white/14 px-5 text-sm font-medium text-[#e9edf5]/90 transition-colors duration-200 hover:border-amber-200/35 hover:text-white focus-visible:outline-2 focus-visible:outline-amber-200/70"
          >
            Back to tree
          </button>

          <button
            type="button"
            onClick={onNext}
            className="btn-gold flex h-11 shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full px-6 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-200"
          >
            <span>{isLastStep ? 'Light the star' : 'Next message'}</span>
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </article>
    </div>
  );
}
