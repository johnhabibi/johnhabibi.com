# Delivery plan

## Phase 0 — foundation (complete)

- Retire the unrelated Rails application and establish this publication at the repository root.
- Establish static-first framework, content directories, schema, routing, and validation.
- Implement the deterministic homepage contract as a tested pure function.
- Persist each resolved release composition as an immutable, hashed, append-only snapshot.
- Render current and historical homepage states from snapshots rather than the live algorithm.
- Provide accessible, responsive, print, metadata, feed, and archive baselines.

## Phase 1 — design translation

- Inventory the incoming design into tokens, type roles, motion vocabulary, and composition families.
- Define each family's eligibility rules, spatial ranges, crop rules, and mobile transformation.
- Replace the neutral CSS without coupling piece content to page layouts.
- Build visual fixtures spanning essay, photograph, poem, sequence, and mixed media.
- Add screenshot regression and accessibility checks at representative viewports.

## Phase 2 — photography and discovery

- Define archival-original and public-derivative boundaries.
- Implement responsive image manifests, high-DPI sizing, focal crops, color profile checks, and palette extraction with contrast fallback.
- Generate a build-time lexical search index for titles, body, people, places, concepts, and hidden keywords.
- Add related-work scoring using themes, keywords, entities, and textual similarity; evaluate embeddings only after the deterministic baseline is useful.

## Phase 3 — release automation

- Choose the deployment host and cache policy.
- Add continuous verification for content, links, accessibility smoke checks, feed validity, and page generation.
- Connect email notification delivery to the same publication manifest as RSS.
- Add uptime, error, build-failure, and performance monitoring without behavioral tracking.
- Document rollback and recovery from a failed release.

## Phase 4 — editorial hardening

- Exercise the system with real releases of very different forms.
- Add primitives only in response to demonstrated editorial needs.
- Audit URL stability, exportability, print output, keyboard order, reduced motion, and no-JavaScript reading.
- Confirm deployment parity and remove any obsolete configuration remaining at the hosting provider.

## Design acceptance questions

The forthcoming design should resolve these implementation inputs:

- Which composition families are represented, and what feature characteristics permit each?
- Which typefaces are licensed, self-hostable, and assigned to body/display roles?
- Which image crops may be art-directed versus preserved uncropped?
- How do desktop irregularities simplify on narrow screens?
- Which treatments require a plain alternative?
- Which textures are procedural, generated assets, or piece-specific media?
- Which motion belongs to navigation, composition, or an individual piece?
