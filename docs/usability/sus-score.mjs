#!/usr/bin/env node
// Computes System Usability Scale (SUS) scores from a CSV of questionnaire answers.
//
//   node docs/usability/sus-score.mjs docs/usability/responses.csv
//
// CSV: header "participant,q1,...,q10"; every answer is an integer 1-5
// (1 = strongly disagree, 5 = strongly agree).

import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

export const QUESTION_COUNT = 10;

/** SUS score (0-100) for one participant's ten answers. */
export function susScore(answers) {
  if (!Array.isArray(answers) || answers.length !== QUESTION_COUNT) {
    throw new Error(`SUS needs exactly ${QUESTION_COUNT} answers, got ${answers?.length ?? 0}`);
  }
  answers.forEach((value, index) => {
    if (!Number.isInteger(value) || value < 1 || value > 5) {
      throw new Error(`Answer q${index + 1} must be an integer from 1 to 5, got "${value}"`);
    }
  });

  // Odd (positively worded) items contribute value-1, even (negatively worded) 5-value.
  const contributions = answers.map((value, index) => (index % 2 === 0 ? value - 1 : 5 - value));
  return contributions.reduce((sum, value) => sum + value, 0) * 2.5;
}

/** Adjective / grade bands from Bangor, Kortum & Miller (2009) and Sauro & Lewis. */
export function interpret(score) {
  if (score >= 85) return 'excellent (best imaginable)';
  if (score >= 80.3) return 'very good (grade A)';
  if (score >= 68) return 'good - above the 68 average (grade B/C)';
  if (score >= 51) return 'marginal - below average (grade D)';
  return 'poor (grade F)';
}

export function summarize(scores) {
  if (scores.length === 0) throw new Error('No responses to summarize');
  const mean = scores.reduce((a, b) => a + b, 0) / scores.length;
  const sorted = [...scores].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  const median = sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
  const variance =
    scores.length > 1
      ? scores.reduce((sum, s) => sum + (s - mean) ** 2, 0) / (scores.length - 1)
      : 0;
  return {
    n: scores.length,
    mean,
    median,
    sd: Math.sqrt(variance),
    min: sorted[0],
    max: sorted[sorted.length - 1],
  };
}

/** Parses the CSV text into [{ participant, answers }]. */
export function parseCsv(text) {
  const rows = text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith('#'));
  if (rows.length < 2) throw new Error('CSV needs a header and at least one response row');

  const header = rows[0].split(',').map((cell) => cell.trim().toLowerCase());
  const columns = Array.from({ length: QUESTION_COUNT }, (_, i) => header.indexOf(`q${i + 1}`));
  if (columns.includes(-1)) throw new Error('Header must contain columns q1 ... q10');
  const nameColumn = header.indexOf('participant');

  return rows.slice(1).map((row, index) => {
    const cells = row.split(',').map((cell) => cell.trim());
    return {
      participant: nameColumn >= 0 ? cells[nameColumn] : `P${index + 1}`,
      answers: columns.map((column) => Number(cells[column])),
    };
  });
}

function main(path) {
  const results = parseCsv(readFileSync(path, 'utf8')).map(({ participant, answers }) => ({
    participant,
    score: susScore(answers),
  }));

  console.log('Participant   SUS');
  for (const { participant, score } of results)
    console.log(`${participant.padEnd(12)}  ${score.toFixed(1)}`);

  const stats = summarize(results.map((r) => r.score));
  console.log('\nParticipants : ' + stats.n);
  console.log('Mean SUS     : ' + stats.mean.toFixed(1) + '  -> ' + interpret(stats.mean));
  console.log('Median       : ' + stats.median.toFixed(1));
  console.log('Std. dev.    : ' + stats.sd.toFixed(1));
  console.log('Range        : ' + stats.min.toFixed(1) + ' - ' + stats.max.toFixed(1));
  if (stats.n < 5)
    console.log('\nNote: fewer than 5 participants - treat the result as indicative only.');
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  if (!process.argv[2]) {
    console.error('Usage: node docs/usability/sus-score.mjs <responses.csv>');
    process.exit(1);
  }
  try {
    main(process.argv[2]);
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
}
