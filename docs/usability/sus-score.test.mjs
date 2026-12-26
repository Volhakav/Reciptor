import assert from 'node:assert/strict';
import { test } from 'node:test';
import { interpret, parseCsv, summarize, susScore } from './sus-score.mjs';

test('best possible answers score 100, worst score 0', () => {
  assert.equal(susScore([5, 1, 5, 1, 5, 1, 5, 1, 5, 1]), 100);
  assert.equal(susScore([1, 5, 1, 5, 1, 5, 1, 5, 1, 5]), 0);
});

test('all neutral answers score 50', () => {
  assert.equal(susScore([3, 3, 3, 3, 3, 3, 3, 3, 3, 3]), 50);
});

test('a hand-calculated example: 4,2,4,2,4,2,4,2,4,2 -> 75', () => {
  // odd items: (4-1)*5 = 15, even items: (5-2)*5 = 15, sum 30 * 2.5
  assert.equal(susScore([4, 2, 4, 2, 4, 2, 4, 2, 4, 2]), 75);
});

test('rejects the wrong number of answers and out-of-range values', () => {
  assert.throws(() => susScore([1, 2, 3]), /exactly 10/);
  assert.throws(() => susScore([6, 1, 1, 1, 1, 1, 1, 1, 1, 1]), /q1/);
  assert.throws(() => susScore([3, 3, 3, 3, 3, 3, 3, 3, 3, 0]), /q10/);
  assert.throws(() => susScore([3, 3, 3.5, 3, 3, 3, 3, 3, 3, 3]), /q3/);
});

test('summarizes mean, median and sample standard deviation', () => {
  const stats = summarize([60, 70, 80, 90]);
  assert.equal(stats.mean, 75);
  assert.equal(stats.median, 75);
  assert.ok(Math.abs(stats.sd - 12.9099) < 0.001);
  assert.deepEqual([stats.min, stats.max, stats.n], [60, 90, 4]);
  assert.equal(summarize([50]).sd, 0);
});

test('interprets the score bands', () => {
  assert.match(interpret(90), /excellent/);
  assert.match(interpret(82), /grade A/);
  assert.match(interpret(70), /above the 68 average/);
  assert.match(interpret(55), /marginal/);
  assert.match(interpret(30), /poor/);
});

test('parses a CSV, skipping comments and blank lines', () => {
  const rows = parseCsv(
    '# comment\nparticipant,q1,q2,q3,q4,q5,q6,q7,q8,q9,q10\n\nAnna,5,1,5,1,5,1,5,1,5,1\n',
  );
  assert.equal(rows.length, 1);
  assert.equal(rows[0].participant, 'Anna');
  assert.equal(susScore(rows[0].answers), 100);
});

test('parseCsv reports a missing question column', () => {
  assert.throws(() => parseCsv('participant,q1,q2\nA,1,2'), /q1 \.\.\. q10/);
});
