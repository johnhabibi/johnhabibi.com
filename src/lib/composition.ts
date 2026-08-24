import type {
  CompositionFamily,
  CompositionPiece,
  HomepageComposition,
  SupportingPlacement,
} from './types.ts';

const visualTypes = new Set(['photo', 'photo-essay', 'video']);
const textTypes = new Set(['essay', 'note', 'poem', 'liturgy', 'fragment']);

export function hashSeed(value: string): number {
  let hash = 2166136261;

  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }

  return hash >>> 0;
}

function mulberry32(seed: number): () => number {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let value = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value;
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

function compatibleFamilies(piece: CompositionPiece): CompositionFamily[] {
  if (piece.type === 'photo-essay') return ['image-dominant', 'sequence-led', 'horizontal', 'sparse'];
  if (piece.type === 'photo' || piece.type === 'video') return ['image-dominant', 'sparse', 'fragmented'];
  if (piece.type === 'mixed' || piece.type === 'audio') return ['mixed-media', 'horizontal', 'fragmented'];
  if (piece.type === 'poem' || piece.type === 'liturgy') return ['typographic', 'sparse', 'text-dominant'];
  if (piece.density === 'dense') return ['dense', 'text-dominant', 'fragmented'];
  return ['text-dominant', 'typographic', 'horizontal', 'sparse'];
}

function themeOverlap(feature: CompositionPiece, candidate: CompositionPiece): number {
  const themes = new Set(feature.themes);
  return candidate.themes.filter((theme) => themes.has(theme)).length;
}

function supportScore(
  feature: CompositionPiece,
  candidate: CompositionPiece,
  recencyIndex: number,
  random: () => number,
): number {
  const recency = Math.max(0, 12 - recencyIndex) * 2;
  const relationship = themeOverlap(feature, candidate) * 7;
  const mediumContrast = visualTypes.has(feature.type) !== visualTypes.has(candidate.type) ? 2 : 0;
  return recency + relationship + mediumContrast + (candidate.homepageWeight ?? 0.5) * 2 + random();
}

function assignPlacement(piece: CompositionPiece, index: number, random: () => number): SupportingPlacement {
  const roles: SupportingPlacement['role'][] = index === 0
    ? ['anchor', 'field']
    : ['field', 'fragment', 'reference'];
  const scales: SupportingPlacement['scale'][] = index === 0
    ? ['medium', 'large']
    : ['small', 'medium'];
  const overlaps: SupportingPlacement['overlap'][] = ['none', 'none', 'slight', 'moderate'];

  return {
    piece,
    role: roles[Math.floor(random() * roles.length)] ?? 'reference',
    scale: scales[Math.floor(random() * scales.length)] ?? 'small',
    overlap: overlaps[Math.floor(random() * overlaps.length)] ?? 'none',
  };
}

export function composeHomepage(pieces: CompositionPiece[]): HomepageComposition | null {
  if (pieces.length === 0) return null;

  const ordered = [...pieces].sort((left, right) => right.publishedAt.getTime() - left.publishedAt.getTime());
  const feature = ordered[0];

  if (!feature) return null;

  const seed = hashSeed(`${feature.id}:${feature.publishedAt.toISOString()}`);
  const random = mulberry32(seed);
  const families = compatibleFamilies(feature);
  const family = families[Math.floor(random() * families.length)] ?? 'fallback';

  const candidates = ordered.slice(1, 25);
  const supporting = candidates
    .map((piece, index) => ({ piece, score: supportScore(feature, piece, index, random) }))
    .sort((left, right) => right.score - left.score)
    .slice(0, Math.min(6, Math.max(3, candidates.length)))
    .map(({ piece }, index) => assignPlacement(piece, index, random));

  const textureOptions: HomepageComposition['texture'][] = ['none', 'light', 'medium'];

  return {
    seed,
    feature,
    family,
    supporting,
    texture: textureOptions[Math.floor(random() * textureOptions.length)] ?? 'none',
    fallback: false,
  };
}

export function fallbackComposition(feature: CompositionPiece): HomepageComposition {
  return {
    seed: hashSeed(feature.id),
    feature,
    family: 'fallback',
    supporting: [],
    texture: 'none',
    fallback: true,
  };
}

export function isTextLed(piece: CompositionPiece): boolean {
  return textTypes.has(piece.type);
}
