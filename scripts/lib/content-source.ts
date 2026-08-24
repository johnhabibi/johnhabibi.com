import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, isAbsolute, join, relative, resolve, sep } from 'node:path';
import { parse } from 'yaml';
import type { HomepageSnapshotPiece } from '../../src/lib/homepage-state.ts';
import type { CompositionPiece, PieceType } from '../../src/lib/types.ts';

interface SourceMedia {
  kind: 'image' | 'audio' | 'video';
  src: string;
  alt?: string;
  caption?: string;
  credit?: string;
  aspect_ratio?: number;
  orientation?: 'portrait' | 'landscape' | 'square';
}

interface SourcePresentation {
  density?: 'sparse' | 'balanced' | 'dense';
  homepage_weight?: number;
}

interface SourcePieceData {
  id: string;
  slug: string;
  title: string;
  summary: string;
  published_at: string | Date;
  type: PieceType;
  status: 'draft' | 'published' | 'archived';
  themes?: string[];
  media?: SourceMedia[];
  presentation?: SourcePresentation;
}

export interface SourcePiece {
  file: string;
  directory: string;
  source: string;
  data: SourcePieceData;
  publishedAt: Date;
}

function walk(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name);
    return entry.isDirectory() ? walk(path) : path;
  });
}

function parseFrontmatter(source: string, file: string): SourcePieceData {
  const match = source.match(/^---\s*\n([\s\S]*?)\n---/);
  if (!match) throw new Error(`${file}: missing YAML frontmatter.`);
  return parse(match[1]) as SourcePieceData;
}

export function loadSourcePieces(projectRoot: string): SourcePiece[] {
  const piecesRoot = join(projectRoot, 'content', 'pieces');
  if (!existsSync(piecesRoot)) return [];

  return walk(piecesRoot)
    .filter((file) => /\/piece\.(md|mdx)$/.test(file))
    .map((file) => {
      const source = readFileSync(file, 'utf8');
      const data = parseFrontmatter(source, file);
      const publishedAt = new Date(data.published_at);
      if (Number.isNaN(publishedAt.getTime())) throw new Error(`${file}: published_at is invalid.`);
      return { file, directory: dirname(file), source, data, publishedAt };
    });
}

export function toCompositionPiece(piece: SourcePiece): CompositionPiece {
  return {
    id: piece.data.id,
    slug: piece.data.slug,
    title: piece.data.title,
    summary: piece.data.summary,
    publishedAt: piece.publishedAt,
    type: piece.data.type,
    themes: piece.data.themes ?? [],
    mediaCount: piece.data.media?.length ?? 0,
    hasDominantMedia: Boolean(piece.data.media?.length),
    density: piece.data.presentation?.density,
    homepageWeight: piece.data.presentation?.homepage_weight,
  };
}

function fileSha256(file: string): string {
  return createHash('sha256').update(readFileSync(file)).digest('hex');
}

function repositoryMediaPath(projectRoot: string, piece: SourcePiece, source: string): string {
  if (/^https?:\/\//i.test(source)) {
    throw new Error(`${piece.data.slug}: remote media cannot be preserved in an immutable homepage snapshot (${source}).`);
  }

  const absolute = source.startsWith('/')
    ? resolve(projectRoot, 'public', source.slice(1))
    : resolve(piece.directory, source);
  const withinRepository = relative(projectRoot, absolute);

  if (withinRepository.startsWith(`..${sep}`) || isAbsolute(withinRepository)) {
    throw new Error(`${piece.data.slug}: media resolves outside the repository (${source}).`);
  }
  if (!existsSync(absolute)) throw new Error(`${piece.data.slug}: media file does not exist (${source}).`);
  return withinRepository.split(sep).join('/');
}

export function toSnapshotPiece(projectRoot: string, piece: SourcePiece): HomepageSnapshotPiece {
  return {
    id: piece.data.id,
    slug: piece.data.slug,
    title: piece.data.title,
    summary: piece.data.summary,
    publishedAt: piece.publishedAt.toISOString(),
    type: piece.data.type,
    themes: piece.data.themes ?? [],
    density: piece.data.presentation?.density,
    homepageWeight: piece.data.presentation?.homepage_weight,
    sourcePath: relative(projectRoot, piece.file).split(sep).join('/'),
    sourceSha256: fileSha256(piece.file),
    media: (piece.data.media ?? []).map((media) => {
      const repositoryPath = repositoryMediaPath(projectRoot, piece, media.src);
      return {
        kind: media.kind,
        source: media.src,
        repositoryPath,
        sha256: fileSha256(resolve(projectRoot, repositoryPath)),
        alt: media.alt,
        caption: media.caption,
        credit: media.credit,
        aspectRatio: media.aspect_ratio,
        orientation: media.orientation,
      };
    }),
  };
}
