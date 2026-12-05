import { getCollection, render, type CollectionEntry } from 'astro:content';
import { estimateReadingTimeMinutes } from '@lib/reading-time';
import { selectPublishedPosts, toPostId, type PostSummary } from './model';

export interface PublishedPost extends PostSummary {
  readonly entry: CollectionEntry<'posts'>;
}

function toPublishedPost(entry: CollectionEntry<'posts'>): PublishedPost {
  const summary: PublishedPost = {
    id: toPostId(entry.id),
    title: entry.data.title,
    description: entry.data.description,
    publishedAt: entry.data.publishedAt,
    ...(entry.data.updatedAt ? { updatedAt: entry.data.updatedAt } : {}),
    tags: entry.data.tags,
    draft: entry.data.draft,
    readingTimeMinutes: estimateReadingTimeMinutes(entry.body ?? ''),
    entry,
  };
  return summary;
}

export async function getPublishedPosts(): Promise<PublishedPost[]> {
  const entries = await getCollection('posts');
  return selectPublishedPosts(entries.map(toPublishedPost));
}

export function renderPost(post: PublishedPost) {
  return render(post.entry);
}
