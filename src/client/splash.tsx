import './index.css';

import { requestExpandedMode } from '@devvit/web/client';
import { StrictMode, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { MAX_TRIES, type StateResponse } from '../shared/api';
import { Hen } from './Hen';
import { fetchState } from './net';

const Splash = () => {
  const [state, setState] = useState<StateResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchState().then(setState).catch((e: Error) => setError(e.message));
  }, []);

  const tried = state?.guesses.length ?? 0;
  const label = state?.done
    ? 'See your result'
    : tried > 0
      ? `Keep going (${MAX_TRIES - tried} left)`
      : 'Take your gut guess';

  return (
    <div className="app splash">
      <div className="kicker">
        <span className="chip">Daily puzzle {state ? `#${state.day}` : ''}</span>
        {state && state.streak.count > 0 && (
          <span className="streak">🔥 {state.streak.count}</span>
        )}
      </div>

      <div className="hero">
        <div>
          <h1>Pecking Order</h1>
          <p className="tagline">Can you beat Reddit’s gut?</p>
        </div>
        <div className="mascot">
          <Hen size={92} side="right" />
        </div>
      </div>

      {error ? (
        <p className="prompt">{error}</p>
      ) : (
        <>
          <div className="question">
            <p className="prompt">
              {state ? state.prompt : 'Loading today’s puzzle…'}
            </p>
            {state && (
              <div className="axis">
                <span>▲ {state.axis[0]}</span>
                <span>{state.axis[1]} ▼</span>
              </div>
            )}
          </div>

          <div className="stack-preview" aria-label="Today's five">
            {(state?.items ?? Array.from({ length: 5 }, (_, i) => ({ id: String(i), label: '' }))).map(
              (it, n) => (
                <div className="tile preview" key={it.id}>
                  <span className="num">{n + 1}</span>
                  <span className="name">{it.label || ' '}</span>
                </div>
              )
            )}
          </div>

          {tried > 0 && (
            <div className="pips" aria-label="Tries">
              {Array.from({ length: MAX_TRIES }, (_, i) => {
                const g = state?.guesses[i];
                const won = g?.correct.every(Boolean);
                return (
                  <span key={i} className={`pip ${won ? 'win' : g ? 'used' : ''}`}>
                    {g ? g.correct.filter(Boolean).length : ''}
                  </span>
                );
              })}
            </div>
          )}
        </>
      )}

      <div className="cta">
        <button
          className="btn"
          disabled={!state}
          onClick={(e) => requestExpandedMode(e.nativeEvent, 'game')}
        >
          {label}
        </button>
        {!state?.done && (
          <div className="hint">
            Your first guess is your gut. It goes up against the crowd’s.
          </div>
        )}
      </div>
    </div>
  );
};

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Splash />
  </StrictMode>
);
