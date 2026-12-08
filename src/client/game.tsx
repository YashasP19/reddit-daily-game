import './index.css';

import { showToast } from '@devvit/web/client';
import {
  StrictMode,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent,
} from 'react';
import { createRoot } from 'react-dom/client';
import { MAX_TRIES, type Guess, type StateResponse } from '../shared/api';
import { Hen, type HenMood } from './Hen';
import * as sound from './sound';
import {
  fetchState,
  formatCountdown,
  msUntilNextPuzzle,
  postGuess,
  postShare,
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
  judged,
  axis,
  onMove: onMoveRaw,
}: {
  order: string[];
  labels: Map<string, string>;
  disabled: boolean;
  isOk?: (slot: number, id: string) => boolean;
  /** True once a guess has been checked, so wrong cards can shake. */
  judged?: boolean;
  axis: [string, string];
  onMove: (from: number, to: number) => void;
}) => {
  const onMove = (from: number, to: number) => {
    sound.tick();
    onMoveRaw(from, to);
  };
  const [drag, setDrag] = useState<string | null>(null);
  const rows = useRef(new Map<string, HTMLDivElement>());
  const tops = useRef(new Map<string, number>());

  // FLIP: slide rows to their new place instead of jumping.
  useLayoutEffect(() => {
    rows.current.forEach((el, id) => {
      const before = tops.current.get(id);
      const after = el.getBoundingClientRect().top;
      if (before !== undefined && Math.abs(before - after) > 1) {
        el.style.transition = 'none';
        el.style.transform = `translateY(${before - after}px)`;
        requestAnimationFrame(() => {
          el.style.transition = 'transform 160ms ease';
          el.style.transform = '';
        });
      }
      tops.current.set(id, after);
    });
  }, [order]);

  const onPointerMove = (e: PointerEvent) => {
    if (!drag) return;
    const from = order.indexOf(drag);
    for (let i = 0; i < order.length; i++) {
      const id = order[i];
      const el = id === undefined ? undefined : rows.current.get(id);
      if (!el) continue;
      const r = el.getBoundingClientRect();
      if (e.clientY >= r.top && e.clientY <= r.bottom) {
        if (i !== from) onMove(from, i);
        return;
      }
    }
  };

  return (
    <div className="list ladder" role="list">
      <div className="cap">▲ {axis[0]}</div>
      {order.map((id, slot) => {
        const ok = isOk?.(slot, id) ?? false;
        const color = Number(id) % 5;
        return (
          <div
            key={id}
            ref={(el) => {
              if (el) rows.current.set(id, el);
              else {
                rows.current.delete(id);
                tops.current.delete(id);
              }
            }}
            className={`row ${slot === 0 ? 'first' : ''} ${slot === order.length - 1 ? 'last' : ''}`}
            role="listitem"
          >
            <span className={`node ${ok ? 'ok' : ''}`}>{slot + 1}</span>
            <div
              className={`tile c${color} ${ok ? 'ok pop' : ''} ${judged && !ok ? 'shake' : ''} ${drag === id ? 'dragging' : ''}`}
            >
              <span className="name">{labels.get(id)}</span>
              {ok && <span aria-label="correct">✓</span>}
              <span
                className="handle"
                aria-hidden="true"
                onPointerDown={(e) => {
                  if (disabled) return;
                  e.currentTarget.setPointerCapture(e.pointerId);
                  setDrag(id);
                }}
                onPointerMove={onPointerMove}
                onPointerUp={() => setDrag(null)}
                onPointerCancel={() => setDrag(null)}
              >
                ⋮⋮
              </span>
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
          </div>
        );
      })}
      <div className="cap">{axis[1]} ▼</div>
    </div>
  );
};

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
    sound.lock();
    try {
      const next = await postGuess(order);
      const g = next.guesses[next.guesses.length - 1];
      if (g) {
        sound.chirps(g.correct.filter(Boolean).length);
        if (next.done) window.setTimeout(() => (next.won ? sound.win() : sound.lose()), 700);
      }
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
      <RankList
        order={order}
        labels={labels}
        disabled={busy}
        axis={state.axis}
        judged={!!last}
        isOk={(slot, id) => last?.order[slot] === id && last.correct[slot] === true}
        onMove={move}
      />
      <div className="footer">
        <div className="hint">
          {hint ||
            (state.guesses.length === 0
              ? 'Drag ⋮⋮ or tap the arrows. Your first guess is your gut.'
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

const Result = ({
  state,
  onState,
}: {
  state: StateResponse;
  onState: (s: StateResponse) => void;
}) => {
  const [posting, setPosting] = useState(false);
  const [left, setLeft] = useState(msUntilNextPuzzle());
  useEffect(() => {
    const t = setInterval(() => setLeft(msUntilNextPuzzle()), 30_000);
    return () => clearInterval(t);
  }, []);
  const cc = state.crowdCheck;
  const tries = state.guesses.length;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(state.share ?? '');
      showToast('Copied. Paste it in the comments.');
    } catch {
      showToast('Could not copy. Long-press to select instead.');
    }
  };

  const post = async () => {
    setPosting(true);
    try {
      const next = await postShare();
      onState(next);
      sound.win();
      showToast('Posted to the thread!');
    } catch (e) {
      // Reddit may refuse to post for the player; fall back to copying.
      showToast(e instanceof Error ? e.message : 'Could not post.');
      await copy();
    } finally {
      setPosting(false);
    }
  };

  const headline =
    cc?.verdict === 'beat'
      ? 'You beat the crowd.'
      : cc?.verdict === 'tied'
        ? 'You matched the crowd.'
        : cc?.verdict === 'lost'
          ? 'The crowd got you.'
          : state.won
            ? `Solved in ${tries}.`
            : 'Not this time.';

  const mood: HenMood =
    cc?.verdict === 'beat'
      ? 'win'
      : cc?.verdict === 'lost' || !state.won
        ? 'sad'
        : 'idle';

  return (
    <div className="result compact">
      <div className="headline-row">
        <h2 className={`headline ${cc?.verdict ?? ''}`}>{headline}</h2>
        <Hen size={52} mood={mood} side="right" />
      </div>
      {cc && (
        <div className="vs">
          <div className="vs-side">
            <b>{cc.yourGut}/5</b>
            <span>Your gut</span>
          </div>
          <div className="vs-mid">vs</div>
          <div className="vs-side">
            <b>{cc.ready && cc.crowdGut !== null ? `${cc.crowdGut}/5` : '?'}</b>
            <span>Crowd’s gut</span>
          </div>
        </div>
      )}
      {cc && !cc.ready && (
        <div className="note">
          The crowd is still forming: <b>{cc.sampleSize}</b> of {cc.minVotes}{' '}
          first guesses are in. Come back in a bit, or tomorrow, to see if you
          beat Reddit.
          <div className="meter">
            <i style={{ width: `${(cc.sampleSize / cc.minVotes) * 100}%` }} />
          </div>
        </div>
      )}
      <div className="axis">
        <span>The real order</span>
        <span>{cc?.crowdRank ? 'where the crowd put it' : ''}</span>
      </div>
      <div className="list">
        {state.reveal?.map((r, i) => {
          const crowdPos = cc?.crowdRank?.[r.label];
          const bad = cc?.blunder?.label === r.label;
          return (
            <div key={r.label} className={`tile ok tall ${bad ? 'miss' : ''}`}>
              <span className="rank">{i + 1}</span>
              <span className="stack">
                <span className="name">{r.label}</span>
                <span className="sub">{r.value}</span>
              </span>
              {crowdPos && (
                <span className={`badge ${bad ? 'bad' : ''}`}>
                  crowd #{crowdPos}
                </span>
              )}
            </div>
          );
        })}
      </div>
      {cc?.blunder && (
        <div className="note">
          <b>Crowd’s blunder:</b> Reddit put <b>{cc.blunder.label}</b> at #
          {cc.blunder.crowd}. It’s actually #{cc.blunder.truth}. Did you fall for
          it? Say so in the comments.
        </div>
      )}
      <div className="stats">
        <div className="stat">
          <b>🔥 {state.streak.count}</b>
          <span>Solve streak</span>
        </div>
        <div className="stat">
          <b>{cc?.beats.streak ?? 0}</b>
          <span>Beat-crowd streak</span>
        </div>
        <div className="stat">
          <b>{cc?.sampleSize ?? 0}</b>
          <span>Players</span>
        </div>
      </div>
      <div className="sticky">
        <div className="btn-row">
          <button
            className="btn"
            onClick={post}
            disabled={posting || state.shared === true}
          >
            {state.shared
              ? 'Posted ✓ Check the comments'
              : posting
                ? 'Posting…'
                : 'Post to the thread'}
          </button>
          <button className="btn ghost small" onClick={copy}>
            Copy
          </button>
        </div>
        <div className="hint">
          {state.shared
            ? `Next puzzle in ${formatCountdown(left)}`
            : `Posts your result as a spoiler-safe comment · next puzzle in ${formatCountdown(left)}`}
        </div>
      </div>
    </div>
  );
};

const App = () => {
  const [state, setState] = useState<StateResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [muted, setMutedState] = useState(sound.isMuted());

  useEffect(() => {
    fetchState().then(setState).catch((e: Error) => setError(e.message));
  }, []);

  return (
    <div className="app">
      <div className="brand">
        <div className="brand-l">
          <Hen size={40} />
          <h1>Pecking Order</h1>
        </div>
        <div className="meta">
          {state && <span className="chip">#{state.day}</span>}
          {state && <span>🔥 {state.streak.count}</span>}
          <button
            className="mute"
            aria-pressed={muted}
            aria-label={muted ? 'Turn sound on' : 'Turn sound off'}
            onClick={() => {
              sound.setMuted(!muted);
              setMutedState(!muted);
              if (muted) sound.tick();
            }}
          >
            {muted ? '🔕' : '🎵'}
          </button>
        </div>
      </div>
      {error && <p className="prompt">{error}</p>}
      {!state && !error && <p className="prompt">Loading…</p>}
      {state && (
        <>
          <p className="prompt">{state.prompt}</p>
          {state.done ? (
            <Result state={state} onState={setState} />
          ) : (
            <Playing
              key={state.guesses.length}
              state={state}
              onState={setState}
            />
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
