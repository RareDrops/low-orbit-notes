import { describe, expect, it } from 'vitest';
import { getPostPath, selectPublishedPosts, toPostId } from './model';

describe('toPostId', () => {
  it('normalizes trailing .md suffix and whitespace', () => {
    expect(toPostId(' hello-low-orbit.md ')).toBe('hello-low-orbit');
  });

  it('throws when raw post id is empty', () => {
    expect(() => toPostId('   ')).toThrow('PostId cannot be empty');
  });
});

describe('getPostPath', () => {
  it('builds the canonical post route', () => {
    const id = toPostId('hello-low-orbit');
    expect(getPostPath(id)).toBe('/posts/hello-low-orbit');
  });
});

describe('selectPublishedPosts', () => {
  it('excludes drafts, sorts newest-first, and does not mutate input', () => {
    const older = { id: 'older', draft: false, publishedAt: new Date('2026-01-10T00:00:00Z') };
    const draft = { id: 'draft', draft: true, publishedAt: new Date('2026-12-10T00:00:00Z') };
    const newer = { id: 'newer', draft: false, publishedAt: new Date('2026-12-05T00:00:00Z') };

    const input = [older, draft, newer] as const;
    const result = selectPublishedPosts(input);

    expect(result.map((p) => p.id)).toEqual(['newer', 'older']);
    expect(input.map((p) => p.id)).toEqual(['older', 'draft', 'newer']);
  });
});
