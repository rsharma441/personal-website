import Head from 'expo-router/head';
import { useState } from 'react';

import InterestMap from '@/components/InterestMap';
import { BlogArt, CircArt, ClozeArt, RecordArt } from '@/components/WorkArt';
import { ViewId } from '@/lib/mapLayout';

export default function Home() {
  const [view, setView] = useState<ViewId>('depth-company');
  const dancing = view === 'dance';

  return (
    <div className="home">
      <Head>
        <title>Rishi Sharma</title>
        <meta
          name="description"
          content="Scientist, developer, artist. I try to understand how things work: not just machines or systems, but people, art, and the quiet patterns of nature."
        />
      </Head>

      <header className="home-header">
        <div className="home-bar">
          <p>Scientist, developer, artist</p>
          <nav aria-label="Main">
            <a href="#work">Work</a>
            <a href="#contact">Contact</a>
          </nav>
        </div>
        <h1>Rishi Sharma</h1>
      </header>

      <main>
        <section aria-label="Interest map" className="intro">
          <div className="bio">
            <p>
              I try to understand how things work: not just machines or systems, but people, art, and the
              quiet patterns of nature. When structure and feeling sit at the same table, that is when I
              feel most at peace.
            </p>
            <p>
              And if the table turns into a{' '}
              <button
                type="button"
                className="dance-word"
                aria-pressed={dancing}
                onClick={() => setView(dancing ? 'depth-company' : 'dance')}
              >
                dance floor
              </button>
              , I will happily test the geometry there too.
            </p>
            <p className="bio-hint">
              Each shape is one of my interests. Point at one to see what it is, or pick a category to pull
              it out of the crowd.
            </p>
          </div>
          <InterestMap view={view} onViewChange={setView} />
        </section>

        <section id="work" aria-label="Work" className="work">
          <a href="https://rsharma441.github.io/" className="panel panel-music is-wide">
            <span className="panel-text">
              <span className="panel-title">Music reviews</span>
              <span>
                My 17th annual review. This time I got through 178 albums, more than 35,000 minutes of
                listening.
              </span>
            </span>
            <RecordArt />
          </a>

          <a href="/posts/circ" className="panel panel-circ">
            <CircArt />
            <span className="panel-text">
              <span className="panel-title">Circulation-Incentivized Regional Currency</span>
              <span>
                A proposal for digital money that is worth more when you spend it nearby and decays when it
                sits still.
              </span>
            </span>
          </a>

          <a href="https://aclanthology.org/P18-2119.pdf" className="panel panel-paper">
            <ClozeArt />
            <span className="panel-text">
              <span className="panel-title">
                Tackling the Story Ending Biases in the Story Cloze Test
              </span>
              <span>
                Published at ACL 2018. Models were picking the right ending to a story without reading the
                story.
              </span>
            </span>
          </a>

          <a href="https://substack.com/@rsharma441" className="panel panel-blog is-wide">
            <span className="panel-text">
              <span className="panel-title">Blog</span>
              <span>Thoughts and randomness, on Substack.</span>
            </span>
            <BlogArt />
          </a>
        </section>
      </main>

      <footer id="contact" className="contact">
        <p>
          Make it rigorous.
          <br />
          Make it beautiful.
        </p>
        <nav aria-label="Contact">
          <a href="mailto:rsharma441@gmail.com">rsharma441@gmail.com</a>
          <a href="https://github.com/rsharma441">GitHub</a>
          <a href="https://www.linkedin.com/in/rsharma441/">LinkedIn</a>
          <a href="https://drive.google.com/file/d/1TodzckBqTjTNPIOfR4ZA-ATBytBp7DsF/view?usp=sharing">
            Resume
          </a>
        </nav>
      </footer>
    </div>
  );
}
