import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { parse } from 'yaml';

const projectRoot = resolve(import.meta.dirname, '..');
const piecesRoot = join(projectRoot, 'content', 'pieces');
const requiredFields = ['id', 'slug', 'title', 'published_at', 'type', 'status', 'summary', 'authors'];
const errors = [];

function walk(directory) {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name);
    return entry.isDirectory() ? walk(path) : path;
  });
}

function readFrontmatter(file) {
  const source = readFileSync(file, 'utf8');
  const match = source.match(/^---\s*\n([\s\S]*?)\n---/);
  if (!match) throw new Error('missing YAML frontmatter');
  return { data: parse(match[1]), source };
}

function report(file, message) {
  errors.push(`${relative(projectRoot, file)}: ${message}`);
}

if (!existsSync(piecesRoot)) {
  errors.push('content/pieces does not exist');
} else {
  const files = walk(piecesRoot).filter((file) => /\/piece\.(md|mdx)$/.test(file));
  const records = [];

  for (const file of files) {
    try {
      const { data, source } = readFrontmatter(file);
      records.push({ file, data, source });
      for (const field of requiredFields) {
        if (data[field] === undefined || data[field] === null || data[field] === '') report(file, `missing required field "${field}"`);
      }
      if (data.slug && dirname(file).split('/').at(-1) !== data.slug) report(file, 'piece directory must match its slug');
      if (data.slug && !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(data.slug)) report(file, 'slug must use lowercase kebab-case');
      if (!Array.isArray(data.authors) || data.authors.length === 0) report(file, 'authors must contain at least one author');

      for (const media of data.media ?? []) {
        if (!media?.src) {
          report(file, 'every media item requires src');
          continue;
        }
        if (media.kind === 'image' && typeof media.alt !== 'string') report(file, `image "${media.src}" requires alt text`);
        if (!/^https?:\/\//.test(media.src) && !existsSync(resolve(dirname(file), media.src))) report(file, `media file not found: ${media.src}`);
      }
    } catch (error) {
      report(file, error instanceof Error ? error.message : String(error));
    }
  }

  for (const key of ['id', 'slug']) {
    const seen = new Map();
    for (const record of records) {
      const value = record.data[key];
      if (!value) continue;
      const prior = seen.get(value);
      if (prior) report(record.file, `duplicate ${key} "${value}" (also in ${relative(projectRoot, prior)})`);
      seen.set(value, record.file);
    }
  }

  const knownSlugs = new Set(records.map(({ data }) => data.slug).filter(Boolean));
  for (const { file, source } of records) {
    const links = source.matchAll(/\]\(\/work\/([a-z0-9-]+)\/?(?:#[^)]+)?\)/g);
    for (const link of links) {
      if (!knownSlugs.has(link[1])) report(file, `internal work link has no matching piece: ${link[1]}`);
    }
  }
}

if (errors.length > 0) {
  console.error(`Content validation failed with ${errors.length} error${errors.length === 1 ? '' : 's'}:\n`);
  for (const error of errors) console.error(`- ${error}`);
  process.exit(1);
}

console.log('Content validation passed.');
