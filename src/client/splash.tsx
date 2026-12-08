import './index.css';

import { requestExpandedMode } from '@devvit/web/client';
import { StrictMode, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { MAX_TRIES, type StateResponse } from '../shared/api';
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
      ? 'Keep going'
      : "Play today's order";

  return (
    <div className="app splash">
      <div className="brand">
        <h1>Pecking Order</h1>
        <div className="meta">
          {state && <span className="chip">#{state.day}</span>}
          {state && state.streak.count > 0 && (
            <span>🔥 {state.streak.count}</span>
          )}
        </div>
      </div>
      {error ? (
        <p className="prompt">{error}</p>
      ) : (
        <>
          <p className="prompt">
            {state ? state.prompt : 'Loading today’s puzzle…'}
          </p>
          {state && (
            <div className="axis">
              <span>▲ {state.axis[0]}</span>
              <span>{state.axis[1]} ▼</span>
            </div>
          )}
          {state && (
            <div className="mini" aria-label="Today's five">
              {state.items.map((i) => (
                <span key={i.id}>{i.label}</span>
              ))}
            </div>
          )}
          <div className="pips" aria-label="Tries">
            {Array.from({ length: MAX_TRIES }, (_, i) => {
              const g = state?.guesses[i];
              const won = g?.correct.every(Boolean);
              return (
                <span
                  key={i}
                  className={`pip ${won ? 'win' : g ? 'used' : ''}`}
                >
                  {g ? g.correct.filter(Boolean).length : ''}
                </span>
              );
            })}
          </div>
        </>
      )}
      <div className="hint">Your first guess takes on the crowd. Can you beat Reddit?</div>
      <button
        className="btn"
        disabled={!state}
        onClick={(e) => requestExpandedMode(e.nativeEvent, 'game')}
      >
        {label}
      </button>
    </div>
  );
};

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Splash />
  </StrictMode>
);
