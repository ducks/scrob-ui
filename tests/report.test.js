import test from 'node:test';
import assert from 'node:assert/strict';
import { activityBuckets, validateRange, yearToDate } from '../src/lib/report.js';

test('inclusive dates, leap day, invalid and reversed input', () => {
  assert.equal(validateRange('2026-12-31', '2026-12-31'), '');
  assert.equal(validateRange('2024-02-29', '2024-03-01'), '');
  for (const range of [
    ['2026-02-29', '2026-03-01'], ['2026-1-01', '2026-01-02'],
    ['2026-02-01', '2026-01-01'], ['', '2026-01-01'],
    ['2000-01-01', '2026-01-01'],
  ]) assert.ok(validateRange(...range));
});

test('short reports preserve daily zero counts', () => {
  const days = [{ date: '2026-01-01', count: 0 }, { date: '2026-01-02', count: 7 }];
  assert.deepEqual(activityBuckets(days), days);
});

test('monthly aggregation preserves totals across years and partial months', () => {
  const days = Array.from({ length: 32 }, (_, i) => ({
    date: new Date(Date.UTC(2025, 11, 20 + i)).toISOString().slice(0, 10),
    count: i % 3,
  }));
  const months = activityBuckets(days);
  assert.deepEqual(months.map((m) => m.date), ['2025-12', '2026-01']);
  assert.equal(months.reduce((sum, m) => sum + m.count, 0), days.reduce((sum, d) => sum + d.count, 0));
});

test('year-to-date uses UTC and rolls over automatically', () => {
  assert.deepEqual(yearToDate(new Date('2026-11-26T20:00:00Z')), {
    start: '2026-01-01', end: '2026-11-26',
  });
  assert.deepEqual(yearToDate(new Date('2027-01-01T00:00:00Z')), {
    start: '2027-01-01', end: '2027-01-01',
  });
});
