import type { CollectionEntry } from 'astro:content';

export interface Term {
  name: string;
  slug: string;
  count: number;
}

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function collect(
  posts: CollectionEntry<'blog'>[],
  values: (post: CollectionEntry<'blog'>) => string[],
): Term[] {
  const terms = new Map<string, Term>();

  for (const post of posts) {
    for (const name of values(post)) {
      const slug = slugify(name);
      if (!slug) continue;

      const term = terms.get(slug);
      if (term) term.count += 1;
      else terms.set(slug, { name, slug, count: 1 });
    }
  }

  return [...terms.values()];
}

export function collectCategories(posts: CollectionEntry<'blog'>[]): Term[] {
  return collect(posts, (post) => [post.data.category]).sort((a, b) =>
    a.name.localeCompare(b.name),
  );
}

export function collectTags(posts: CollectionEntry<'blog'>[]): Term[] {
  return collect(posts, (post) => post.data.tags).sort(
    (a, b) => b.count - a.count || a.name.localeCompare(b.name),
  );
}

export function sortByDate(posts: CollectionEntry<'blog'>[]): CollectionEntry<'blog'>[] {
  return [...posts].sort(
    (a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf(),
  );
}
