# Repository instructions

These instructions apply to every automated coding agent working in this repository.

## Project boundary

This repository is the JohnHabibi.com publication engine. Preserve its static-first, repository-native content model and progressive-enhancement guarantees. Ordinary releases must not require edits to homepage, archive, feed, sitemap, or routing code.

## Immutable homepage-state rules

- Production homepages must render a committed record from `content/homepage-states/`; never recompute the live homepage inside a page or layout.
- Files in `content/homepage-states/*.json` are append-only historical records. Never edit, rename, delete, reformat, or regenerate a committed snapshot.
- Never bypass or weaken snapshot integrity, append-only, media-hash, publication-order, or referential-integrity validation.
- Every piece changed to `status: published` must receive exactly one snapshot in the same release commit by running `pnpm homepage:snapshot -- <slug>`.
- Snapshot generation must occur in publication order. The outgoing state must already exist before a new state is created.
- Media referenced by a committed snapshot is immutable at that path. To revise media, add a new file at a new path; do not overwrite or remove the preserved file.
- Historical rendering must use the titles, summaries, media metadata, selection, order, roles, and presentation choices stored in the snapshot—not mutable current piece metadata.
- A seed alone is not a snapshot. Persist the fully resolved composition and its integrity hash.
- When the composition algorithm changes, increment `COMPOSITION_ENGINE_VERSION`. When the snapshot shape changes, add a new versioned reader/schema; do not migrate old snapshots in place.
- Treat files under `src/components/homepage/v*/` as immutable after that renderer version has produced a committed snapshot. Add a new renderer version instead of changing an historical renderer, then increment `HOMEPAGE_RENDERER_VERSION` for future snapshots.
- Historical routes may change their surrounding site chrome, but the stored composition's semantic and visual identity must remain reconstructable.

## Publishing workflow

1. Keep work as `status: draft` during authoring.
2. Set a unique, explicit UTC `published_at` timestamp and change the status to `published`.
3. Run `pnpm homepage:snapshot -- <slug>` exactly once.
4. Run `pnpm verify`.
5. Commit the piece, its media, and its new snapshot together.

If a build reports a missing snapshot, create it through the command above. Do not hand-author snapshot JSON or change the production homepage to fall back to live composition.

## Verification

Run `pnpm verify` after changes affecting content, composition, snapshots, routing, metadata, or rendering. Preserve zero Astro diagnostic errors, warnings, and hints.
