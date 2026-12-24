export interface TreeNote {
  id: number;
  label: string;
  title: string;
  body: string;
  ornamentColor: string;
}

export interface FinalWish {
  eyebrow: string;
  title: string;
  body: string;
  signOff: string;
  senderName: string;
}

export interface GreetingConfig {
  recipientName: string;
  openingGreeting: string;
  openingSubtitle: string;
  notes: TreeNote[];
  finalWish: FinalWish;
}

export const DEFAULT_CONFIG: GreetingConfig = {
  recipientName: 'A Special Friend',
  openingGreeting: 'Merry Christmas! 🎄',
  openingSubtitle: 'A little holiday surprise, just for you',
  notes: [
    {
      id: 1,
      label: 'First ornament',
      title: 'Really glad we started talking',
      body: 'Getting to know you lately has honestly been really cool. You are super easy to talk to, and chatting with you is always fun.',
      ornamentColor: '#b9444c',
    },
    {
      id: 2,
      label: 'Good vibes',
      title: 'Thanks for the laughs',
      body: 'Here is to the random conversations, the good jokes, and the chill energy you bring every time we talk. Hope you get to slow down and enjoy the holidays.',
      ornamentColor: '#d9a756',
    },
    {
      id: 3,
      label: 'New year ahead',
      title: 'Wishing you a great year',
      body: 'Hope the year coming up treats you really well—with plenty of fun plans, good memories, and everything you have been hoping for.',
      ornamentColor: '#4c8f78',
    },
  ],
  finalWish: {
    eyebrow: 'Final Christmas Wish',
    title: 'Have the very best Christmas!',
    body: 'So glad we crossed paths and started talking. Wishing you a cozy holiday full of good food, good company, and zero stress. Enjoy every bit of it!',
    signOff: 'Merry Christmas,',
    senderName: 'Gahan Raj Dangol',
  },
};

const STORAGE_KEY = 'quiet-christmas-wish-v3';

function utf8ToBase64(input: string): string {
  const bytes = new TextEncoder().encode(input);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function base64ToUtf8(input: string): string {
  const normalized = input.replace(/-/g, '+').replace(/_/g, '/');
  const padded = normalized + '='.repeat((4 - (normalized.length % 4)) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

function sanitizeConfig(raw: unknown): GreetingConfig | null {
  if (!raw || typeof raw !== 'object') return null;
  const candidate = raw as Partial<GreetingConfig>;
  if (!Array.isArray(candidate.notes) || candidate.notes.length !== DEFAULT_CONFIG.notes.length) {
    return null;
  }

  const notes: TreeNote[] = DEFAULT_CONFIG.notes.map((fallback, idx) => {
    const item = candidate.notes?.[idx] as Partial<TreeNote> | undefined;
    return {
      id: fallback.id,
      label: typeof item?.label === 'string' && item.label.trim() ? item.label.trim().slice(0, 40) : fallback.label,
      title: typeof item?.title === 'string' && item.title.trim() ? item.title.trim().slice(0, 90) : fallback.title,
      body: typeof item?.body === 'string' && item.body.trim() ? item.body.trim().slice(0, 520) : fallback.body,
      ornamentColor: fallback.ornamentColor,
    };
  });

  const wish = candidate.finalWish as Partial<FinalWish> | undefined;

  return {
    recipientName:
      typeof candidate.recipientName === 'string' && candidate.recipientName.trim()
        ? candidate.recipientName.trim().slice(0, 60)
        : DEFAULT_CONFIG.recipientName,
    openingGreeting:
      typeof candidate.openingGreeting === 'string' && candidate.openingGreeting.trim()
        ? candidate.openingGreeting.trim().slice(0, 60)
        : DEFAULT_CONFIG.openingGreeting,
    openingSubtitle:
      typeof candidate.openingSubtitle === 'string' && candidate.openingSubtitle.trim()
        ? candidate.openingSubtitle.trim().slice(0, 110)
        : DEFAULT_CONFIG.openingSubtitle,
    notes,
    finalWish: {
      eyebrow:
        typeof wish?.eyebrow === 'string' && wish.eyebrow.trim()
          ? wish.eyebrow.trim().slice(0, 50)
          : DEFAULT_CONFIG.finalWish.eyebrow,
      title:
        typeof wish?.title === 'string' && wish.title.trim()
          ? wish.title.trim().slice(0, 90)
          : DEFAULT_CONFIG.finalWish.title,
      body:
        typeof wish?.body === 'string' && wish.body.trim()
          ? wish.body.trim().slice(0, 680)
          : DEFAULT_CONFIG.finalWish.body,
      signOff:
        typeof wish?.signOff === 'string' && wish.signOff.trim()
          ? wish.signOff.trim().slice(0, 60)
          : DEFAULT_CONFIG.finalWish.signOff,
      senderName:
        typeof wish?.senderName === 'string' && wish.senderName.trim()
          ? wish.senderName.trim().slice(0, 60)
          : DEFAULT_CONFIG.finalWish.senderName,
    },
  };
}

export function loadConfig(): GreetingConfig {
  try {
    const hash = window.location.hash;
    if (hash.startsWith('#gift=')) {
      const encoded = hash.slice(6);
      const parsed = JSON.parse(base64ToUtf8(encoded));
      const clean = sanitizeConfig(parsed);
      if (clean) return clean;
    }
  } catch {
    // Ignore malformed hash links and fall back to localStorage / default.
  }

  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      const clean = sanitizeConfig(parsed);
      if (clean) return clean;
    }
  } catch {
    // Ignore storage read errors.
  }

  return DEFAULT_CONFIG;
}

export function saveConfig(config: GreetingConfig): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
  } catch {
    // Ignore quota errors cleanly.
  }
}

export function clearSavedConfig(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
    if (window.location.hash.startsWith('#gift=')) {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
  } catch {
    // Ignore storage/history errors.
  }
}

export function buildShareUrl(config: GreetingConfig): string {
  const compact = {
    recipientName: config.recipientName,
    openingGreeting: config.openingGreeting,
    openingSubtitle: config.openingSubtitle,
    notes: config.notes.map(({label, title, body}) => ({label, title, body})),
    finalWish: config.finalWish,
  };
  const encoded = utf8ToBase64(JSON.stringify(compact));
  return `${window.location.origin}${window.location.pathname}${window.location.search}#gift=${encoded}`;
}
