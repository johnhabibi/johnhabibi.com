# Architecture

## Decision

The publication is a static-first Astro application with repository-native Markdown/MDX content.

Astro was selected because its content collections validate local content and provide typed build-time queries, while its default rendering model emits HTML and only ships client JavaScript for explicitly hydrated components. This matches the brief's progressive-enhancement and portability requirements.

## System boundaries

```text
content/pieces/*/piece.mdx
          │
          ▼
schema + editorial validation
          │
          ├── canonical piece pages + optional plain pages
          ├── release-only composition engine
          │         │
          │         ▼
          │   immutable homepage-state JSON
          │         ├── current homepage
          │         └── historical homepage routes
          ├── chronological index
          ├── RSS + sitemap + structured metadata
          └── future search/related/subscription artifacts
```

Content describes meaning and presentation signals. Layout code interprets those signals. A normal piece does not import page layouts or edit routing code.

## Homepage invariant

The newest published piece is always the feature. The seed combines the feature's stable ID and publication timestamp. Recency establishes the support pool; thematic overlap changes ordering inside that pool; bounded random choices assign valid composition roles.

The composition engine runs when a release snapshot is created, not during an ordinary production build. The resolved feature, supporting selection, ordering, roles, visual choices, copied display metadata, source revisions, media hashes, and renderer version are written to `content/homepage-states/<snapshot-id>.json`. The current homepage loads the snapshot matching the newest published piece. Historical routes load the same immutable records without querying mutable current piece metadata.

Snapshots are protected by an internal SHA-256 hash and by validation against their committed Git bytes. A committed snapshot cannot be changed or deleted. Media referenced by a snapshot is also hashed and therefore cannot be replaced in place. Versioned homepage renderers are retained once used, so a later composition design does not silently rewrite historical states.

The current engine is intentionally conservative. Design work should expand the compatible family rules and CSS manifestations without changing the invariant or semantic document order.

## Failure behavior

- No published work: render a coherent pre-publication state.
- Invalid metadata or media reference: fail validation and stop the build.
- Published piece without exactly one valid snapshot: fail validation and stop the build.
- Modified or deleted committed snapshot: fail validation and stop the build.
- Missing or changed snapshot media: fail validation and stop the build.
- No supporting pieces: render the feature alone.
- Experimental piece: retain a static plain route with the canonical link pointing to the primary piece.
- No JavaScript: all current reading, navigation, index, and feed behavior remains available.
- Generated aesthetics fail in a later phase: call `fallbackComposition()` and render the restrained family.

## Deferred runtime

No adapter or database is installed. Search should begin with a build-generated lexical index. Semantic vectors, email notifications, or form handling may add narrow server functions later, but should not convert canonical reading pages to SSR.
