export type PostId = string & { readonly __brand: 'PostId' };

export function toPostId(raw: string): PostId {
  const trimmed = raw.trim().replace(/\.md$/, '');
  if (trimmed.length === 0) {
    throw new Error('PostId cannot be empty');
  }
  return trimmed as PostId;
}

export interface PostSummary {
  readonly id: PostId;
  readonly title: string;
  readonly description: string;
  readonly publishedAt: Date;
  readonly updatedAt?: Date;
  readonly tags: readonly string[];
  readonly draft: boolean;
  readonly readingTimeMinutes: number;
}

export function selectPublishedPosts<T extends { draft: boolean; publishedAt: Date }>(
  posts: readonly T[],
): T[] {
  return posts
    .filter((post) => !post.draft)
    .toSorted((a, b) => b.publishedAt.getTime() - a.publishedAt.getTime());
}

export function getPostPath(id: PostId): string {
  return `/posts/${id}`;
}

export interface NextPostRecommendation<T> {
  readonly post: T;
  readonly sharedTags: readonly string[];
}

export function selectNextPost<T extends Pick<PostSummary, 'id' | 'tags' | 'publishedAt'>>(
  current: T,
  posts: readonly T[],
): NextPostRecommendation<T> | null {
  const currentTagSet = new Set(
    current.tags.map((tag) => tag.trim().toLowerCase()).filter((tag) => tag.length > 0),
  );

  const ranked = posts
    .filter((candidate) => candidate.id !== current.id)
    .map((candidate): NextPostRecommendation<T> => {
      const seenShared = new Set<string>();
      const sharedTags: string[] = [];

      for (const rawTag of candidate.tags) {
        const trimmed = rawTag.trim();
        const normalized = trimmed.toLowerCase();
        if (normalized.length > 0 && currentTagSet.has(normalized) && !seenShared.has(normalized)) {
          seenShared.add(normalized);
          sharedTags.push(trimmed);
        }
      }

      return { post: candidate, sharedTags };
    })
    .toSorted((a, b) => {
      const tagDiff = b.sharedTags.length - a.sharedTags.length;
      if (tagDiff !== 0) {
        return tagDiff;
      }

      const dateDiff = b.post.publishedAt.getTime() - a.post.publishedAt.getTime();
      if (dateDiff !== 0) {
        return dateDiff;
      }

      return a.post.id.localeCompare(b.post.id);
    });

  return ranked[0] ?? null;
}

