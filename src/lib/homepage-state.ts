import { createHash } from 'node:crypto';
import { z } from 'zod';
import type { HomepageComposition } from './types.ts';

export const HOMEPAGE_STATE_SCHEMA_VERSION = 1 as const;
export const COMPOSITION_ENGINE_VERSION = '1.0.0' as const;
export const HOMEPAGE_RENDERER_VERSION = '1.0.0' as const;

const pieceTypeSchema = z.enum([
  'essay',
  'note',
  'poem',
  'liturgy',
  'photo',
  'photo-essay',
  'fragment',
  'audio',
  'video',
  'mixed',
]);

const compositionFamilySchema = z.enum([
  'image-dominant',
  'text-dominant',
  'sparse',
  'dense',
  'horizontal',
  'fragmented',
  'typographic',
  'sequence-led',
  'mixed-media',
  'fallback',
]);

export const snapshotMediaSchema = z.object({
  kind: z.enum(['image', 'audio', 'video']),
  source: z.string().min(1),
  repositoryPath: z.string().min(1),
  sha256: z.string().regex(/^[a-f0-9]{64}$/),
  alt: z.string().optional(),
  caption: z.string().optional(),
  credit: z.string().optional(),
  aspectRatio: z.number().positive().optional(),
  orientation: z.enum(['portrait', 'landscape', 'square']).optional(),
});

export const homepageSnapshotPieceSchema = z.object({
  id: z.string().min(1),
  slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  title: z.string().min(1),
  summary: z.string().min(1),
  publishedAt: z.iso.datetime(),
  type: pieceTypeSchema,
  themes: z.array(z.string()),
  density: z.enum(['sparse', 'balanced', 'dense']).optional(),
  homepageWeight: z.number().min(0).max(1).optional(),
  sourcePath: z.string().min(1),
  sourceSha256: z.string().regex(/^[a-f0-9]{64}$/),
  media: z.array(snapshotMediaSchema),
});

const snapshotCoreSchema = z.object({
  schemaVersion: z.literal(HOMEPAGE_STATE_SCHEMA_VERSION),
  engineVersion: z.string().min(1),
  rendererVersion: z.string().min(1),
  snapshotId: z.string().regex(/^release-[a-z0-9]+(?:-[a-z0-9]+)*$/),
  createdAt: z.iso.datetime(),
  release: z.object({
    pieceId: z.string().min(1),
    slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
    publishedAt: z.iso.datetime(),
  }),
  composition: z.object({
    seed: z.number().int().nonnegative(),
    family: compositionFamilySchema,
    texture: z.enum(['none', 'light', 'medium']),
    fallback: z.boolean(),
    feature: homepageSnapshotPieceSchema,
    supporting: z.array(z.object({
      piece: homepageSnapshotPieceSchema,
      role: z.enum(['anchor', 'field', 'fragment', 'reference']),
      scale: z.enum(['small', 'medium', 'large']),
      overlap: z.enum(['none', 'slight', 'moderate']),
    })),
  }),
});

export const homepageStateSchema = snapshotCoreSchema.extend({
  integrity: z.object({
    snapshotSha256: z.string().regex(/^[a-f0-9]{64}$/),
  }),
});

export type HomepageSnapshotPiece = z.infer<typeof homepageSnapshotPieceSchema>;
export type HomepageStateSnapshot = z.infer<typeof homepageStateSchema>;
export type HomepageStateCore = z.infer<typeof snapshotCoreSchema>;

function sortForCanonicalJson(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(sortForCanonicalJson);
  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value)
        .sort(([left], [right]) => left.localeCompare(right))
        .map(([key, child]) => [key, sortForCanonicalJson(child)]),
    );
  }
  return value;
}

export function canonicalJson(value: unknown): string {
  return JSON.stringify(sortForCanonicalJson(value));
}

export function sha256(value: string | Uint8Array): string {
  return createHash('sha256').update(value).digest('hex');
}

export function computeSnapshotHash(core: HomepageStateCore): string {
  return sha256(canonicalJson(core));
}

export function sealHomepageState(core: HomepageStateCore): HomepageStateSnapshot {
  const parsed = snapshotCoreSchema.parse(core);
  return homepageStateSchema.parse({
    ...parsed,
    integrity: { snapshotSha256: computeSnapshotHash(parsed) },
  });
}

export function snapshotHashIsValid(snapshot: HomepageStateSnapshot): boolean {
  const { integrity: _integrity, ...core } = snapshot;
  return snapshot.integrity.snapshotSha256 === computeSnapshotHash(core);
}

export function createHomepageState(options: {
  snapshotId: string;
  createdAt: string;
  composition: HomepageComposition;
  pieces: ReadonlyMap<string, HomepageSnapshotPiece>;
  engineVersion?: string;
}): HomepageStateSnapshot {
  const { composition, pieces } = options;
  const feature = pieces.get(composition.feature.id);
  if (!feature) throw new Error(`Snapshot data is missing for feature ${composition.feature.id}.`);

  const supporting = composition.supporting.map((placement) => {
    const piece = pieces.get(placement.piece.id);
    if (!piece) throw new Error(`Snapshot data is missing for supporting piece ${placement.piece.id}.`);
    return { piece, role: placement.role, scale: placement.scale, overlap: placement.overlap };
  });

  return sealHomepageState({
    schemaVersion: HOMEPAGE_STATE_SCHEMA_VERSION,
    engineVersion: options.engineVersion ?? COMPOSITION_ENGINE_VERSION,
    rendererVersion: HOMEPAGE_RENDERER_VERSION,
    snapshotId: options.snapshotId,
    createdAt: options.createdAt,
    release: {
      pieceId: feature.id,
      slug: feature.slug,
      publishedAt: feature.publishedAt,
    },
    composition: {
      seed: composition.seed,
      family: composition.family,
      texture: composition.texture,
      fallback: composition.fallback,
      feature,
      supporting,
    },
  });
}

export function snapshotToComposition(snapshot: HomepageStateSnapshot): HomepageComposition {
  const toPiece = (piece: HomepageSnapshotPiece) => ({
    id: piece.id,
    slug: piece.slug,
    title: piece.title,
    summary: piece.summary,
    publishedAt: new Date(piece.publishedAt),
    type: piece.type,
    themes: piece.themes,
    mediaCount: piece.media.length,
    hasDominantMedia: piece.media.length > 0,
    density: piece.density,
    homepageWeight: piece.homepageWeight,
  });

  return {
    seed: snapshot.composition.seed,
    feature: toPiece(snapshot.composition.feature),
    family: snapshot.composition.family,
    supporting: snapshot.composition.supporting.map((placement) => ({
      piece: toPiece(placement.piece),
      role: placement.role,
      scale: placement.scale,
      overlap: placement.overlap,
    })),
    texture: snapshot.composition.texture,
    fallback: snapshot.composition.fallback,
  };
}
