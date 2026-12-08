import { MAX_TRIES, type StateResponse } from '../../shared/api';

/** Builds the comment a player can post. Reddit markdown; the blunder is spoiler-tagged. */
export const buildShare = (s: StateResponse): string => {
  const cc = s.crowdCheck;
  const lines: string[] = [];
  lines.push(`**🐔 Pecking Order #${s.day}: ${s.prompt}**`);

  const solved = s.won
    ? `Solved in ${s.guesses.length}/${MAX_TRIES}`
    : `Couldn't crack it (${MAX_TRIES}/${MAX_TRIES})`;
  if (cc?.ready && cc.crowdGut !== null) {
    const verdict =
      cc.verdict === 'beat'
        ? '**I beat the crowd** 👑'
        : cc.verdict === 'tied'
          ? 'I tied the crowd 🤝'
          : 'the crowd got me 😔';
    lines.push(`My gut: ${cc.yourGut}/5 · Reddit's gut: ${cc.crowdGut}/5 → ${verdict}`);
  } else {
    lines.push(`My gut: ${cc?.yourGut ?? 0}/5 · the crowd is still forming`);
  }
  lines.push(solved);

  const rows = s.guesses
    .map((g) => g.correct.map((c) => (c ? '🟩' : '⬛')).join(''))
    .join('  \n');
  lines.push(rows);

  if (cc?.blunder) {
    lines.push(
      `>!Reddit put ${cc.blunder.label} at #${cc.blunder.crowd}. It's actually #${cc.blunder.truth}. Who else fell for it?!<`
    );
  }
  lines.push('Think you can beat Reddit\'s gut? Play today\'s puzzle, then tell me where you went wrong.');
  return lines.join('\n\n');
};
