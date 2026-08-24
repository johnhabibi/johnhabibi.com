import { describe, expect, it } from 'vitest';
import { composeHomepage } from '../lib/composition';
import type { CompositionPiece } from '../lib/types';

function piece(overrides: Partial<CompositionPiece> & Pick<CompositionPiece, 'id' | 'slug' | 'title'>): CompositionPiece {
  return {
    summary: 'Summary',
    publishedAt: new Date('2026-01-01T00:00:00Z'),
    type: 'essay',
    themes: [],
    mediaCount: 0,
    hasDominantMedia: false,
    ...overrides,
  };
}

const pieces = [
  piece({ id: 'new', slug: 'new', title: 'New', publishedAt: new Date('2026-03-01T00:00:00Z'), themes: ['memory'] }),
  piece({ id: 'recent', slug: 'recent', title: 'Recent', publishedAt: new Date('2026-02-01T00:00:00Z') }),
  piece({ id: 'related', slug: 'related', title: 'Related', publishedAt: new Date('2025-01-01T00:00:00Z'), themes: ['memory'] }),
];

describe('composeHomepage', () => {
  it('always promotes the newest published piece', () => {
    expect(composeHomepage([...pieces].reverse())?.feature.id).toBe('new');
  });

  it('is stable for the same release state', () => {
    expect(composeHomepage(pieces)).toEqual(composeHomepage(pieces));
  });

  it('changes its seed when a new feature is released', () => {
    const next = piece({ id: 'next', slug: 'next', title: 'Next', publishedAt: new Date('2026-04-01T00:00:00Z') });
    expect(composeHomepage([next, ...pieces])?.seed).not.toBe(composeHomepage(pieces)?.seed);
  });

  it('returns no composition before the first publication', () => {
    expect(composeHomepage([])).toBeNull();
  });
});
