import test from 'node:test';
import assert from 'node:assert/strict';
import {
  competitionRank,
  dayKey,
  hashString,
  mulberry32,
  nextStreak,
  previousDay,
  shuffle,
} from './logic.ts';

test('dayKey is the UTC calendar date', () => {
  assert.equal(dayKey(new Date('2026-12-10T23:59:59Z')), '2026-12-10');
  // 00:30 in IST is still the previous UTC day, which is what every player shares.
  assert.equal(dayKey(new Date('2026-12-10T00:30:00+05:30')), '2026-12-09');
});

test('hashString is stable across runs', () => {
  assert.equal(hashString('sleuth-2026-12-10'), 4205754707);
  assert.notEqual(hashString('sleuth-2026-12-10'), hashString('sleuth-2026-12-11'));
});

test('mulberry32 repeats for a given seed and stays in [0, 1)', () => {
  const a = mulberry32(12345);
  const b = mulberry32(12345);
  for (let i = 0; i < 5; i++) {
    const v = a();
    assert.equal(v, b());
    assert.ok(v >= 0 && v < 1);
  }
  assert.notEqual(mulberry32(1)(), mulberry32(2)());
});

test('shuffle is deterministic per seed, keeps every element, and does not mutate input', () => {
  const input = ['a', 'b', 'c', 'd', 'e'];
  const once = shuffle(input, mulberry32(99));
  const twice = shuffle(input, mulberry32(99));
  assert.deepEqual(once, twice);
  assert.deepEqual([...once].sort(), [...input].sort());
  assert.deepEqual(input, ['a', 'b', 'c', 'd', 'e']);
});

test('previousDay crosses month and year boundaries', () => {
  assert.equal(previousDay('2026-12-10'), '2026-12-09');
  assert.equal(previousDay('2026-01-01'), '2025-12-31');
  assert.equal(previousDay('2026-03-01'), '2026-02-28');
});

test('nextStreak continues on consecutive days and resets after a gap', () => {
  assert.equal(nextStreak('2026-12-09', '2026-12-10', 4), 5);
  assert.equal(nextStreak('2026-12-10', '2026-12-10', 4), 4); // same day replay
  assert.equal(nextStreak('2026-12-01', '2026-12-10', 4), 1); // missed days
  assert.equal(nextStreak('', '2026-12-10', 0), 1); // first ever play
});

test('competitionRank gives tied players the same rank', () => {
  const rows = [
    { member: 'ana', score: 3 },
    { member: 'bo', score: 3 },
    { member: 'cy', score: 2 },
    { member: 'di', score: 1 },
  ];
  assert.equal(competitionRank(rows, 'ana'), 1);
  assert.equal(competitionRank(rows, 'bo'), 1);
  assert.equal(competitionRank(rows, 'cy'), 3);
  assert.equal(competitionRank(rows, 'di'), 4);
  assert.equal(competitionRank(rows, 'nobody'), null);
});
