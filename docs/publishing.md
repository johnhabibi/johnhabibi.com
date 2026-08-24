# Publishing a piece

Each work lives at `content/pieces/<slug>/piece.mdx`. Keep its images and other media in the same directory when they belong only to that piece.

Required metadata:

```yaml
id: permanent-identifier-v1
slug: durable-url-slug
title: Title
published_at: 2026-08-24T14:00:00Z
type: essay
status: draft
summary: A concise, human description.
authors:
  - John Habibi
```

The directory name and slug must match. IDs and slugs must be unique lowercase kebab-case values. Each release must use a unique UTC publication timestamp. A published slug is permanent; changing a title must not change it.

Use ordinary Markdown for prose. MDX unlocks the approved editorial primitives without turning the piece into a page component:

```mdx
<PullQuote cite="Name">A short quotation.</PullQuote>

<Figure
  src="./photograph.jpg"
  alt="A specific description of the photograph"
  caption="Optional caption"
/>
```

Currently available: `Aside`, `Figure`, `FullBleed`, `Poem`, `PullQuote`, `SectionBreak`, and `Spacer`.

Images declared in the `media` frontmatter array require alt text and must exist before publication. Empty alt text is permitted only when an image is truly decorative. Homepage media must live in the repository; remote URLs cannot provide an immutable historical asset.

Presentation fields are hints. A piece must render coherently when they are omitted. Set `presentation.level: experimental` or `accessibility.plain_view: true` when the canonical treatment needs a neutral reading alternative.

## Creating the release state

When the piece is ready, set `status: published`, then create its homepage state exactly once:

```sh
pnpm homepage:snapshot -- durable-url-slug
```

This command verifies publication order and the outgoing state, resolves the new composition, copies the homepage-facing metadata, hashes its source and media, and writes `content/homepage-states/release-<piece-id>.json` without overwrite permission.

Commit the piece, its media, and the generated snapshot together. Do not hand-edit snapshot JSON. Existing snapshots and referenced media paths are immutable; use a new media filename if an asset needs revision.

Historical states are built at `/home/archive/<snapshot-id>/`. They do not need to appear in primary navigation.

Run `pnpm verify` before publishing. It checks frontmatter, duplicates, media references, internal piece links, snapshot hashes, append-only history, publication order, Astro types, composition behavior, and the production build. A published piece without a valid snapshot cannot deploy.
