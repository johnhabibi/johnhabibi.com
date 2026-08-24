import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { basename, join, resolve } from 'node:path';
import { composeHomepage } from '../src/lib/composition.ts';
import {
  createHomepageState,
  homepageStateSchema,
  type HomepageStateSnapshot,
} from '../src/lib/homepage-state.ts';
import { loadSourcePieces, toCompositionPiece, toSnapshotPiece } from './lib/content-source.ts';

const projectRoot = resolve(import.meta.dirname, '..');
const statesDirectory = join(projectRoot, 'content', 'homepage-states');
const slug = process.argv.slice(2).find((argument) => argument !== '--');

if (!slug) {
  console.error('Usage: pnpm homepage:snapshot -- <piece-slug>');
  process.exit(1);
}

const pieces = loadSourcePieces(projectRoot);
const published = pieces
  .filter((piece) => piece.data.status === 'published')
  .sort((left, right) => left.publishedAt.getTime() - right.publishedAt.getTime());
const publicationTimes = published.map((piece) => piece.publishedAt.toISOString());
if (new Set(publicationTimes).size !== publicationTimes.length) {
  console.error('Published pieces must have unique publication timestamps so release order is unambiguous.');
  process.exit(1);
}
const target = published.find((piece) => piece.data.slug === slug);

if (!target) {
  console.error(`Published piece "${slug}" was not found. Set its status to published before creating a snapshot.`);
  process.exit(1);
}

if (published.at(-1)?.data.id !== target.data.id) {
  console.error(`Piece "${slug}" is not the newest published piece. Snapshots must be created in publication order.`);
  process.exit(1);
}

function readExistingStates(): HomepageStateSnapshot[] {
  if (!existsSync(statesDirectory)) return [];
  return readdirSync(statesDirectory)
    .filter((file) => file.endsWith('.json'))
    .map((file) => homepageStateSchema.parse(JSON.parse(readFileSync(join(statesDirectory, file), 'utf8'))));
}

const existingStates = readExistingStates();
const snapshotId = `release-${target.data.id}`;
const destination = join(statesDirectory, `${snapshotId}.json`);

if (existsSync(destination) || existingStates.some((state) => state.release.pieceId === target.data.id)) {
  console.error(`An immutable snapshot already exists for "${slug}". Existing snapshots cannot be regenerated or overwritten.`);
  process.exit(1);
}

const priorPieces = published.filter((piece) => piece.data.id !== target.data.id);
const snapshottedPieceIds = new Set(existingStates.map((state) => state.release.pieceId));
const missingPrior = priorPieces.filter((piece) => !snapshottedPieceIds.has(piece.data.id));

if (missingPrior.length > 0) {
  console.error(`Earlier releases are missing snapshots: ${missingPrior.map((piece) => piece.data.slug).join(', ')}.`);
  process.exit(1);
}

const previousRelease = priorPieces.at(-1);
const latestExisting = [...existingStates].sort((left, right) => (
  left.release.publishedAt.localeCompare(right.release.publishedAt)
)).at(-1);

if (previousRelease && latestExisting?.release.pieceId !== previousRelease.data.id) {
  console.error('The outgoing homepage snapshot is missing or is not the latest immutable state.');
  process.exit(1);
}

const composition = composeHomepage(published.map(toCompositionPiece));
if (!composition) {
  console.error('The homepage composition engine did not produce a state.');
  process.exit(1);
}

const snapshotPieces = new Map(
  published.map((piece) => [piece.data.id, toSnapshotPiece(projectRoot, piece)]),
);
const snapshot = createHomepageState({
  snapshotId,
  createdAt: new Date().toISOString(),
  composition,
  pieces: snapshotPieces,
});

writeFileSync(destination, `${JSON.stringify(snapshot, null, 2)}\n`, { flag: 'wx' });
console.log(`Created immutable homepage snapshot ${basename(destination)}.`);
