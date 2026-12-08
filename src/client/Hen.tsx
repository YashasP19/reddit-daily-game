import { useEffect, useRef, useState } from 'react';
import { cluck } from './sound';

export type HenMood = 'idle' | 'win' | 'sad';

const LINES: Record<HenMood, string[]> = {
  idle: ['Bawk!', 'Trust your gut.', 'Don’t overthink it.', 'The crowd is watching.', 'Peck peck.'],
  win: ['Bawk bawk! 👑', 'Top of the pecking order!', 'Reddit never saw it coming.'],
  sad: ['The crowd got us.', 'Tomorrow, then.', 'Bawk… 😔'],
};

/** Original hand-drawn mascot in the game's palette. Tap it. */
export const Hen = ({
  size = 96,
  mood = 'idle',
  side = 'left',
}: {
  size?: number;
  mood?: HenMood;
  /** Which edge the speech bubble lines up with. */
  side?: 'left' | 'right';
}) => {
  const [hop, setHop] = useState(0);
  const [line, setLine] = useState<string | null>(null);
  const timer = useRef<number | undefined>(undefined);
  const next = useRef(0);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const poke = () => {
    cluck();
    const pool = LINES[mood];
    setLine(pool[next.current % pool.length] ?? 'Bawk!');
    next.current += 1;
    setHop((h) => h + 1);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setLine(null), 1800);
  };

  return (
    <button
      type="button"
      className={`hen hen-${mood}`}
      onClick={poke}
      aria-label="Poke the hen"
      style={{ width: size, height: size }}
    >
      {line && (
        <span className={`bubble ${side}`} role="status">
          {line}
        </span>
      )}
      <svg
        key={hop}
        className={hop > 0 ? 'hop' : ''}
        width={size}
        height={size}
        viewBox="0 0 120 120"
        aria-hidden="true"
        strokeLinejoin="round"
        strokeLinecap="round"
      >
        <ellipse cx="60" cy="112" rx="34" ry="4" fill="#1c1915" opacity="0.15" />
        <g stroke="#1c1915" strokeWidth="4" fill="none">
          <path d="M52 94 V108 M46 108 H58" />
          <path d="M70 94 V108 M64 108 H76" />
        </g>
        <g className="hen-body">
          <path
            d="M26 66 L6 44 L22 56 L10 30 L30 54 L28 36 L42 62 Z"
            fill="#e0452a"
            stroke="#1c1915"
            strokeWidth="4"
          />
          <ellipse cx="58" cy="74" rx="38" ry="30" fill="#fffaf0" stroke="#1c1915" strokeWidth="4" />
          <path
            d="M34 70 C42 56 66 58 70 74 C62 90 40 90 34 70 Z"
            fill="#e9dec4"
            stroke="#1c1915"
            strokeWidth="4"
          />
          <path d="M44 72 C50 68 58 70 62 76" fill="none" stroke="#1c1915" strokeWidth="3" />
          <g className="hen-head">
            <circle cx="88" cy="42" r="19" fill="#fffaf0" stroke="#1c1915" strokeWidth="4" />
            <g fill="#e0452a" stroke="#1c1915" strokeWidth="3.5">
              <circle cx="80" cy="24" r="6" />
              <circle cx="90" cy="21" r="6.5" />
              <circle cx="99" cy="26" r="5.5" />
            </g>
            <path d="M104 40 L118 46 L104 52 Z" fill="#f2b134" stroke="#1c1915" strokeWidth="3.5" />
            <ellipse cx="102" cy="58" rx="4.5" ry="6.5" fill="#e0452a" stroke="#1c1915" strokeWidth="3" />
            {mood === 'sad' ? (
              <>
                <path d="M91 38 Q95 42 99 38" fill="none" stroke="#1c1915" strokeWidth="3" />
                <path d="M96 46 q-3 6 0 8 q3 -2 0 -8 Z" fill="#6fb6e8" stroke="#1c1915" strokeWidth="1.5" />
              </>
            ) : (
              <g className="hen-eye">
                <circle cx="95" cy="39" r="3.2" fill="#1c1915" />
                <circle cx="96" cy="38" r="1" fill="#fffaf0" />
              </g>
            )}
            {mood === 'win' && (
              <path
                d="M76 17 L80 5 L86 13 L91 3 L96 13 L102 5 L104 17 Z"
                fill="#f2b134"
                stroke="#1c1915"
                strokeWidth="3"
              />
            )}
          </g>
        </g>
      </svg>
    </button>
  );
};
