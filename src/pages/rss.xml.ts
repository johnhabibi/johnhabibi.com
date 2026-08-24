import rss from '@astrojs/rss';
import type { APIRoute } from 'astro';
import { SITE } from '../lib/site';
import { getPublishedPieces } from '../lib/pieces';

export const GET: APIRoute = async (context) => {
  const pieces = await getPublishedPieces();

  return rss({
    title: SITE.title,
    description: SITE.description,
    site: context.site ?? 'https://johnhabibi.com',
    items: pieces.map((piece) => ({
      title: piece.data.title,
      description: piece.data.subscription_excerpt ?? piece.data.summary,
      pubDate: piece.data.published_at,
      link: `/work/${piece.data.slug}/`,
      author: piece.data.authors.join(', '),
      categories: [...piece.data.themes, piece.data.type],
    })),
    customData: '<language>en-us</language>',
  });
};
