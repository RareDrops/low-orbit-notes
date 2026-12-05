import { describe, expect, it } from 'vitest';
import { normalizeBase, stripBase, withBase } from './site-path';

describe('normalizeBase', () => {
  it('returns "/" for empty or slash-only inputs', () => {
    expect(normalizeBase('')).toBe('/');
    expect(normalizeBase('   ')).toBe('/');
    expect(normalizeBase('/')).toBe('/');
    expect(normalizeBase('///')).toBe('/');
  });

  it('normalizes leading and trailing slashes around a subpath', () => {
    expect(normalizeBase('/low-orbit-notes')).toBe('/low-orbit-notes');
    expect(normalizeBase('/low-orbit-notes/')).toBe('/low-orbit-notes');
    expect(normalizeBase('low-orbit-notes')).toBe('/low-orbit-notes');
    expect(normalizeBase('  //low-orbit-notes//  ')).toBe('/low-orbit-notes');
  });
});

describe('withBase', () => {
  it('keeps root-relative paths unchanged when base is root or empty', () => {
    expect(withBase('/', '/')).toBe('/');
    expect(withBase('/', '')).toBe('/');
    expect(withBase('/about', '/')).toBe('/about');
    expect(withBase('about', '/')).toBe('/about');
    expect(withBase('/favicon.svg', '/')).toBe('/favicon.svg');
  });

  it('prefixes root, page, and asset paths with the normalized subpath', () => {
    expect(withBase('/', '/low-orbit-notes')).toBe('/low-orbit-notes/');
    expect(withBase('/', '/low-orbit-notes/')).toBe('/low-orbit-notes/');
    expect(withBase('/about', '/low-orbit-notes')).toBe('/low-orbit-notes/about');
    expect(withBase('/about', '/low-orbit-notes/')).toBe('/low-orbit-notes/about');
    expect(withBase('about', '/low-orbit-notes')).toBe('/low-orbit-notes/about');
    expect(withBase('/posts/hello-low-orbit', '/low-orbit-notes/')).toBe(
      '/low-orbit-notes/posts/hello-low-orbit',
    );
    expect(withBase('/favicon.svg', '/low-orbit-notes/')).toBe('/low-orbit-notes/favicon.svg');
  });
});

describe('stripBase', () => {
  it('returns pathname unchanged (or "/" when empty) for root or empty base', () => {
    expect(stripBase('/', '/')).toBe('/');
    expect(stripBase('', '/')).toBe('/');
    expect(stripBase('/about', '')).toBe('/about');
    expect(stripBase('/posts/hello-low-orbit', '/')).toBe('/posts/hello-low-orbit');
  });

  it('strips matching subpath prefixes cleanly', () => {
    expect(stripBase('/low-orbit-notes', '/low-orbit-notes')).toBe('/');
    expect(stripBase('/low-orbit-notes/', '/low-orbit-notes/')).toBe('/');
    expect(stripBase('/low-orbit-notes/about', '/low-orbit-notes/')).toBe('/about');
    expect(stripBase('/low-orbit-notes/about/', '/low-orbit-notes')).toBe('/about/');
    expect(stripBase('/low-orbit-notes/posts/hello-low-orbit', '/low-orbit-notes/')).toBe(
      '/posts/hello-low-orbit',
    );
  });

  it('does not strip partial segment overlaps or non-matching paths', () => {
    expect(stripBase('/low-orbit-notes-extra', '/low-orbit-notes')).toBe(
      '/low-orbit-notes-extra',
    );
    expect(stripBase('/low-orbit-notes-extra/about', '/low-orbit-notes/')).toBe(
      '/low-orbit-notes-extra/about',
    );
    expect(stripBase('/about', '/low-orbit-notes')).toBe('/about');
    expect(stripBase('', '/low-orbit-notes')).toBe('/');
  });
});
