import fm from 'front-matter';

// metro.transformer.js turns each .md file into a module that exports its text.
const files = (require as any).context('../content', false, /\.md$/);

export type Post = { title: string; subtitle?: string; date?: string; body: string };

export const slugs: string[] = files.keys().map((key: string) => key.replace(/^\.\/|\.md$/g, ''));

/**
 * The title comes from front matter or, without it, from the opening `# Heading`.
 * A `### Line` right after that heading becomes the subtitle.
 */
export function getPost(slug: string): Post | null {
  if (!slugs.includes(slug)) return null;
  const { attributes, body } = fm<{ title?: string; date?: string }>(files(`./${slug}.md`));

  let rest = body.trim();
  let title = attributes.title;
  let subtitle: string | undefined;
  if (!title) {
    const opening = rest.match(/^# (.+)\n+(?:### (.+)\n+)?(?:---\n+)?/);
    if (opening) {
      [, title, subtitle] = opening;
      rest = rest.slice(opening[0].length);
    }
  }
  return { title: title ?? slug, subtitle, date: attributes.date, body: rest };
}

export const headingId = (text: string) =>
  text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/** Top-level headings, for the contents list. Skips fenced code. */
export const contentsOf = (body: string): string[] =>
  [...body.replace(/```[\s\S]*?```/g, '').matchAll(/^# (.+)$/gm)].map(m => m[1].trim());
