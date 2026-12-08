import { test } from 'node:test';
import assert from 'node:assert/strict';
import { biggestMiss, bordaOrder, correctCount, isRanking } from './crowdScoring.ts';

test('isRanking validates permutations', () => {
  assert.ok(isRanking([0, 1, 2, 3, 4]));
  assert.ok(!isRanking([0, 1, 2, 3, 3]));
  assert.ok(!isRanking([0, 1, 2, 3]));
  assert.ok(!isRanking([0, 1, 2, 3, 5]));
  assert.ok(!isRanking('01234'));
});

test('bordaOrder aggregates and breaks ties toward the truth', () => {
  assert.deepEqual(bordaOrder([[4, 3, 2, 1, 0]]), [4, 3, 2, 1, 0]);
  assert.deepEqual(bordaOrder([[0, 1, 2, 3, 4], [4, 3, 2, 1, 0]]), [0, 1, 2, 3, 4]);
  assert.deepEqual(bordaOrder([]), [0, 1, 2, 3, 4]);
  assert.deepEqual(
    bordaOrder([[2, 0, 1, 3, 4], [2, 0, 1, 3, 4], [0, 2, 1, 3, 4]]),
    [2, 0, 1, 3, 4]
  );
});

test('correctCount counts slots matching the truth', () => {
  assert.equal(correctCount([0, 1, 2, 3, 4]), 5);
  assert.equal(correctCount([1, 0, 2, 3, 4]), 3);
  assert.equal(correctCount([4, 3, 2, 1, 0]), 1);
});

test('biggestMiss finds the worst-placed item', () => {
  assert.equal(biggestMiss([0, 1, 2, 3, 4]), null);
  assert.deepEqual(biggestMiss([4, 0, 1, 2, 3]), { item: 4, crowd: 1, truth: 5 });
  assert.deepEqual(biggestMiss([1, 0, 2, 3, 4]), { item: 0, crowd: 2, truth: 1 });
});
