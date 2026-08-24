import { getCollection, type CollectionEntry } from 'astro:content';
import type { CompositionPiece } from './types';

export type PieceEntry = CollectionEntry<'pieces'>;

export async function getPublishedPieces(): Promise<PieceEntry[]> {
  const pieces = await getCollection('pieces', ({ data }) => data.status === 'published');
  return pieces.sort((left, right) => right.data.published_at.getTime() - left.data.published_at.getTime());
}

export function toCompositionPiece(entry: PieceEntry): CompositionPiece {
  return {
    id: entry.data.id,
    slug: entry.data.slug,
    title: entry.data.title,
    summary: entry.data.summary,
    publishedAt: entry.data.published_at,
    type: entry.data.type,
    themes: entry.data.themes,
    mediaCount: entry.data.media.length,
    hasDominantMedia: Boolean(entry.data.presentation.dominant_media || entry.data.media.length),
    density: entry.data.presentation.density,
    homepageWeight: entry.data.presentation.homepage_weight,
  };
}

export function formatPublicationDate(date: Date): string {
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  }).format(date);
}
