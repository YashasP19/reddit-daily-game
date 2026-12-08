import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  biggestDisagreement,
  bordaOrder,
  contrarian,
  isRanking,
  similarity,
} from './crowdScoring.ts';

test('isRanking validates permutations', () => {
  assert.ok(isRanking([0, 1, 2, 3, 4]));
  assert.ok(!isRanking([0, 1, 2, 3, 3]));
  assert.ok(!isRanking([0, 1, 2, 3]));
  assert.ok(!isRanking([0, 1, 2, 3, 5]));
  assert.ok(!isRanking('01234'));
});

test('bordaOrder aggregates and breaks ties by canonical index', () => {
  assert.deepEqual(bordaOrder([[4, 3, 2, 1, 0]]), [4, 3, 2, 1, 0]);
  assert.deepEqual(bordaOrder([[0, 1, 2, 3, 4], [4, 3, 2, 1, 0]]), [0, 1, 2, 3, 4]);
  assert.deepEqual(bordaOrder([]), [0, 1, 2, 3, 4]);
  assert.deepEqual(
    bordaOrder([[2, 0, 1, 3, 4], [2, 0, 1, 3, 4], [0, 2, 1, 3, 4]]),
    [2, 0, 1, 3, 4]
  );
});

test('similarity: identical = 100, reversed = 0', () => {
  assert.equal(similarity([0, 1, 2, 3, 4], [0, 1, 2, 3, 4]), 100);
  assert.equal(similarity([4, 3, 2, 1, 0], [0, 1, 2, 3, 4]), 0);
  assert.equal(similarity([1, 0, 2, 3, 4], [0, 1, 2, 3, 4]), 83);
});

test('contrarian scores the crowd bottom two', () => {
  const crowd = [0, 1, 2, 3, 4];
  assert.equal(contrarian([0, 1, 2, 3, 4], crowd).score, 100);
  assert.deepEqual(contrarian([0, 1, 2, 3, 4], crowd).items, [3, 4]);
  assert.equal(contrarian([3, 4, 0, 1, 2], crowd).score, 25);
});

test('biggestDisagreement', () => {
  assert.equal(biggestDisagreement([0, 1, 2, 3, 4], [0, 1, 2, 3, 4]), null);
  assert.deepEqual(biggestDisagreement([4, 0, 1, 2, 3], [0, 1, 2, 3, 4]), {
    item: 4,
    yours: 1,
    crowd: 5,
  });
});
