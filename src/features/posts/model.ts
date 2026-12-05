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
