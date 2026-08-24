# JohnHabibi.com publication engine

This repository contains the repository-native publication described in the technical brief. The previous Rails application has been retired, and this publishing engine now occupies the repository root.

The foundation uses Astro in static-output mode. Content is stored as Markdown or MDX in `content/pieces`, validated at build time, and rendered into permanent `/work/:slug/` routes. Each release resolves the deterministic composition engine once and commits an immutable homepage-state snapshot; production and historical homepages render those records rather than rerunning the current algorithm.

## Local setup

Requirements: Node 22.12 or newer and pnpm 11.

```sh
pnpm install
pnpm dev
```

Before committing a release:

```sh
pnpm verify
```

## Publishing

1. Copy `content/pieces/starting-point` to a directory named for the new slug.
2. Edit `piece.mdx` and add media beside it.
3. Keep `status: draft` while working.
4. Run `pnpm dev` and review the piece.
5. Change the status to `published` and set a unique UTC `published_at` timestamp.
6. Run `pnpm homepage:snapshot -- <slug>` exactly once.
7. Run `pnpm verify`, then commit the piece, media, and snapshot together.
8. Deploy.

No homepage, archive, RSS, sitemap, or navigation edits are required for a normal release.

## Current scope

Implemented now:

- typed multi-format piece schema
- Markdown/MDX authoring and initial editorial primitives
- static canonical piece and plain-view routes
- deterministic feature-led homepage composition
- immutable, hashed, append-only homepage-state history and historical routes
- chronological index
- RSS, sitemap, robots, canonical and structured metadata
- content validation, type checks, composition tests, reduced-motion and print foundations

Deliberately deferred until the design arrives:

- final composition families and responsive art direction
- production typeface and texture libraries
- image palette extraction and derivative policy tuning
- search UI/index selection
- semantic related-work embeddings
- subscription delivery provider
- deployment target and monitoring

See `docs/technical-brief.md`, `docs/architecture.md`, `docs/roadmap.md`, and `docs/publishing.md` for decisions and next steps. Automation-specific invariants live in `AGENTS.md`.
