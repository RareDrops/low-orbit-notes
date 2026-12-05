import { describe, expect, it } from 'vitest';
import { formatUtcDate, toIsoDate } from './format-date';

describe('formatUtcDate', () => {
  it('formats a midnight UTC date without shifting to the previous day', () => {
    const date = new Date('2026-12-05T00:00:00.000Z');
    expect(formatUtcDate(date)).toBe('Dec 5, 2026');
  });

  it('formats a late-evening UTC timestamp in UTC', () => {
    const date = new Date('2026-01-31T23:59:59.000Z');
    expect(formatUtcDate(date)).toBe('Jan 31, 2026');
  });
});

describe('toIsoDate', () => {
  it('returns YYYY-MM-DD in UTC', () => {
    const date = new Date('2026-12-05T00:00:00.000Z');
    expect(toIsoDate(date)).toBe('2026-12-05');
  });
});
