import { describe, expect, it } from 'vitest';
import { estimateReadingTimeMinutes } from './reading-time';

describe('estimateReadingTimeMinutes', () => {
  it('returns at least 1 minute for empty or whitespace input', () => {
    expect(estimateReadingTimeMinutes('')).toBe(1);
    expect(estimateReadingTimeMinutes('   \n\t  ')).toBe(1);
  });

  it('returns 1 minute for short posts under 200 words', () => {
    expect(estimateReadingTimeMinutes('Hello world from low orbit.')).toBe(1);
  });

  it('rounds up based on 200 words per minute', () => {
    const fourHundredFiftyWords = Array.from({ length: 450 }, () => 'word').join(' ');
    expect(estimateReadingTimeMinutes(fourHundredFiftyWords)).toBe(3);
  });
});
