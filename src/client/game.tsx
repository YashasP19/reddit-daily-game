import './index.css';

import { showToast } from '@devvit/web/client';
import { StrictMode, useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  CROWD_MIN_VOTES,
  MAX_TRIES,
  type CrowdResponse,
  type Guess,
  type StateResponse,
} from '../shared/api';
import {
  fetchCrowd,
  fetchState,
  formatCountdown,
  msUntilNextPuzzle,
  postCrowdVote,
  postGuess,
} from './net';

const sameOrder = (a: string[], b: string[]) => a.every((v, i) => v === b[i]);

const Pips = ({ guesses }: { guesses: Guess[] }) => (
  <div className="pips" aria-label={`${guesses.length} of ${MAX_TRIES} tries used`}>
    {Array.from({ length: MAX_TRIES }, (_, i) => {
      const g = guesses[i];
      const won = g?.correct.every(Boolean);
      return (
        <span key={i} className={`pip ${won ? 'win' : g ? 'used' : ''}`}>
          {g ? g.correct.filter(Boolean).length : ''}
        </span>
      );
    })}
  </div>
);

const RankList = ({
  order,
  labels,
  disabled,
  isOk,
  onMove,
}: {
  order: string[];
  labels: Map<string, string>;
  disabled: boolean;
  isOk?: (slot: number, id: string) => boolean;
  onMove: (from: number, to: number) => void;
}) => (
  <div className="list" role="list">
    {order.map((id, slot) => {
      const ok = isOk?.(slot, id) ?? false;
      return (
        <div key={id} className={`tile ${ok ? 'ok' : ''}`} role="listitem">
          <span className="rank">{slot + 1}</span>
          <span className="name">{labels.get(id)}</span>
          {ok && <span aria-label="correct">✓</span>}
          <div className="arrows">
            <button
              className="arrow"
              disabled={slot === 0 || disabled}
              onClick={() => onMove(slot, slot - 1)}
              aria-label={`Move ${labels.get(id)} up`}
            >
              ▲
            </button>
            <button
              className="arrow"
              disabled={slot === order.length - 1 || disabled}
              onClick={() => onMove(slot, slot + 1)}
              aria-label={`Move ${labels.get(id)} down`}
            >
              ▼
            </button>
          </div>
        </div>
      );
    })}
  </div>
);

const moved = (order: string[], from: number, to: number): string[] => {
  const next = [...order];
  const [item] = next.splice(from, 1);
  if (item === undefined) return order;
  next.splice(to, 0, item);
  return next;
};

const Playing = ({
  state,
  onState,
}: {
  state: StateResponse;
  onState: (s: StateResponse) => void;
}) => {
  const last = state.guesses[state.guesses.length - 1];
  const [order, setOrder] = useState<string[]>(
    () => last?.order ?? state.items.map((i) => i.id)
  );
  const [busy, setBusy] = useState(false);
  const [hint, setHint] = useState('');
  const labels = useMemo(
    () => new Map(state.items.map((i) => [i.id, i.label])),
    [state.items]
  );

  const move = (from: number, to: number) => {
    setOrder(moved(order, from, to));
    setHint('');
  };

  const alreadyTried = state.guesses.some((g) => sameOrder(g.order, order));

  const submit = async () => {
    setBusy(true);
    try {
      const next = await postGuess(order);
      const g = next.guesses[next.guesses.length - 1];
      if (!next.done && g) {
        const n = g.correct.filter(Boolean).length;
        setHint(
          n === 0
            ? 'None in the right spot. Rethink it.'
            : `${n} in the right spot. Green ones are right.`
        );
      }
      onState(next);
    } catch (e) {
      showToast(e instanceof Error ? e.message : 'Something went wrong');
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <div className="axis">
        <span>▲ {state.axis[0]}</span>
        <span>{state.axis[1]} ▼</span>
      </div>
      <RankList
        order={order}
        labels={labels}
        disabled={busy}
        isOk={(slot, id) => last?.order[slot] === id && last.correct[slot] === true}
        onMove={move}
      />
      <div className="footer">
        <div className="hint">
          {hint ||
            (state.guesses.length === 0
              ? 'Use the arrows to rank them, then lock it in.'
              : alreadyTried
                ? 'You already tried this order.'
                : '')}
        </div>
        <Pips guesses={state.guesses} />
        <button
          className="btn"
          onClick={submit}
          disabled={busy || alreadyTried}
        >
          {busy
            ? 'Checking…'
            : `Lock it in (${MAX_TRIES - state.guesses.length} left)`}
        </button>
      </div>
    </>
  );
};

const shareText = (s: StateResponse): string => {
  const rows = s.guesses
    .map((g) => g.correct.map((c) => (c ? '🟩' : '⬛')).join(''))
    .join('\n');
  const score = s.won ? `${s.guesses.length}/${MAX_TRIES}` : `X/${MAX_TRIES}`;
  return `Pecking Order #${s.day} ${score}\n${rows}`;
};

const Result = ({ state }: { state: StateResponse }) => {
  const [left, setLeft] = useState(msUntilNextPuzzle());
  useEffect(() => {
    const t = setInterval(() => setLeft(msUntilNextPuzzle()), 30_000);
    return () => clearInterval(t);
  }, []);
  const c = state.community;
  const tries = state.guesses.length;
  const peak = Math.max(1, ...(c?.dist ?? [1]), c?.failed ?? 0);
  const solvedPct = c && c.played > 0 ? Math.round((c.solved / c.played) * 100) : 0;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(shareText(state));
      showToast('Result copied. Paste it in the comments!');
    } catch {
      showToast('Could not copy. Long-press to select instead.');
    }
  };

  return (
    <div className="result compact">
      <h2>
        {state.won
          ? tries === 1
            ? 'First try. Unreal.'
            : `Nailed it in ${tries}.`
          : 'Not this time.'}
      </h2>
      <div className="list">
        {state.reveal?.map((r, i) => (
          <div key={r.label} className="tile ok">
            <span className="rank">{i + 1}</span>
            <span className="name">{r.label}</span>
            <span className="val">{r.value}</span>
          </div>
        ))}
      </div>
      <div className="stats">
        <div className="stat">
          <b>🔥 {state.streak.count}</b>
          <span>Streak</span>
        </div>
        <div className="stat">
          <b>{solvedPct}%</b>
          <span>Solved today</span>
        </div>
        <div className="stat">
          <b>{c?.played ?? 0}</b>
          <span>Players</span>
        </div>
      </div>
      {c && (
        <div className="bars" aria-label="Tries distribution">
          {c.dist.map((n, i) => (
            <div key={i} className={`bar ${state.won && tries === i + 1 ? 'me' : ''}`}>
              <span style={{ width: 10 }}>{i + 1}</span>
              <i style={{ width: `${(n / peak) * 70}%` }} />
              <span>{n}</span>
            </div>
          ))}
          <div className={`bar ${!state.won ? 'me' : ''}`}>
            <span style={{ width: 10 }}>✗</span>
            <i style={{ width: `${(c.failed / peak) * 70}%` }} />
            <span>{c.failed}</span>
          </div>
        </div>
      )}
      {c?.trickiest && (
        <div className="note">
          <b>{c.trickiest.pct}%</b> of players misplaced{' '}
          <b>{c.trickiest.label}</b> on their first try. Agree? Argue it out in
          the comments.
        </div>
      )}
      <button className="btn" onClick={copy}>
        Copy result
      </button>
      <div className="hint">Next puzzle in {formatCountdown(left)}</div>
    </div>
  );
};


const crowdShare = (c: CrowdResponse): string => {
  const r = c.result;
  if (!r) return '';
  return `Pecking Order #${c.day} · Crowd Knows (${c.prompt})\nCrowd read: ${r.score}/100 · Contrarian: ${r.contrarian.score}/100${r.provisional ? '\n(provisional crowd)' : ''}`;
};

const CrowdPlaying = ({
  data,
  onData,
}: {
  data: CrowdResponse;
  onData: (d: CrowdResponse) => void;
}) => {
  const [order, setOrder] = useState<string[]>(() => data.items.map((i) => i.id));
  const [busy, setBusy] = useState(false);
  const labels = useMemo(
    () => new Map(data.items.map((i) => [i.id, i.label])),
    [data.items]
  );

  const submit = async () => {
    setBusy(true);
    try {
      onData(await postCrowdVote(order));
    } catch (e) {
      showToast(e instanceof Error ? e.message : 'Something went wrong');
    } finally {
      setBusy(false);
    }
  };

  if (!data.open) {
    return (
      <div className="list">
        <div className="note">
          This round has closed, so there’s no prediction to make. Catch
          tomorrow’s round to see how well you know the crowd.
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="axis">
        <span>▲ {data.axis[0]}</span>
        <span>{data.axis[1]} ▼</span>
      </div>
      <RankList
        order={order}
        labels={labels}
        disabled={busy}
        onMove={(f, t) => setOrder(moved(order, f, t))}
      />
      <div className="footer">
        <div className="hint">
          Rank them how you think Reddit will. One shot, no do-overs.
        </div>
        <button className="btn" onClick={submit} disabled={busy}>
          {busy ? 'Locking in…' : 'Lock in my prediction'}
        </button>
      </div>
    </>
  );
};

const CrowdResult = ({ data }: { data: CrowdResponse }) => {
  const r = data.result;
  if (!r) return null;
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(crowdShare(data));
      showToast('Result copied. Paste it in the comments!');
    } catch {
      showToast('Could not copy. Long-press to select instead.');
    }
  };
  return (
    <div className="result compact">
      <h2>
        {r.score >= 90
          ? 'You are the crowd.'
          : r.score >= 60
            ? 'You read the room.'
            : 'The crowd surprised you.'}
      </h2>
      <div className="stats">
        <div className="stat">
          <b>{r.score}</b>
          <span>Crowd read</span>
        </div>
        <div className="stat">
          <b>{r.contrarian.score}</b>
          <span>Contrarian</span>
        </div>
        <div className="stat">
          <b>{r.sampleSize}</b>
          <span>Votes</span>
        </div>
      </div>
      <div className="axis">
        <span>
          {r.provisional
            ? `Provisional ranking · needs ${CROWD_MIN_VOTES} votes`
            : r.final
              ? 'Final community ranking'
              : 'Community ranking so far'}
        </span>
        <span>you</span>
      </div>
      <div className="list">
        {r.community.map((row, i) => {
          const hit = row.yours === i + 1;
          const dis = r.disagreement?.label === row.label;
          return (
            <div
              key={row.label}
              className={`tile ${hit ? 'ok' : ''} ${dis ? 'miss' : ''}`}
            >
              <span className="rank">{i + 1}</span>
              <span className="name">{row.label}</span>
              <span className="val">you: #{row.yours}</span>
            </div>
          );
        })}
      </div>
      {r.provisional && (
        <div className="note">
          Only {r.sampleSize} of {CROWD_MIN_VOTES} votes so far, so this is our
          editorial guess, not a real consensus yet. Your score is measured
          against it and may change as more people play.
        </div>
      )}
      <div className="note">
        <b>Contrarian:</b> you called the least-loved picks (
        {r.contrarian.items.join(', ')}).
        <br />
        {r.prompt}
      </div>
      <button className="btn" onClick={copy}>
        Copy result
      </button>
    </div>
  );
};

const Crowd = () => {
  const [data, setData] = useState<CrowdResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    fetchCrowd().then(setData).catch((e: Error) => setError(e.message));
  }, []);
  if (error) return <p className="prompt">{error}</p>;
  if (!data) return <p className="prompt">Loading…</p>;
  return (
    <>
      <p className="prompt">
        Crowd Knows: <span style={{ fontWeight: 500 }}>{data.prompt}</span>
      </p>
      {data.submitted ? (
        <CrowdResult data={data} />
      ) : (
        <CrowdPlaying data={data} onData={setData} />
      )}
    </>
  );
};

const App = () => {
  const [state, setState] = useState<StateResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [round, setRound] = useState<'facts' | 'crowd'>('facts');

  useEffect(() => {
    fetchState().then(setState).catch((e: Error) => setError(e.message));
  }, []);

  return (
    <div className="app">
      <div className="brand">
        <h1>Pecking Order</h1>
        {state && (
          <div className="meta">
            <span className="chip">#{state.day}</span>
            <span>🔥 {state.streak.count}</span>
          </div>
        )}
      </div>
      <div className="tabs" role="tablist">
        <button
          role="tab"
          aria-selected={round === 'facts'}
          className={`tab ${round === 'facts' ? 'on' : ''}`}
          onClick={() => setRound('facts')}
        >
          1 · Know it
        </button>
        <button
          role="tab"
          aria-selected={round === 'crowd'}
          className={`tab ${round === 'crowd' ? 'on' : ''}`}
          onClick={() => setRound('crowd')}
        >
          2 · Crowd Knows
        </button>
      </div>
      {round === 'crowd' ? (
        <Crowd />
      ) : (
        <>
          {error && <p className="prompt">{error}</p>}
          {!state && !error && <p className="prompt">Loading…</p>}
          {state && (
            <>
              <p className="prompt">{state.prompt}</p>
              {state.done ? (
                <Result state={state} />
              ) : (
                <Playing
                  key={state.guesses.length}
                  state={state}
                  onState={setState}
                />
              )}
            </>
          )}
        </>
      )}
    </div>
  );
};

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
