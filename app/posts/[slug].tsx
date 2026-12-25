import Head from 'expo-router/head';
import { useLocalSearchParams } from 'expo-router';
import { ReactNode } from 'react';
import ReactMarkdown from 'react-markdown';
import rehypeKatex from 'rehype-katex';
import remarkMath from 'remark-math';

import NotFound from '../+not-found';
import { contentsOf, getPost, headingId, slugs } from '@/lib/posts';

// Keep this version in step with the katex package, or the equations lose their layout.
const KATEX_CSS = 'https://cdn.jsdelivr.net/npm/katex@0.16.38/dist/katex.min.css';
const KATEX_INTEGRITY = 'sha384-/L6i+LN3dyoaK2jYG5ZLh5u13cjdsPDcFOSNJeFBFa/KgVXR5kOfTdiN3ft1uMAq';

export function generateStaticParams() {
  return slugs.map(slug => ({ slug }));
}

// The post title is the page's h1, so headings inside the post move down one level.
const components = {
  h1: ({ children }: { children?: ReactNode }) => <h2 id={headingId(String(children))}>{children}</h2>,
  h2: ({ children }: { children?: ReactNode }) => <h3>{children}</h3>,
  h3: ({ children }: { children?: ReactNode }) => <h4>{children}</h4>,
};

export default function PostPage() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const post = getPost(slug);
  if (!post) return <NotFound />;

  const contents = contentsOf(post.body);

  return (
    <div className="post">
      <Head>
        <title>{`${post.title}, Rishi Sharma`}</title>
        {post.subtitle && <meta name="description" content={post.subtitle} />}
        <link rel="stylesheet" href={KATEX_CSS} integrity={KATEX_INTEGRITY} crossOrigin="anonymous" />
      </Head>

      <header className="post-header">
        <a href="/" className="post-home">Rishi Sharma</a>
        <h1>{post.title}</h1>
        {post.subtitle && <p className="post-subtitle">{post.subtitle}</p>}
        {post.date && <time className="post-date" dateTime={post.date}>{post.date}</time>}
      </header>

      <div className="post-body">
        {contents.length > 2 && (
          <nav aria-label="Contents" className="post-contents">
            <h2>Contents</h2>
            <ul>
              {contents.map(heading => (
                <li key={heading}><a href={`#${headingId(heading)}`}>{heading}</a></li>
              ))}
            </ul>
          </nav>
        )}
        <article className="prose">
          <ReactMarkdown remarkPlugins={[remarkMath]} rehypePlugins={[rehypeKatex]} components={components}>
            {post.body}
          </ReactMarkdown>
        </article>
      </div>
    </div>
  );
}
