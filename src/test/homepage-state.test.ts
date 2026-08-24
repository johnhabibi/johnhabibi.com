import { describe, expect, it } from 'vitest';
import {
  createHomepageState,
  snapshotHashIsValid,
  snapshotToComposition,
  type HomepageSnapshotPiece,
} from '../lib/homepage-state';
import type { HomepageComposition } from '../lib/types';

const feature: HomepageSnapshotPiece = {
  id: 'release-one',
  slug: 'release-one',
  title: 'Release One',
  summary: 'The first release.',
  publishedAt: '2026-08-24T12:00:00.000Z',
  type: 'essay',
  themes: ['memory'],
  sourcePath: 'content/pieces/release-one/piece.mdx',
  sourceSha256: 'a'.repeat(64),
  media: [],
};

const supporting: HomepageSnapshotPiece = {
  ...feature,
  id: 'supporting-work',
  slug: 'supporting-work',
  title: 'Supporting Work',
  summary: 'A related work.',
  publishedAt: '2026-08-23T12:00:00.000Z',
  sourcePath: 'content/pieces/supporting-work/piece.mdx',
  sourceSha256: 'b'.repeat(64),
};

const composition: HomepageComposition = {
  seed: 42,
  feature: {
    id: feature.id,
    slug: feature.slug,
    title: feature.title,
    summary: feature.summary,
    publishedAt: new Date(feature.publishedAt),
    type: feature.type,
    themes: feature.themes,
    mediaCount: 0,
    hasDominantMedia: false,
  },
  family: 'text-dominant',
  supporting: [{
    piece: {
      id: supporting.id,
      slug: supporting.slug,
      title: supporting.title,
      summary: supporting.summary,
      publishedAt: new Date(supporting.publishedAt),
      type: supporting.type,
      themes: supporting.themes,
      mediaCount: 0,
      hasDominantMedia: false,
    },
    role: 'field',
    scale: 'medium',
    overlap: 'none',
  }],
  texture: 'light',
  fallback: false,
};

function makeSnapshot() {
  return createHomepageState({
    snapshotId: 'release-release-one',
    createdAt: '2026-08-24T12:01:00.000Z',
    composition,
    pieces: new Map([[feature.id, feature], [supporting.id, supporting]]),
  });
}

describe('homepage state snapshots', () => {
  it('seals the resolved state with a verifiable content hash', () => {
    const snapshot = makeSnapshot();
    expect(snapshotHashIsValid(snapshot)).toBe(true);
    expect(snapshot.rendererVersion).toBe('1.0.0');
  });

  it('detects any mutation to resolved historical state', () => {
    const snapshot = makeSnapshot();
    const changed = structuredClone(snapshot);
    changed.composition.feature.title = 'Changed later';
    expect(snapshotHashIsValid(changed)).toBe(false);
  });

  it('reconstructs a composition without current piece data or the composition engine', () => {
    const restored = snapshotToComposition(makeSnapshot());
    expect(restored.feature.title).toBe('Release One');
    expect(restored.supporting[0]?.piece.title).toBe('Supporting Work');
    expect(restored.family).toBe('text-dominant');
  });

  it('produces the same sealed state for identical resolved inputs', () => {
    expect(makeSnapshot()).toEqual(makeSnapshot());
  });
});
