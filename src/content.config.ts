import { readFile, readdir } from 'node:fs/promises';
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { homepageStateSchema } from './lib/homepage-state';

const pieceType = z.enum([
  'essay',
  'note',
  'poem',
  'liturgy',
  'photo',
  'photo-essay',
  'fragment',
  'audio',
  'video',
  'mixed',
]);

const mediaItem = z.object({
  kind: z.enum(['image', 'audio', 'video']),
  src: z.string().min(1),
  alt: z.string().optional(),
  caption: z.string().optional(),
  credit: z.string().optional(),
  location: z.string().optional(),
  date: z.coerce.date().optional(),
  orientation: z.enum(['portrait', 'landscape', 'square']).optional(),
  dominant_colors: z.array(z.string()).max(8).optional(),
  aspect_ratio: z.number().positive().optional(),
  sequence: z.number().int().nonnegative().optional(),
}).superRefine((media, context) => {
  if (media.kind === 'image' && !media.alt) {
    context.addIssue({
      code: 'custom',
      message: 'Image media requires alt text. Use an empty string only for decorative images.',
      path: ['alt'],
    });
  }
});

const pieces = defineCollection({
  loader: glob({
    pattern: '**/piece.{md,mdx}',
    base: './content/pieces',
  }),
  schema: z.object({
    id: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
    slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
    title: z.string().min(1),
    subtitle: z.string().optional(),
    published_at: z.coerce.date(),
    updated_at: z.coerce.date().optional(),
    type: pieceType,
    status: z.enum(['draft', 'published', 'archived']).default('draft'),
    summary: z.string().min(1),
    authors: z.array(z.string().min(1)).min(1),
    themes: z.array(z.string()).default([]),
    keywords: z.array(z.string()).default([]),
    related_hints: z.array(z.string()).default([]),
    media: z.array(mediaItem).default([]),
    presentation: z.object({
      level: z.enum(['standard', 'experimental']).default('standard'),
      density: z.enum(['sparse', 'balanced', 'dense']).optional(),
      dominant_media: z.string().optional(),
      preferred_palette: z.array(z.string()).min(2).max(6).optional(),
      typographic_voice: z.enum([
        'literary',
        'editorial',
        'grotesk',
        'industrial',
        'condensed',
        'utilitarian',
      ]).optional(),
      texture_level: z.enum(['none', 'light', 'medium', 'strong']).optional(),
      transition_character: z.enum(['cut', 'fade', 'slide', 'reveal', 'layer-shift', 'crossfade']).optional(),
      homepage_weight: z.number().min(0).max(1).optional(),
      allow_overlap: z.boolean().optional(),
      reading_mode: z.enum(['flow', 'sequence', 'gallery']).optional(),
    }).default({ level: 'standard' }),
    accessibility: z.object({
      plain_view: z.boolean().default(false),
      transcript: z.string().optional(),
      content_warning: z.string().optional(),
    }).default({ plain_view: false }),
    subscription_excerpt: z.string().optional(),
  }),
});

const homepageStates = defineCollection({
  loader: async () => {
    const directory = new URL('../content/homepage-states/', import.meta.url);
    const files = (await readdir(directory)).filter((file) => file.endsWith('.json'));
    return Promise.all(files.map(async (file) => {
      const data = JSON.parse(await readFile(new URL(file, directory), 'utf8')) as { snapshotId: string };
      return { id: data.snapshotId, ...data };
    }));
  },
  schema: homepageStateSchema,
});

export const collections = { pieces, homepageStates };
