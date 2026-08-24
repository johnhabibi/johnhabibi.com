import { readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { getCollection, type CollectionEntry } from 'astro:content';
import { homepageStateSchema, snapshotHashIsValid, snapshotToComposition } from './homepage-state';
import { getPublishedPieces } from './pieces';

export type HomepageStateEntry = CollectionEntry<'homepageStates'>;

export async function getHomepageStates(): Promise<HomepageStateEntry[]> {
  const directory = resolve(process.cwd(), 'content', 'homepage-states');
  if (!readdirSync(directory).some((file) => file.endsWith('.json'))) return [];
  const states = await getCollection('homepageStates');
  for (const state of states) {
    if (!snapshotHashIsValid(state.data)) {
      throw new Error(`Homepage snapshot "${state.data.snapshotId}" failed its integrity check.`);
    }
  }
  return states.sort((left, right) => (
    left.data.release.publishedAt.localeCompare(right.data.release.publishedAt)
  ));
}

export async function getCurrentHomepageState(): Promise<HomepageStateEntry | null> {
  const pieces = await getPublishedPieces();
  if (pieces.length === 0) return null;

  const newestPiece = pieces[0];
  const states = await getHomepageStates();
  const current = states.find((state) => state.data.release.pieceId === newestPiece.data.id);

  if (!current) {
    throw new Error(
      `Published piece "${newestPiece.data.slug}" has no immutable homepage snapshot. `
      + `Run "pnpm homepage:snapshot -- ${newestPiece.data.slug}" before building.`,
    );
  }

  homepageStateSchema.parse(current.data);
  return current;
}

export { snapshotToComposition };
