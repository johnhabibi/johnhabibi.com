import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join, resolve, sep } from 'node:path';
import {
  homepageStateSchema,
  snapshotHashIsValid,
  type HomepageStateSnapshot,
} from '../src/lib/homepage-state.ts';
import { loadSourcePieces } from './lib/content-source.ts';

const projectRoot = resolve(import.meta.dirname, '..');
const statesDirectory = join(projectRoot, 'content', 'homepage-states');
const errors: string[] = [];

function report(message: string): void {
  errors.push(message);
}

function fileSha256(file: string): string {
  return createHash('sha256').update(readFileSync(file)).digest('hex');
}

function loadSnapshots(): HomepageStateSnapshot[] {
  if (!existsSync(statesDirectory)) return [];
  return readdirSync(statesDirectory)
    .filter((file) => file.endsWith('.json'))
    .flatMap((file) => {
      try {
        const snapshot = homepageStateSchema.parse(JSON.parse(readFileSync(join(statesDirectory, file), 'utf8')));
        if (`${snapshot.snapshotId}.json` !== file) report(`${file}: filename must match snapshotId.`);
        if (!snapshotHashIsValid(snapshot)) report(`${file}: snapshot integrity hash is invalid.`);
        if (snapshot.release.pieceId !== snapshot.composition.feature.id) report(`${file}: release and feature IDs do not match.`);
        if (snapshot.release.slug !== snapshot.composition.feature.slug) report(`${file}: release and feature slugs do not match.`);
        if (snapshot.release.publishedAt !== snapshot.composition.feature.publishedAt) report(`${file}: release and feature timestamps do not match.`);
        return [snapshot];
      } catch (error) {
        report(`${file}: ${error instanceof Error ? error.message : String(error)}`);
        return [];
      }
    });
}

function validateAppendOnlyHistory(): void {
  try {
    const tracked = execFileSync(
      'git',
      ['ls-tree', '-r', '--name-only', 'HEAD', '--', 'content/homepage-states'],
      { cwd: projectRoot, encoding: 'utf8' },
    ).trim().split('\n').filter((path) => path.endsWith('.json'));

    for (const path of tracked) {
      const currentPath = join(projectRoot, path);
      if (!existsSync(currentPath)) {
        report(`${path}: committed homepage snapshots cannot be deleted.`);
        continue;
      }
      const committed = execFileSync('git', ['show', `HEAD:${path}`], { cwd: projectRoot });
      const current = readFileSync(currentPath);
      if (!committed.equals(current)) report(`${path}: committed homepage snapshots cannot be modified.`);
    }
  } catch {
    console.warn('Snapshot append-only Git check skipped because repository history was unavailable.');
  }
}

const snapshots = loadSnapshots();
const pieces = loadSourcePieces(projectRoot);
const published = pieces
  .filter((piece) => piece.data.status === 'published')
  .sort((left, right) => left.publishedAt.getTime() - right.publishedAt.getTime());
const publicationTimes = new Set<string>();
for (const piece of published) {
  const timestamp = piece.publishedAt.toISOString();
  if (publicationTimes.has(timestamp)) report(`Published piece "${piece.data.slug}" shares a publication timestamp with another release.`);
  publicationTimes.add(timestamp);
}
const publishedById = new Map(published.map((piece) => [piece.data.id, piece]));
const snapshotByRelease = new Map<string, HomepageStateSnapshot>();

for (const snapshot of snapshots) {
  if (snapshotByRelease.has(snapshot.release.pieceId)) report(`Multiple snapshots exist for release ${snapshot.release.pieceId}.`);
  snapshotByRelease.set(snapshot.release.pieceId, snapshot);

  const sourcePiece = publishedById.get(snapshot.release.pieceId);
  if (!sourcePiece) {
    report(`${snapshot.snapshotId}: release piece is missing or is no longer published.`);
  } else if (sourcePiece.publishedAt.toISOString() !== snapshot.release.publishedAt) {
    report(`${snapshot.snapshotId}: published_at no longer matches its immutable release timestamp.`);
  }

  const representedPieces = [
    snapshot.composition.feature,
    ...snapshot.composition.supporting.map((placement) => placement.piece),
  ];
  for (const piece of representedPieces) {
    for (const media of piece.media) {
      const mediaPath = resolve(projectRoot, media.repositoryPath);
      const withinRepository = mediaPath.startsWith(`${projectRoot}${sep}`);
      if (!withinRepository || !existsSync(mediaPath)) {
        report(`${snapshot.snapshotId}: preserved media is missing (${media.repositoryPath}).`);
      } else if (fileSha256(mediaPath) !== media.sha256) {
        report(`${snapshot.snapshotId}: preserved media was modified in place (${media.repositoryPath}).`);
      }
    }
  }
}

for (const piece of published) {
  if (!snapshotByRelease.has(piece.data.id)) report(`Published piece "${piece.data.slug}" has no immutable homepage snapshot.`);
}

const newestPublished = published.at(-1);
const latestSnapshot = [...snapshots].sort((left, right) => (
  left.release.publishedAt.localeCompare(right.release.publishedAt)
)).at(-1);
if (newestPublished && latestSnapshot?.release.pieceId !== newestPublished.data.id) {
  report('The latest homepage snapshot does not represent the newest published piece.');
}
if (!newestPublished && snapshots.length > 0) report('Homepage snapshots exist but there are no published pieces.');

validateAppendOnlyHistory();

if (errors.length > 0) {
  console.error(`Homepage-state validation failed with ${errors.length} error${errors.length === 1 ? '' : 's'}:\n`);
  for (const error of errors) console.error(`- ${error}`);
  process.exit(1);
}

console.log(`Homepage-state validation passed (${snapshots.length} immutable snapshot${snapshots.length === 1 ? '' : 's'}).`);
