import {useEffect, useState} from 'react';
import {Check, Copy, RotateCcw, X} from 'lucide-react';
import {
  buildShareUrl,
  DEFAULT_CONFIG,
  type GreetingConfig,
} from '../data/messages';

interface PersonalizeDrawerProps {
  config: GreetingConfig;
  onSave: (next: GreetingConfig) => void;
  onReset: () => void;
  onClose: () => void;
}

export function PersonalizeDrawer({
  config,
  onSave,
  onReset,
  onClose,
}: PersonalizeDrawerProps) {
  const [draft, setDraft] = useState<GreetingConfig>(config);
  const [copied, setCopied] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    setDraft(config);
  }, [config]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  const updateNote = (index: number, field: 'label' | 'title' | 'body', value: string) => {
    setDraft((prev) => ({
      ...prev,
      notes: prev.notes.map((n, i) => (i === index ? {...n, [field]: value} : n)),
    }));
  };

  const handleSave = () => {
    onSave(draft);
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 1800);
  };

  const handleCopyShareLink = async () => {
    onSave(draft);
    const url = buildShareUrl(draft);
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      // Fallback: update URL hash silently so user can copy from address bar
      window.history.replaceState(null, '', url.slice(url.indexOf('#')));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    }
  };

  const handleReset = () => {
    setDraft(DEFAULT_CONFIG);
    onReset();
  };

  const inputClass =
    'w-full rounded-lg border border-white/12 bg-white/[0.04] px-3.5 py-2.5 text-sm text-[#f5efe6] placeholder:text-slate-400/60 transition-colors focus:border-amber-200/50 focus:bg-white/[0.06] focus:outline-none';

  return (
    <div
      className="fixed inset-0 z-40 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="personalize-heading"
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Close personalization drawer"
        className="absolute inset-0 cursor-pointer bg-black/50 backdrop-blur-[2px]"
      />

      <aside className="relative z-10 flex h-full w-full max-w-[460px] flex-col border-l border-amber-200/18 bg-[#081224]/96 shadow-2xl backdrop-blur-xl">
        <div className="flex items-center justify-between border-b border-white/10 px-6 py-5">
          <div>
            <h2
              id="personalize-heading"
              className="font-display text-2xl font-medium text-[#fbf5ea]"
            >
              Personalize your gift
            </h2>
            <p className="mt-0.5 text-xs text-amber-100/60">
              Tailor the notes, then copy a link to send to them.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full text-amber-100/70 transition-colors hover:bg-white/8 hover:text-amber-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="drawer-scroll flex-1 space-y-8 overflow-y-auto px-6 py-6">
          {/* Opening Section */}
          <section className="space-y-4">
            <h3 className="text-xs font-semibold tracking-wide text-amber-200/80">
              Opening screen
            </h3>

            <div>
              <label htmlFor="recipient-name" className="mb-1.5 block text-xs text-[#cfd8e6]/80">
                Who is this for?
              </label>
              <input
                id="recipient-name"
                type="text"
                maxLength={60}
                value={draft.recipientName}
                onChange={(e) => setDraft({...draft, recipientName: e.target.value})}
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="opening-greeting" className="mb-1.5 block text-xs text-[#cfd8e6]/80">
                First message
              </label>
              <input
                id="opening-greeting"
                type="text"
                maxLength={60}
                value={draft.openingGreeting}
                onChange={(e) => setDraft({...draft, openingGreeting: e.target.value})}
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="opening-subtitle" className="mb-1.5 block text-xs text-[#cfd8e6]/80">
                Subtitle line
              </label>
              <input
                id="opening-subtitle"
                type="text"
                maxLength={110}
                value={draft.openingSubtitle}
                onChange={(e) => setDraft({...draft, openingSubtitle: e.target.value})}
                className={inputClass}
              />
            </div>
          </section>

          <hr className="border-white/8" />

          {/* 6 Tree Messages */}
          <section className="space-y-6">
            <h3 className="text-xs font-semibold tracking-wide text-amber-200/80">
              Messages inside the tree
            </h3>

            {draft.notes.map((note, idx) => (
              <div key={note.id} className="space-y-2.5 pb-4 border-b border-white/6 last:border-b-0 last:pb-0">
                <div className="flex items-center gap-2 text-xs text-amber-100/75 tabular-nums">
                  <span
                    className="inline-block h-2.5 w-2.5 rounded-full"
                    style={{backgroundColor: note.ornamentColor}}
                    aria-hidden="true"
                  />
                  <span>Message {idx + 1}</span>
                </div>
                <input
                  type="text"
                  maxLength={90}
                  aria-label={`Message ${idx + 1} title`}
                  value={note.title}
                  onChange={(e) => updateNote(idx, 'title', e.target.value)}
                  className={inputClass}
                  placeholder="Card headline"
                />
                <textarea
                  rows={3}
                  maxLength={520}
                  aria-label={`Message ${idx + 1} body`}
                  value={note.body}
                  onChange={(e) => updateNote(idx, 'body', e.target.value)}
                  className={`${inputClass} resize-none leading-relaxed`}
                  placeholder="Write a friendly note..."
                />
              </div>
            ))}
          </section>

          <hr className="border-white/8" />

          {/* Final Christmas Wish */}
          <section className="space-y-4">
            <h3 className="text-xs font-semibold tracking-wide text-amber-200/80">
              Final Christmas wish
            </h3>

            <div>
              <label htmlFor="final-title" className="mb-1.5 block text-xs text-[#cfd8e6]/80">
                Wish headline
              </label>
              <input
                id="final-title"
                type="text"
                maxLength={90}
                value={draft.finalWish.title}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    finalWish: {...draft.finalWish, title: e.target.value},
                  })
                }
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="final-body" className="mb-1.5 block text-xs text-[#cfd8e6]/80">
                Wish message
              </label>
              <textarea
                id="final-body"
                rows={4}
                maxLength={680}
                value={draft.finalWish.body}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    finalWish: {...draft.finalWish, body: e.target.value},
                  })
                }
                className={`${inputClass} resize-none leading-relaxed`}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="sign-off" className="mb-1.5 block text-xs text-[#cfd8e6]/80">
                  Closing line
                </label>
                <input
                  id="sign-off"
                  type="text"
                  maxLength={60}
                  value={draft.finalWish.signOff}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      finalWish: {...draft.finalWish, signOff: e.target.value},
                    })
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="sender-name" className="mb-1.5 block text-xs text-[#cfd8e6]/80">
                  From
                </label>
                <input
                  id="sender-name"
                  type="text"
                  maxLength={60}
                  value={draft.finalWish.senderName}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      finalWish: {...draft.finalWish, senderName: e.target.value},
                    })
                  }
                  className={inputClass}
                />
              </div>
            </div>
          </section>
        </div>

        {/* Sticky footer actions */}
        <div className="flex flex-col gap-3 border-t border-white/10 bg-[#071020] px-6 py-4">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={handleCopyShareLink}
              className="btn-gold flex h-11 flex-1 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-full px-5 text-sm font-semibold"
            >
              {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              <span>{copied ? 'Link copied' : 'Copy share link'}</span>
            </button>

            <button
              type="button"
              onClick={handleSave}
              className="flex h-11 shrink-0 cursor-pointer items-center justify-center whitespace-nowrap rounded-full border border-white/15 px-5 text-sm font-medium text-[#f5efe6] transition-colors hover:border-amber-200/40"
            >
              {savedNotice ? 'Saved' : 'Save'}
            </button>
          </div>

          <button
            type="button"
            onClick={handleReset}
            className="mx-auto flex h-8 cursor-pointer items-center gap-1.5 text-xs text-slate-300/70 transition-colors hover:text-amber-100"
          >
            <RotateCcw className="h-3 w-3" />
            <span>Reset to default notes</span>
          </button>
        </div>
      </aside>
    </div>
  );
}
