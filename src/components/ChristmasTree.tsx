import type {MouseEvent} from 'react';
import type {TreeNote} from '../data/messages';

interface ChristmasTreeProps {
  notes: TreeNote[];
  unlockedIds: number[];
  isFinale: boolean;
  onTreeClick: (x: number, y: number) => void;
  onOrnamentClick: (noteIndex: number, x: number, y: number) => void;
  onStarClick: (x: number, y: number) => void;
}

interface BulbDef {
  cx: number;
  cy: number;
  r: number;
  tier: number; // 0 = always on softly, 1..6 = progressive unlock tiers
  delay: string;
  warmth?: 'gold' | 'ivory' | 'amber';
}

const ORNAMENT_POSITIONS = [
  {cx: 156, cy: 362, r: 13.5, capY: 348, delay: '0s', stringLen: 9},
  {cx: 240, cy: 274, r: 12.5, capY: 261, delay: '0.8s', stringLen: 8},
  {cx: 184, cy: 174, r: 11.5, capY: 162, delay: '0.3s', stringLen: 7},
];

// Fairy light bulbs draped naturally along 5 garland arcs
const FAIRY_BULBS: BulbDef[] = [
  // Always-on soft baseline warm sparkles
  {cx: 136, cy: 382, r: 3.1, tier: 0, delay: '0.2s', warmth: 'gold'},
  {cx: 196, cy: 392, r: 3.2, tier: 0, delay: '1.4s', warmth: 'ivory'},
  {cx: 264, cy: 378, r: 3.1, tier: 0, delay: '0.8s', warmth: 'gold'},
  {cx: 152, cy: 298, r: 2.9, tier: 0, delay: '1.9s', warmth: 'amber'},
  {cx: 248, cy: 296, r: 2.9, tier: 0, delay: '0.5s', warmth: 'ivory'},
  {cx: 198, cy: 214, r: 2.8, tier: 0, delay: '1.1s', warmth: 'gold'},
  {cx: 202, cy: 118, r: 2.5, tier: 0, delay: '0.3s', warmth: 'ivory'},

  // Tier 1 (lowest garland fills in)
  {cx: 118, cy: 374, r: 3.0, tier: 1, delay: '0.1s', warmth: 'amber'},
  {cx: 170, cy: 388, r: 3.2, tier: 1, delay: '0.6s', warmth: 'gold'},
  {cx: 222, cy: 388, r: 3.1, tier: 1, delay: '1.2s', warmth: 'ivory'},
  {cx: 280, cy: 372, r: 3.0, tier: 1, delay: '0.4s', warmth: 'gold'},
  {cx: 105, cy: 392, r: 2.6, tier: 1, delay: '1.7s', warmth: 'ivory'},
  {cx: 294, cy: 390, r: 2.6, tier: 1, delay: '0.9s', warmth: 'amber'},

  // Tier 2 (lower-mid garland)
  {cx: 132, cy: 330, r: 3.0, tier: 2, delay: '0.3s', warmth: 'gold'},
  {cx: 168, cy: 338, r: 3.0, tier: 2, delay: '1.1s', warmth: 'ivory'},
  {cx: 204, cy: 342, r: 3.1, tier: 2, delay: '0.7s', warmth: 'amber'},
  {cx: 238, cy: 334, r: 2.9, tier: 2, delay: '1.5s', warmth: 'gold'},
  {cx: 270, cy: 326, r: 2.8, tier: 2, delay: '0.2s', warmth: 'ivory'},

  // Tier 3 (mid garland)
  {cx: 146, cy: 274, r: 2.9, tier: 3, delay: '0.4s', warmth: 'ivory'},
  {cx: 184, cy: 282, r: 3.0, tier: 3, delay: '1.0s', warmth: 'gold'},
  {cx: 218, cy: 284, r: 3.0, tier: 3, delay: '1.8s', warmth: 'amber'},
  {cx: 254, cy: 272, r: 2.9, tier: 3, delay: '0.6s', warmth: 'gold'},

  // Tier 4 (upper-mid garland)
  {cx: 158, cy: 222, r: 2.8, tier: 4, delay: '0.2s', warmth: 'gold'},
  {cx: 192, cy: 228, r: 2.9, tier: 4, delay: '1.3s', warmth: 'ivory'},
  {cx: 228, cy: 226, r: 2.8, tier: 4, delay: '0.8s', warmth: 'gold'},
  {cx: 244, cy: 218, r: 2.7, tier: 4, delay: '1.6s', warmth: 'amber'},

  // Tier 5 (upper garland)
  {cx: 170, cy: 172, r: 2.7, tier: 5, delay: '0.5s', warmth: 'ivory'},
  {cx: 204, cy: 178, r: 2.8, tier: 5, delay: '1.1s', warmth: 'gold'},
  {cx: 230, cy: 170, r: 2.7, tier: 5, delay: '0.3s', warmth: 'amber'},

  // Tier 6 (crown garland right below the star)
  {cx: 182, cy: 128, r: 2.6, tier: 6, delay: '0.2s', warmth: 'gold'},
  {cx: 200, cy: 136, r: 2.7, tier: 6, delay: '0.9s', warmth: 'ivory'},
  {cx: 218, cy: 126, r: 2.6, tier: 6, delay: '1.4s', warmth: 'gold'},
  {cx: 192, cy: 100, r: 2.4, tier: 6, delay: '0.6s', warmth: 'ivory'},
  {cx: 209, cy: 102, r: 2.4, tier: 6, delay: '1.2s', warmth: 'gold'},
];

export function ChristmasTree({
  notes,
  unlockedIds,
  isFinale,
  onTreeClick,
  onOrnamentClick,
  onStarClick,
}: ChristmasTreeProps) {
  const litLevel = unlockedIds.length;
  const allFound = litLevel >= notes.length;
  const glowRatio = isFinale ? 1 : 0.22 + (litLevel / notes.length) * 0.58;

  const handleSurfaceClick = (e: MouseEvent<SVGGElement>) => {
    e.stopPropagation();
    onTreeClick(e.clientX, e.clientY);
  };

  const handleOrnament = (index: number) => (e: MouseEvent<SVGGElement>) => {
    e.stopPropagation();
    onOrnamentClick(index, e.clientX, e.clientY);
  };

  const handleStar = (e: MouseEvent<SVGGElement>) => {
    e.stopPropagation();
    onStarClick(e.clientX, e.clientY);
  };

  const bulbColor = (w?: 'gold' | 'ivory' | 'amber') => {
    if (w === 'ivory') return '#fff8e7';
    if (w === 'amber') return '#ffb95e';
    return '#ffd97d';
  };

  return (
    <div className="relative flex w-full items-end justify-center select-none">
      {/* Subtle warm radial glow behind the tree, blooms brightly during finale */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-[48%] -translate-x-1/2 -translate-y-1/2 rounded-full transition-all duration-1000 ease-out"
        style={{
          width: isFinale ? 'min(820px, 96vw)' : 'min(560px, 78vw)',
          height: isFinale ? 'min(760px, 86vh)' : 'min(540px, 70vh)',
          background: isFinale
            ? 'radial-gradient(ellipse at center, rgba(255, 214, 122, 0.36) 0%, rgba(240, 184, 82, 0.14) 42%, rgba(240, 184, 82, 0) 72%)'
            : `radial-gradient(ellipse at center, rgba(248, 204, 114, ${0.14 + glowRatio * 0.14}) 0%, rgba(240, 184, 82, ${0.04 + glowRatio * 0.06}) 48%, rgba(240, 184, 82, 0) 74%)`,
        }}
      />

      <svg
        viewBox="0 0 400 500"
        className="relative z-10 h-[56svh] max-h-[580px] min-h-[340px] w-auto overflow-visible drop-shadow-[0_26px_44px_rgba(0,0,0,0.5)] sm:h-[62svh]"
        role="img"
        aria-label="Interactive glowing Christmas tree"
      >
        <defs>
          {/* Rich deep evergreen bough gradients */}
          <linearGradient id="pineDark" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={isFinale ? '#205543' : '#143c2f'} />
            <stop offset="55%" stopColor={isFinale ? '#143c30' : '#0b251d'} />
            <stop offset="100%" stopColor="#071813" />
          </linearGradient>

          <linearGradient id="pineLit" x1="15%" y1="0%" x2="85%" y2="100%">
            <stop offset="0%" stopColor={isFinale ? '#2f7058' : '#1a4939'} />
            <stop offset="48%" stopColor={isFinale ? '#1c4d3c' : '#103126'} />
            <stop offset="100%" stopColor="#091d17" />
          </linearGradient>

          <linearGradient id="snowCap" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#f3f7fc" stopOpacity="0.92" />
            <stop offset="65%" stopColor="#c9d9ec" stopOpacity="0.72" />
            <stop offset="100%" stopColor="#8fa9c7" stopOpacity="0.18" />
          </linearGradient>

          <linearGradient id="trunkGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#2c190f" />
            <stop offset="48%" stopColor="#4c2f1e" />
            <stop offset="100%" stopColor="#22120a" />
          </linearGradient>

          <radialGradient id="snowReflection" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ffd782" stopOpacity={isFinale ? '0.46' : String(0.16 + glowRatio * 0.16)} />
            <stop offset="45%" stopColor="#e5b05c" stopOpacity={isFinale ? '0.2' : '0.07'} />
            <stop offset="100%" stopColor="#e5b05c" stopOpacity="0" />
          </radialGradient>

          <radialGradient id="bulbGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#fff8dc" stopOpacity="1" />
            <stop offset="35%" stopColor="#ffcf6e" stopOpacity="0.7" />
            <stop offset="100%" stopColor="#f5aa3c" stopOpacity="0" />
          </radialGradient>

          <radialGradient id="starHalo" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#fffdf0" stopOpacity="0.95" />
            <stop offset="28%" stopColor="#ffe194" stopOpacity={isFinale ? '0.72' : '0.44'} />
            <stop offset="64%" stopColor="#f3b64e" stopOpacity={isFinale ? '0.24' : '0.1'} />
            <stop offset="100%" stopColor="#f3b64e" stopOpacity="0" />
          </radialGradient>

          <linearGradient id="garlandGold" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#b88435" stopOpacity="0.65" />
            <stop offset="50%" stopColor="#ffe49e" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#b88435" stopOpacity="0.65" />
          </linearGradient>

          <filter id="softGlow" x="-80%" y="-80%" width="260%" height="260%">
            <feGaussianBlur stdDeviation="3.8" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>

          <filter id="ornamentShadow" x="-40%" y="-40%" width="180%" height="180%">
            <feDropShadow dx="0" dy="3" stdDeviation="2.5" floodColor="#03070f" floodOpacity="0.55" />
          </filter>
        </defs>

        {/* Ground snow shadow & warm light reflection pool */}
        <ellipse cx="200" cy="444" rx="146" ry="22" fill="#050b16" fillOpacity="0.46" />
        <ellipse
          cx="200"
          cy="444"
          rx={isFinale ? 185 : 148}
          ry={isFinale ? 30 : 23}
          fill="url(#snowReflection)"
          className="transition-all duration-1000"
        />

        {/* Clickable Tree Body */}
        <g
          onClick={handleSurfaceClick}
          className="cursor-pointer focus:outline-none"
          role="button"
          tabIndex={0}
          aria-label="Click the Christmas tree to reveal a message"
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onTreeClick(window.innerWidth / 2, window.innerHeight * 0.45);
            }
          }}
        >
          {/* Wooden Trunk */}
          <path d="M185 404 L215 404 L220 442 Q200 448 180 442 Z" fill="url(#trunkGrad)" />

          {/* Tier 1: Wide bottom evergreen bough */}
          <path
            d="M200 286
               C170 328, 128 360, 74 398
               Q98 408 118 400
               Q134 414 156 405
               Q178 418 200 409
               Q222 418 244 405
               Q266 414 282 400
               Q302 408 326 398
               C272 360, 230 328, 200 286 Z"
            fill="url(#pineDark)"
            className="transition-colors duration-1000"
          />
          <path
            d="M78 395 Q102 385 119 398 Q138 389 156 402 Q178 394 200 404 Q222 394 244 402 Q262 389 281 398 Q298 385 322 395"
            fill="none"
            stroke="url(#snowCap)"
            strokeWidth="4.5"
            strokeLinecap="round"
            opacity="0.78"
          />

          {/* Tier 2: Lower-mid evergreen bough */}
          <path
            d="M200 226
               C170 264, 134 298, 92 332
               Q114 342 134 334
               Q152 348 172 339
               Q188 350 200 342
               Q212 350 228 339
               Q248 348 266 334
               Q286 342 308 332
               C266 298, 230 264, 200 226 Z"
            fill="url(#pineLit)"
          />
          <path
            d="M96 329 Q116 320 134 332 Q154 323 172 335 Q190 328 200 338 Q210 328 228 335 Q246 323 266 332 Q284 320 304 329"
            fill="none"
            stroke="url(#snowCap)"
            strokeWidth="4"
            strokeLinecap="round"
            opacity="0.78"
          />

          {/* Tier 3: Mid evergreen bough */}
          <path
            d="M200 170
               C174 206, 144 240, 110 272
               Q130 282 148 274
               Q164 286 182 278
               Q193 287 200 280
               Q207 287 218 278
               Q236 286 252 274
               Q270 282 290 272
               C256 240, 226 206, 200 170 Z"
            fill="url(#pineDark)"
          />
          <path
            d="M114 270 Q132 262 149 272 Q166 264 182 274 Q194 268 200 276 Q206 268 218 274 Q234 264 251 272 Q268 262 286 270"
            fill="none"
            stroke="url(#snowCap)"
            strokeWidth="3.6"
            strokeLinecap="round"
            opacity="0.82"
          />

          {/* Tier 4: Upper-mid evergreen bough */}
          <path
            d="M200 118
               C178 152, 152 184, 128 214
               Q146 224 162 216
               Q178 226 192 219
               Q200 225 208 219
               Q222 226 238 216
               Q254 224 272 214
               C248 184, 222 152, 200 118 Z"
            fill="url(#pineLit)"
          />
          <path
            d="M132 212 Q148 205 162 214 Q179 207 194 216 Q200 212 206 216 Q221 207 238 214 Q252 205 268 212"
            fill="none"
            stroke="url(#snowCap)"
            strokeWidth="3.2"
            strokeLinecap="round"
            opacity="0.84"
          />

          {/* Tier 5: Crown spire */}
          <path
            d="M200 62
               C184 96, 168 130, 148 162
               Q164 170 178 162
               Q190 170 200 165
               Q210 170 222 162
               Q236 170 252 162
               C232 130, 216 96, 200 62 Z"
            fill="url(#pineDark)"
          />
          <path
            d="M153 159 Q166 153 179 160 Q190 154 200 161 Q210 154 221 160 Q234 153 247 159"
            fill="none"
            stroke="url(#snowCap)"
            strokeWidth="2.8"
            strokeLinecap="round"
            opacity="0.86"
          />

          {/* Warm draped golden garlands lighting up progressively across 3 unlocks */}
          <path
            d="M104 388 Q200 412 296 382"
            fill="none"
            stroke="url(#garlandGold)"
            strokeWidth={isFinale ? 2.4 : 1.7}
            strokeLinecap="round"
            style={{
              opacity: isFinale ? 0.95 : litLevel >= 1 ? 0.8 : 0.22,
              transition: 'opacity 900ms ease, stroke-width 900ms ease',
            }}
          />
          <path
            d="M124 328 Q200 352 276 322"
            fill="none"
            stroke="url(#garlandGold)"
            strokeWidth={isFinale ? 2.2 : 1.5}
            strokeLinecap="round"
            style={{
              opacity: isFinale ? 0.92 : litLevel >= 1 ? 0.78 : 0.16,
              transition: 'opacity 900ms ease, stroke-width 900ms ease',
            }}
          />
          <path
            d="M142 270 Q200 294 258 266"
            fill="none"
            stroke="url(#garlandGold)"
            strokeWidth={isFinale ? 2.1 : 1.4}
            strokeLinecap="round"
            style={{
              opacity: isFinale ? 0.9 : litLevel >= 2 ? 0.78 : 0.12,
              transition: 'opacity 900ms ease, stroke-width 900ms ease',
            }}
          />
          <path
            d="M154 218 Q200 238 246 214"
            fill="none"
            stroke="url(#garlandGold)"
            strokeWidth={isFinale ? 1.9 : 1.3}
            strokeLinecap="round"
            style={{
              opacity: isFinale ? 0.9 : litLevel >= 2 ? 0.76 : 0.1,
              transition: 'opacity 900ms ease, stroke-width 900ms ease',
            }}
          />
          <path
            d="M168 168 Q200 185 232 164"
            fill="none"
            stroke="url(#garlandGold)"
            strokeWidth={isFinale ? 1.8 : 1.2}
            strokeLinecap="round"
            style={{
              opacity: isFinale ? 0.9 : litLevel >= 3 ? 0.76 : 0.08,
              transition: 'opacity 900ms ease, stroke-width 900ms ease',
            }}
          />
          <path
            d="M180 124 Q200 138 220 122"
            fill="none"
            stroke="url(#garlandGold)"
            strokeWidth={isFinale ? 1.6 : 1.1}
            strokeLinecap="round"
            style={{
              opacity: isFinale ? 0.9 : litLevel >= 3 ? 0.78 : 0.06,
              transition: 'opacity 900ms ease, stroke-width 900ms ease',
            }}
          />

          {/* Fairy light bulbs */}
          {FAIRY_BULBS.map((bulb, i) => {
            const requiredUnlock = Math.ceil(bulb.tier / 2);
            const isLit = isFinale || requiredUnlock <= litLevel;
            const haloRadius = isFinale ? bulb.r * 4.6 : isLit ? bulb.r * 3.4 : bulb.r * 1.4;
            return (
              <g
                key={`bulb-${i}`}
                style={{
                  opacity: isLit ? 1 : 0.14,
                  transition: `opacity 850ms cubic-bezier(0.16, 1, 0.3, 1) ${bulb.tier * 60}ms`,
                }}
              >
                {isLit && (
                  <circle
                    cx={bulb.cx}
                    cy={bulb.cy}
                    r={haloRadius}
                    fill="url(#bulbGlow)"
                    className="animate-bulb-twinkle"
                    style={{animationDelay: bulb.delay}}
                  />
                )}
                <circle
                  cx={bulb.cx}
                  cy={bulb.cy}
                  r={isFinale ? bulb.r * 1.18 : bulb.r}
                  fill={bulbColor(bulb.warmth)}
                />
              </g>
            );
          })}

          {/* Heirloom wrapped gift boxes nestled in the snow */}
          <g transform="translate(120, 412)">
            {/* Deep burgundy gift */}
            <rect x="0" y="8" width="44" height="28" rx="2" fill="#7c2832" />
            <rect x="0" y="4" width="44" height="8" rx="1.5" fill="#92313d" />
            <rect x="19" y="4" width="6" height="32" fill="#e6be73" />
            <path d="M22 4 C15 -4, 10 2, 22 5 C34 2, 29 -4, 22 4 Z" fill="#f0ca82" />
          </g>
          <g transform="translate(166, 422)">
            {/* Warm ivory small box */}
            <rect x="0" y="6" width="28" height="20" rx="2" fill="#dfd5c5" />
            <rect x="11.5" y="6" width="5" height="20" fill="#a23b44" />
            <path d="M14 6 C9 0, 5 5, 14 7 C23 5, 19 0, 14 6 Z" fill="#b84650" />
          </g>
          <g transform="translate(226, 414)">
            {/* Forest emerald gift */}
            <rect x="0" y="7" width="40" height="26" rx="2" fill="#234e40" />
            <rect x="0" y="3" width="40" height="7" rx="1.5" fill="#2d6351" />
            <rect x="17" y="3" width="6" height="30" fill="#e6be73" />
            <rect x="0" y="16" width="40" height="4" fill="#d9ad5c" opacity="0.88" />
            <path d="M20 3 C13 -4, 9 2, 20 5 C31 2, 27 -4, 20 3 Z" fill="#f3d289" />
          </g>
          <g transform="translate(264, 424)">
            {/* Antique gold tiny box */}
            <rect x="0" y="4" width="22" height="17" rx="1.8" fill="#c79545" />
            <rect x="9" y="4" width="4" height="17" fill="#7c2832" />
          </g>
        </g>

        {/* Interactive Glass Bauble Ornaments (each opens its message!) */}
        {notes.map((note, idx) => {
          const pos = ORNAMENT_POSITIONS[idx];
          if (!pos) return null;
          const isUnlocked = unlockedIds.includes(note.id);
          const isNext = !isUnlocked && unlockedIds.length === idx;

          return (
            <g
              key={note.id}
              onClick={handleOrnament(idx)}
              className="animate-ornament-sway cursor-pointer"
              style={{
                animationDelay: pos.delay,
                transformOrigin: `${pos.cx}px ${pos.capY - pos.stringLen}px`,
              }}
              role="button"
              tabIndex={0}
              aria-label={`Open note ${idx + 1}: ${note.label}`}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onOrnamentClick(idx, window.innerWidth / 2, window.innerHeight * 0.45);
                }
              }}
            >
              {/* Generous invisible hit circle for easy tap/click */}
              <circle cx={pos.cx} cy={pos.cy} r={pos.r + 12} fill="transparent" />

              {/* Delicate hanging thread */}
              <line
                x1={pos.cx}
                y1={pos.capY - pos.stringLen}
                x2={pos.cx}
                y2={pos.capY}
                stroke="#d8b97b"
                strokeWidth="0.9"
                opacity="0.72"
              />

              {/* Subtle warm beacon halo for the next unrevealed ornament or unlocked memories */}
              {(isNext || isUnlocked || isFinale) && (
                <circle
                  cx={pos.cx}
                  cy={pos.cy}
                  r={isFinale ? pos.r + 12 : isNext ? pos.r + 10 : pos.r + 6}
                  fill="url(#bulbGlow)"
                  opacity={isFinale ? 0.62 : isNext ? 0.55 : 0.3}
                  className={isNext || isFinale ? 'animate-aura-pulse' : ''}
                />
              )}

              {/* Ornament brass cap */}
              <rect
                x={pos.cx - 3.6}
                y={pos.capY - 2.2}
                width="7.2"
                height="4.6"
                rx="1"
                fill="#dfb96d"
              />

              {/* Glass bauble sphere */}
              <circle
                cx={pos.cx}
                cy={pos.cy}
                r={pos.r}
                fill={note.ornamentColor}
                filter="url(#ornamentShadow)"
                stroke={isUnlocked || isFinale ? '#ffe8b0' : 'rgba(255,255,255,0.22)'}
                strokeWidth={isUnlocked || isFinale ? '1.3' : '0.7'}
              />

              {/* Soft inner gleam */}
              <circle
                cx={pos.cx - pos.r * 0.32}
                cy={pos.cy - pos.r * 0.3}
                r={pos.r * 0.32}
                fill="#ffffff"
                opacity={isUnlocked || isFinale ? '0.48' : '0.28'}
              />
              <circle
                cx={pos.cx + pos.r * 0.25}
                cy={pos.cy + pos.r * 0.35}
                r={pos.r * 0.16}
                fill="#ffe5a3"
                opacity={isUnlocked || isFinale ? '0.52' : '0.16'}
              />
            </g>
          );
        })}

        {/* Bethlehem Star Topper */}
        <g
          onClick={handleStar}
          className="cursor-pointer"
          role="button"
          tabIndex={0}
          aria-label={allFound || isFinale ? 'Reveal final Christmas wish' : 'Star topper'}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onStarClick(window.innerWidth / 2, window.innerHeight * 0.22);
            }
          }}
        >
          {/* Hit area */}
          <circle cx="200" cy="56" r="32" fill="transparent" />

          {/* Radiant halo */}
          <circle
            cx="200"
            cy="56"
            r={isFinale ? 72 : allFound ? 56 : 36}
            fill="url(#starHalo)"
            className="animate-aura-pulse transition-all duration-1000"
          />

          {/* Delicate rotating light rays on all-found / finale */}
          {(allFound || isFinale) && (
            <g className="animate-star-spin" style={{transformOrigin: '200px 56px'}}>
              {[0, 45, 90, 135].map((angle) => (
                <line
                  key={angle}
                  x1="200"
                  y1={isFinale ? 10 : 24}
                  x2="200"
                  y2={isFinale ? 102 : 88}
                  stroke="#ffe8ab"
                  strokeWidth={isFinale ? '1.3' : '0.9'}
                  strokeLinecap="round"
                  opacity={isFinale ? '0.55' : '0.32'}
                  transform={`rotate(${angle} 200 56)`}
                />
              ))}
            </g>
          )}

          {/* Crisp 8-point sculpted golden star */}
          <path
            d="M200 30 L205.5 47.5 L223 44 L210.5 56 L223 68 L205.5 64.5 L200 82 L194.5 64.5 L177 68 L189.5 56 L177 44 L194.5 47.5 Z"
            fill="#f7d585"
            filter="url(#softGlow)"
            stroke="#fff7dd"
            strokeWidth="0.9"
            strokeLinejoin="round"
            className="transition-transform duration-700"
            style={{
              transform: isFinale ? 'scale(1.16)' : allFound ? 'scale(1.08)' : 'scale(1)',
              transformOrigin: '200px 56px',
            }}
          />
          <circle cx="200" cy="56" r={isFinale ? 6.2 : 4.5} fill="#fffdf4" />
        </g>
      </svg>
    </div>
  );
}
