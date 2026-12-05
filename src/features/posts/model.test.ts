import { describe, expect, it } from 'vitest';
import { getPostPath, selectNextPost, selectPublishedPosts, toPostId } from './model';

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

describe('selectNextPost', () => {
  it('returns null when no other posts exist', () => {
    const current = {
      id: toPostId('only-post'),
      tags: ['notes'],
      publishedAt: new Date('2026-12-05T00:00:00Z'),
    };

    expect(selectNextPost(current, [])).toBeNull();
    expect(selectNextPost(current, [current])).toBeNull();
  });

  it('prefers the candidate with the most shared tags case-insensitively', () => {
    const current = {
      id: toPostId('current'),
      tags: ['UX', 'Notes'],
      publishedAt: new Date('2026-12-05T00:00:00Z'),
    };
    const oneMatchNewer = {
      id: toPostId('one-match'),
      tags: ['notes', 'astro'],
      publishedAt: new Date('2026-12-10T00:00:00Z'),
    };
    const twoMatchOlder = {
      id: toPostId('two-match'),
      tags: ['notes', 'ux', 'UX'],
      publishedAt: new Date('2026-10-01T00:00:00Z'),
    };

    const result = selectNextPost(current, [current, oneMatchNewer, twoMatchOlder]);

    expect(result?.post.id).toBe('two-match');
    expect(result?.sharedTags).toEqual(['notes', 'ux']);
  });

  it('breaks equal shared-tag ties by newest publishedAt, then id ascending', () => {
    const current = {
      id: toPostId('current'),
      tags: ['notes'],
      publishedAt: new Date('2026-12-01T00:00:00Z'),
    };
    const olderSameTag = {
      id: toPostId('a-older'),
      tags: ['notes'],
      publishedAt: new Date('2026-11-01T00:00:00Z'),
    };
    const newerTieB = {
      id: toPostId('b-post'),
      tags: ['notes'],
      publishedAt: new Date('2026-12-05T00:00:00Z'),
    };
    const newerTieA = {
      id: toPostId('a-post'),
      tags: ['notes'],
      publishedAt: new Date('2026-12-05T00:00:00Z'),
    };

    const result = selectNextPost(current, [olderSameTag, newerTieB, newerTieA]);

    expect(result?.post.id).toBe('a-post');
    expect(result?.sharedTags).toEqual(['notes']);
  });

  it('falls back to newest other post with empty sharedTags when no tags match, without mutating input', () => {
    const current = {
      id: toPostId('current'),
      tags: ['ux'],
      publishedAt: new Date('2026-12-05T00:00:00Z'),
    };
    const olderOther = {
      id: toPostId('older-other'),
      tags: ['rust'],
      publishedAt: new Date('2026-06-01T00:00:00Z'),
    };
    const newerOther = {
      id: toPostId('newer-other'),
      tags: ['astro'],
      publishedAt: new Date('2026-11-15T00:00:00Z'),
    };
    const input = [olderOther, current, newerOther] as const;

    const result = selectNextPost(current, input);

    expect(result?.post.id).toBe('newer-other');
    expect(result?.sharedTags).toEqual([]);
    expect(input.map((p) => p.id)).toEqual(['older-other', 'current', 'newer-other']);
  });
});

