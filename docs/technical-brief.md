# JohnHabibi.com — Technical Brief

## 1. Project Summary

JohnHabibi.com is a code-driven, independently hosted publication for writing, photography, notes, and occasional audio or video.

The site should behave less like a conventional CMS-backed blog and more like a **generative editorial system**.

Each new piece becomes the current featured work and influences the homepage composition. Recent and related pieces are then arranged around it through a controlled-random layout system.

The site should remain maintainable enough that publishing a new piece does **not** require redesigning or rewriting the application.

The desired publishing workflow is:

**create piece → add media and metadata → commit → deploy**

No traditional CMS is required.

The technical architecture should maximize:

* editorial flexibility
* long-term ownership
* performance
* accessibility
* maintainability
* high-quality image presentation
* automated recomposition
* semantic discovery
* durable URLs
* independence from social platforms

---

# 2. Architectural Principles

## Content First

The content model should remain independent from the rendering system.

A piece should describe:

* what it is
* what it contains
* how it may be presented
* what themes it relates to

It should not contain large amounts of page-specific layout code.

Presentation should be generated from content plus optional editorial instructions.

## Rules, Not Templates

The site should use a library of compositional primitives and layout rules rather than fixed article templates.

A new piece should normally require no new application code.

Exceptional pieces may receive custom treatment when warranted, but custom code should remain an escape hatch rather than the default publishing workflow.

## Progressive Enhancement

The core publication should remain usable without advanced client-side behavior.

JavaScript may enhance:

* transitions
* collage generation
* search
* related-work discovery
* optional experimental presentation

It should not be required to read an essay, view photographs, navigate the archive, or access the plain version of a piece.

## Stable Content, Fluid Context

Once published, the canonical presentation of an individual piece should remain stable.

The homepage, related-work modules, contextual placement, and visual treatment of older pieces may change as new work is published.

---

# 3. Recommended Application Model

Use a modern web framework capable of:

* static generation
* selective server rendering
* component-based layouts
* image optimization
* metadata generation
* route-level control
* lightweight server-side search/discovery features

The implementation should favor a **mostly static site with a small optional runtime**.

The majority of pages should be pre-rendered at build time.

Runtime/server functionality should be introduced only where it materially improves:

* search
* semantic related-work discovery
* subscription handling
* dynamic image delivery
* future functionality that cannot reasonably be precomputed

The site should not become a permanently client-rendered single-page application.

---

# 4. Repository Structure

Content should live in the same repository as the site.

A conceptual structure:

```text
/content
  /pieces
  /media
  /authors
  /data

/src
  /components
  /layouts
  /editorial
  /search
  /styles
  /lib

/public
```

Each piece should have its own directory where useful:

```text
/content/pieces/the-body-does-not-resolve/
  piece.*
  cover.jpg
  image-01.jpg
  image-02.jpg
```

This keeps content portable and prevents the media library from becoming an opaque CMS asset store.

---

# 5. Content Model

Every published item should be represented internally as a **piece**.

A common metadata schema should support multiple forms without forcing them into the same visible presentation.

Suggested fields include:

```text
id
slug
title
subtitle
published_at
updated_at
type
status
summary
authors
themes
keywords
related_hints
media
presentation
accessibility
subscription_excerpt
```

Not every field must be visible.

## Type

Possible internal types may include:

```text
essay
note
poem
liturgy
photo
photo-essay
fragment
audio
video
mixed
```

These are implementation metadata, not necessarily public-facing categories.

## Themes and Keywords

Pieces should include hidden thematic metadata used for:

* related-work inference
* search
* internal indexing
* future editorial tooling

These should generally not appear as visible tags.

## Presentation Metadata

Pieces may optionally declare presentation preferences such as:

```text
density
dominant_media
preferred_palette
typographic_voice
texture_level
transition_character
homepage_weight
allow_overlap
reading_mode
```

These should function as **signals**, not rigid instructions.

The system should remain capable of creating a viable presentation when most of these fields are omitted.

---

# 6. Authoring Format

The authoring layer should prioritize expressive flexibility and durability over allegiance to any particular markup format.

A suitable format should support:

* semantic prose
* footnotes
* block quotations
* images
* captions
* galleries
* poetry lineation
* pull quotes
* marginal notes
* mixed media
* custom editorial blocks

The authoring format should avoid requiring large amounts of JSX or application code inside ordinary pieces.

A piece should ideally read more like a document than a component file.

Custom components may be embedded when a piece genuinely requires them.

---

# 7. Editorial Primitives

The rendering system should expose reusable primitives such as:

```text
Prose
Image
ImageSequence
ImagePair
Gallery
FullBleed
Figure
Caption
PullQuote
Aside
Marginalia
Divider
Poem
Footnotes
Audio
Video
Spacer
SectionBreak
ExperimentalBlock
```

These primitives should provide semantic structure as well as visual possibilities.

They should be composable without requiring a new layout implementation for every release.

---

# 8. Homepage Composition Engine

The homepage should be generated from the newest published piece plus a pool of recent work.

The newest piece automatically becomes the **feature**.

There should be no manual “featured” flag in the normal workflow.

## Inputs

The composition engine may consider:

* newest piece
* recent pieces
* dominant image
* aspect ratios
* text length
* media type
* palette information
* hidden themes
* typography preferences
* density preferences
* available viewport size

## Outputs

The system should generate:

* relative scale
* positioning
* crop behavior
* typography assignments
* spacing
* texture intensity
* visual hierarchy
* supporting-piece selection
* transitions where appropriate

## Controlled Randomness

Randomness should be bounded by editorial rules.

The page should never become arbitrary.

Random choices should be made from predefined valid ranges and combinations.

For example:

```text
Feature scale:
70–100% viewport width

Secondary image width:
20–55%

Rotation:
normally 0°
rarely ±1–2°

Overlap:
none / slight / moderate

Headline scale:
selected from approved editorial scale

Texture:
none / light / medium / strong
```

The exact values are implementation details, but the principle should remain:

**variation inside constraints.**

## Deterministic Randomness

Random composition should ideally be seeded from the current feature's identifier or publication state.

This prevents the homepage from completely rearranging on every page load.

A particular release should therefore have a recognizable composition while it remains the current feature.

When a new piece becomes current, the seed changes and the homepage can recompose.

---

# 9. Homepage Evolution Mechanism

The homepage should not behave as an accumulating feed.

Instead, **every release produces a new homepage state**.

The homepage is regenerated as a fresh editorial composition whenever a new piece is published.

## State Inputs

Each homepage state is derived from three principal inputs:

### 1. Current Feature

The newest published piece is always the current feature.

No piece type is excluded from this role.

An essay, photograph, poem, note, liturgy, audio work, video work, fragment, or mixed-media piece may each become the feature simply by being the newest release.

Newness determines hierarchy.

Perceived importance, length, format, and prior engagement do not.

### 2. Supporting Pool

The system should maintain a bounded pool of pieces eligible to support the current feature.

This pool should be drawn primarily from:

* the most recent published pieces
* pieces inferred to be thematically related to the feature
* selected older pieces that are strongly relevant to the current editorial context

The supporting pool should not represent the entire archive.

A reasonable implementation target is a rolling set of approximately **6–12 recent pieces**, with a small number of additional thematic candidates available for selection.

The exact size may vary based on visual density and media mix.

### 3. Feature-Derived Design Signals

The current feature provides the primary design signals for the new homepage state.

These signals may include:

* media type
* dominant image
* image aspect ratios
* dominant or supplied palette
* text density
* title length
* visual contrast
* typography hints
* hidden themes
* presentation metadata
* transition hints
* density preferences

The feature does not dictate an exact template.

It influences the range of valid compositional choices.

---

## Release State Transition

When a new piece is published, the system should execute the following logical transition:

1. The existing homepage state, if any, is saved as an immutable historical snapshot.
2. The new piece becomes the current feature.
3. The former feature loses its privileged status.
4. The former feature re-enters the supporting pool as an ordinary eligible piece.
5. The supporting pool is recalculated using recency and inferred thematic relationships.
6. A new deterministic seed is generated from the new feature and publication state.
7. A compatible composition family is selected.
8. Supporting pieces are selected from the eligible pool.
9. Layout, typography, spacing, palette, texture, scale, and transition choices are generated within the valid range for that composition.
10. Supporting pieces are re-rendered according to the **new homepage context**.
11. The resulting composition becomes the current homepage state.

The previous homepage layout is not preserved as the new page with an additional item added.

It is replaced by a newly composed state.

---

## Demotion, Not Stacking

When a feature is replaced, it should **shift roles rather than move mechanically downward**.

The former feature should not automatically become “item two.”

It may become:

* a smaller image fragment
* a headline
* an excerpt
* a secondary visual anchor
* a peripheral block
* a supporting typographic element
* temporarily absent from the visible homepage

Its new presentation should be determined by the current composition.

This is essential to preventing the homepage from becoming a disguised reverse-chronological feed.

---

## Hierarchy Rules

The homepage evolution system should follow this hierarchy:

**Newest piece determines prominence.**

**Recency determines primary eligibility.**

**Thematic relationship may influence supporting selection.**

**Composition determines visual role.**

Thematic similarity must never replace the newest release as the feature.

Engagement metrics must never influence hierarchy.

---

## Contextual Re-Styling

A piece's **homepage representation** is not permanent.

The same piece may appear differently under different feature states.

For example, a photo essay that once dominated the homepage may later appear as:

* one cropped photograph
* a small title
* a monochrome fragment
* a narrow vertical image
* a background visual
* a simple text reference

This contextual restyling applies only to the homepage and other dynamic editorial contexts.

The canonical piece page remains stable.

---

## Composition Families

The system should support multiple broad composition families rather than one infinitely variable algorithm.

These might conceptually include:

* image-dominant
* text-dominant
* sparse
* dense
* horizontal
* fragmented
* typographic
* sequence-led
* mixed-media

The feature's characteristics should narrow the available family set.

Controlled randomness then chooses among valid options.

A photograph-heavy feature should not accidentally produce a composition optimized only for long headlines, for example.

This creates surprise without incoherence.

---

## Homepage Memory

The homepage should have **limited editorial memory**.

Recent work remains more likely to appear, but the system is not required to preserve every recent piece on every homepage state.

As a piece ages, its probability of appearing should gradually decline unless thematic relevance increases its eligibility.

This allows the homepage to breathe rather than becoming progressively more crowded.

Chronological completeness belongs in the index, not the homepage.

---

## Reappearance of Older Work

Older pieces may return to the homepage when their thematic relationship to the current feature is unusually strong.

This should happen without labels such as:

* From the archive
* Previously published
* You may have missed
* Throwback
* Older post

The piece simply participates in the current composition because it belongs there.

Dates remain available as secondary metadata when needed.

---

## Stable State During a Release

Once generated, the homepage should remain visually stable for the duration of that feature's tenure.

Controlled randomness should **not** cause the layout to change on every refresh.

A visitor returning while the same feature remains current should encounter substantially the same composition.

The new publication event—not a browser refresh—is what triggers meaningful visual evolution.

---

## Immutable Homepage-State History

**Every publication event must create an immutable homepage-state snapshot before the new state replaces it. Historical homepage states must remain reproducible independently of later changes to the current composition.**

A snapshot must record the resolved editorial state rather than relying only on the ability to rerun the current composition algorithm. At minimum, it should preserve:

* the release and feature identifiers
* the selected supporting-piece identifiers
* the deterministic seed
* the selected composition family
* resolved roles, ordering, and presentation choices
* the snapshot schema, composition-engine version, and homepage-renderer version
* the publication timestamp

Snapshots should be append-only. Publishing a later piece, changing the current supporting pool, or evolving the composition algorithm must not mutate a prior snapshot.

Historical reproducibility does not require every snapshot to appear in primary navigation or to preserve live engagement behavior. It does require the system to reconstruct the semantic and visual identity of that homepage state from its stored record without consulting mutable current-state composition data. Once a renderer version has produced a published snapshot, that renderer must be retained for historical states; later designs should introduce a new renderer version rather than rewriting the old one.

---

## Optional Build-Time Variation

Minor nondisruptive variation may be permitted between deployments when explicitly desired, but it should not alter:

* hierarchy
* selected feature
* semantic reading order
* accessibility
* basic composition identity

The default behavior should remain deterministic.

---

## Fallback Composition

If the evolution engine cannot generate a valid composition because of:

* missing media
* invalid palette
* incompatible metadata
* failed image analysis
* insufficient supporting pieces
* layout collision
* accessibility failure

the system should fall back to a restrained deterministic composition.

Publishing should never depend on successful aesthetic experimentation.

---

## Governing Homepage Rule

**A release does not add to the homepage. It causes the homepage to become something new.**

The newest work acts as the editorial catalyst.

Recent and related pieces are reinterpreted around it.

The result should feel like a new spread of the same evolving publication rather than another entry added to a timeline.

---

# 10. Homepage Responsiveness

Desktop is the primary expressive canvas.

The desktop layout may use:

* broad horizontal compositions
* overlaps
* irregular grids
* large image fields
* oversized typography
* collage behavior

Mobile should prioritize:

1. comprehensibility
2. navigation
3. legibility
4. visual continuity

It does not need to reproduce the desktop collage literally.

Mobile may simplify:

* overlap
* spatial randomness
* extreme typography
* multi-column arrangements
* background fragments

The responsive transformation should feel intentional rather than broken.

---

# 11. Individual Piece Rendering

A piece may have one of three presentation levels:

## Standard

Readable editorial presentation with moderate visual flexibility.

## Experimental

A custom or generated experience that may intentionally distort conventional reading or viewing.

## Plain

Neutral, highly legible fallback.

The plain mode should be available when the experimental presentation materially compromises accessibility or readability.

Plain mode should not attempt to recreate the expressive design.

It should provide:

* neutral background
* readable text measure
* strong contrast
* semantic image order
* standard captions
* accessible media controls
* predictable navigation

---

# 12. Canonical URLs

Every piece should have one permanent canonical URL.

For example:

```text
johnhabibi.com/work/the-body-does-not-resolve
```

or:

```text
johnhabibi.com/the-body-does-not-resolve
```

URLs should not depend on:

* year
* month
* category
* homepage position
* visual theme

Dates and categories may change in importance over time without breaking links.

Experimental and plain modes should be alternate views of the same canonical piece rather than separate publications.

---

# 13. Search

Search should be fast, quiet, and conventional in its interface.

It should support:

* title matches
* exact phrases
* body text
* people
* places
* concepts
* hidden keywords

Search should not present itself as an AI assistant.

The interface should remain close to:

**search → results**

Semantic capabilities may operate underneath that interface.

---

# 14. Related Work

Related pieces should be inferred automatically.

The related-work system may combine:

* hidden themes
* keywords
* textual similarity
* semantic embeddings
* shared people or places
* media relationships
* editorial metadata

Related-work output should not expose the machinery behind it.

Avoid:

```text
Because you liked this...
Recommended for you...
Trending...
Readers also viewed...
```

Better framing is simply:

```text
Related
Elsewhere
Continue
```

or no heading at all where the design permits.

The number of related pieces shown should vary according to the presentation.

Some pieces may deliberately show none.

---

# 15. Chronological Index

A separate index/history view should expose chronological publication order.

It should remain utilitarian.

Possible fields:

```text
title
type
publication date
optional thumbnail
```

The index exists for orientation and archival use rather than as the primary reading experience.

---

# 16. Subscription Infrastructure

The site should support:

* RSS
* email notifications

RSS should be first-class and standards-based.

Email should notify subscribers when new work is released without turning the site into a newsletter platform.

The source of truth remains JohnHabibi.com.

A subscription event should ideally be generated from the same publication metadata used to build the site.

Email content may consist of:

* title
* short excerpt
* optional image
* canonical link

The entire publication workflow should not depend on an external newsletter provider.

---

# 17. Support / Donations

Financial support should be implemented as a simple external or lightweight payment destination.

It should not require:

* user accounts
* membership logic
* entitlements
* premium-content checks
* subscriber tiers
* donor profiles

The publication itself should remain technically indifferent to whether a visitor has contributed.

---

# 18. Photography Pipeline

Photography is a first-class content type and should not be treated merely as illustration for text.

Original photographs should be retained at archival quality outside or alongside generated derivatives.

The public delivery system should generate appropriate formats and sizes for the web.

Support should include:

* responsive image sizes
* modern image formats
* high-DPI displays
* configurable crop behavior
* image sequences
* galleries
* portrait and landscape work
* full-bleed presentation
* color-profile correctness
* high-quality enlargement

Images should not be aggressively recompressed for the sake of marginal performance improvements.

The system should balance fidelity and delivery speed.

---

# 19. Image Metadata

Useful internal metadata may include:

```text
alt
caption
credit
location
date
orientation
dominant colors
aspect ratio
sequence
```

Camera body, lens, film stock, and technical exposure information should remain optional and should not automatically appear in the public UI.

---

# 20. Color Derivation

Where appropriate, the homepage composition engine may derive palette information from the newest piece.

Possible sources:

* dominant image colors
* manually supplied palette values
* monochrome detection
* contrast analysis

Automatic palette generation must still satisfy accessibility requirements.

The system should fall back to safe neutral values when generated combinations produce insufficient contrast.

---

# 21. Typography System

The site should maintain a curated library of typefaces rather than selecting fonts arbitrarily.

Fonts may be grouped internally by role:

```text
literary serif
editorial serif
grotesk
industrial sans
condensed display
monospace / utilitarian
```

The composition engine may select compatible combinations within predefined rules.

Body typography should remain conservative enough for sustained reading.

Display typography may be considerably more experimental.

Font loading should be optimized to avoid:

* large blocking downloads
* layout shifts
* unnecessary weight variants

---

# 22. Texture System

Texture should be modular and piece-specific.

Potential processing techniques may include:

* grain
* thresholding
* halftone
* contrast crushing
* registration offsets
* raster degradation
* monochrome conversion
* scan-like noise

These effects should be generated or selected deliberately.

The site should not maintain one universal background texture.

Where possible, texture should be implemented efficiently so large raster overlays do not degrade performance unnecessarily.

---

# 23. Motion System

Motion should remain optional and editorial.

No page should depend on animation to communicate essential information.

Transitions may be defined as a limited vocabulary, such as:

```text
cut
fade
slide
reveal
layer shift
crossfade
```

Pieces may select or influence these behaviors.

The system must respect:

```text
prefers-reduced-motion
```

Reduced-motion mode should remain fully coherent rather than merely disabling animations and leaving broken layouts.

---

# 24. Accessibility

Accessibility requirements are non-negotiable even where the visual presentation is experimental.

Technical requirements should include:

* semantic HTML
* logical heading hierarchy
* keyboard navigation
* visible focus states
* accessible navigation landmarks
* meaningful alt text
* descriptive link text
* form labels
* sufficient color contrast
* reduced-motion support
* accessible audio/video controls
* captions/transcripts where applicable
* sensible DOM order independent of visual positioning

Collage placement should use CSS layout techniques that do not scramble screen-reader reading order.

The visual arrangement and semantic document order should be treated separately.

---

# 25. Print Styles

The site should include intentional print styles.

Printed pieces should:

* preserve typography where practical
* preserve photography
* preserve selected texture where useful
* remove navigation and site chrome
* avoid clipped content
* prevent awkward page breaks
* maintain footnotes
* expose URLs where useful
* retain basic piece identity

Print should feel like a physical extension of the publication rather than a browser dump.

---

# 26. Performance

The expressive design should not excuse poor performance.

Priorities include:

* static rendering wherever possible
* responsive images
* lazy loading below the fold
* minimal client-side JavaScript
* font subsetting
* smart preloading
* caching
* compressed assets
* no unnecessary third-party scripts

The homepage may be visually complex while remaining technically lightweight.

---

# 27. Analytics and Privacy

Do not install conventional engagement-heavy analytics by default.

Required monitoring should focus on:

* uptime
* errors
* failed requests
* build failures
* performance regressions

If visitor analytics are used at all, prefer privacy-preserving aggregate metrics.

Avoid:

* session replay
* cross-site tracking
* advertising pixels
* behavioral profiles
* engagement scoring
* visitor fingerprinting

No design decisions should depend on maximizing engagement metrics.

---

# 28. Metadata and Sharing

Even though the site rejects social-media logic, pieces should still expose high-quality metadata for links shared elsewhere.

Each piece should support:

* canonical URL
* title
* description
* social preview image where appropriate
* author
* publication date
* structured metadata

The purpose is graceful interoperability, not social optimization.

Preview imagery should be generated from the work rather than generic branded templates whenever possible.

---

# 29. SEO

Search-engine discoverability should be treated as basic publishing infrastructure rather than a content strategy.

Implement:

* semantic HTML
* descriptive titles
* canonical URLs
* sitemap
* robots directives
* structured data where useful
* readable URL structure
* accessible image descriptions

Do not distort titles, writing, or editorial decisions around keyword targeting.

---

# 30. Failure Modes

The system should fail gracefully.

If an experimental component breaks:

**the content must still remain accessible.**

If semantic search fails:

**keyword search should continue functioning.**

If JavaScript fails:

**canonical reading pages should remain usable.**

If palette extraction fails:

**use a safe neutral palette.**

If automatic composition fails:

**fall back to a restrained deterministic layout.**

The publication should never become inaccessible because one expressive layer failed.

---

# 31. Publishing Workflow

The ideal normal release workflow should be approximately:

1. Create a new piece directory or content file.
2. Add text and media.
3. Add required metadata.
4. Optionally add presentation hints.
5. Preview locally.
6. Commit.
7. Push.
8. Automated validation runs.
9. Site builds.
10. Deployment publishes the piece.
11. Homepage automatically generates a **new homepage state** around the new feature.
12. Previous homepage hierarchy is discarded and supporting pieces are reinterpreted within the new composition.
13. Search/related-work indexes update.
14. RSS updates.
15. Email notification is generated or queued.

The workflow should not require manually editing:

* homepage code
* archive pages
* RSS
* navigation
* related links
* sitemaps

for every release.

---

# 32. Validation

Before deployment, automated checks should verify:

* required metadata exists
* slugs are unique
* internal links resolve
* media files exist
* images have alt metadata where required
* canonical URLs are valid
* no malformed content blocks exist
* accessibility smoke checks pass
* page generation succeeds
* feeds remain valid

A failed editorial validation should stop publication rather than silently produce a broken piece.

---

# 33. Custom Pieces

The system should explicitly allow exceptions.

When a piece genuinely needs a one-off presentation, it may supply custom rendering logic.

That should remain compatible with:

* canonical routing
* search indexing
* plain mode where necessary
* RSS
* metadata
* accessibility
* related-work inference

A custom page should therefore still participate in the publication system rather than becoming an unrelated microsite.

---

# 34. Long-Term Portability

The site should avoid architectural choices that trap the archive inside one proprietary platform.

Core content should remain exportable as:

* plain text or structured text
* standard image files
* ordinary metadata
* stable URLs

The archive should remain reconstructable even if the framework or hosting provider changes years later.

JohnHabibi.com is intended to accumulate a body of work over time; preservation therefore matters as much as launch speed.

---

# 35. Technical Anti-Patterns

Avoid architectures that push the site toward:

* a generic blog theme
* a CMS page-builder
* a social network
* a SaaS dashboard
* an engagement platform
* a portfolio template

Avoid unnecessary dependence on:

* heavy client-side frameworks at runtime
* proprietary content databases
* drag-and-drop builders
* visual editors that emit opaque markup
* third-party scripts
* universal page templates
* manual homepage updates
* hard-coded related links
* tag-cloud navigation
* infinite scroll
* authentication for ordinary readers
* visitor profiles

Do not let technical convenience flatten the editorial concept.

---

# 36. Definition of Done

The technical system succeeds when a new piece—whether a 4,000-word essay, one photograph, a poem, or a sequence of images—can be added to the repository and published without redesigning the site.

Once published:

* it becomes the newest feature automatically;
* it triggers a new homepage state rather than merely being added to the existing page;
* the previous feature is demoted back into the supporting pool;
* recent and thematically relevant work is reselected;
* the homepage recomposes around the new piece;
* previous work may assume entirely new visual roles;
* typography, palette, texture, and layout may shift within controlled bounds;
* the resulting homepage remains stable until the next release;
* the outgoing homepage state is saved as an immutable snapshot before replacement;
* every historical homepage state remains reproducible independently of the current composition;
* the piece receives a permanent canonical URL;
* search and related-work systems recognize it;
* RSS and subscription infrastructure update;
* its canonical presentation remains stable;
* a neutral readable version is available whenever experimentation requires one;
* accessibility remains intact;
* and the work remains fully owned and portable.

## Governing Technical Principle

**Build a publishing engine, not a collection of pages.**

And, specifically for the homepage:

**A release does not add to the homepage. It causes the homepage to become something new.**

The architecture should provide enough structure that releases are easy to make and enough freedom that no release has to look like the one before it.
