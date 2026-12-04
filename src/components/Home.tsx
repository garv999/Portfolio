import { useEffect, useState, type ReactNode } from 'react';
import { about, experience, profile, projects, skills, type Project } from '../data';
import { useReveal } from '../hooks';
import { NetworkSphere } from '../effects/NetworkSphere';
import { isMac, openCommandMenu, useTilt } from '../effects/motion';
import { MiniChart } from '../effects/widgets';

export function Home() {
  useReveal();
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <>
      <div className="aurora" aria-hidden="true"><i /><i /><i /></div>
      <header className={`top${scrolled ? ' scrolled' : ''}`}>
        <div className="col">
          <a className="name" href="#top">{profile.name}</a>
          <nav aria-label="Sections">
            <a href="#work">Work</a>
            <a href="#experience">Experience</a>
            <a href="#education">Education</a>
            <a href="#contact">Contact</a>
            <a href={profile.resume} target="_blank" rel="noopener noreferrer">Resume ↗</a>
            <button type="button" className="kbd" onClick={openCommandMenu} title="Open command menu">
              {isMac() ? '⌘K' : 'Ctrl K'}<span className="sr-only"> command menu</span>
            </button>
          </nav>
          <button type="button" className="menu-btn" onClick={openCommandMenu}>Menu</button>
        </div>
      </header>

      <main className="col" id="top">
        <section className="intro" aria-label="Introduction">
          <div className="intro-text">
            <h1 className="serif">
              Data &amp; AI engineer.
              <br />
              <em>I make messy data useful, then ship it.</em>
            </h1>
            <p>
              Hi, I'm Garv, a data and AI engineer. I take messy, real-world data, make it reliable with Python and SQL,
              and turn it into dashboards, machine-learning models and LLM tools that people actually use. I care about
              getting the numbers right before anyone builds on them.
            </p>
            <div className="status"><i aria-hidden="true" />{profile.status}</div>
            <div className="actions">
              <a className="btn solid" href="#work">See my work</a>
              <a className="btn" href={profile.resume} download="Garv_Agarwal_Resume.pdf">Download resume</a>
            </div>
          </div>
          <Portrait />
        </section>

        <div className="skillbar reveal" id="skills" aria-label="Skills">
          {skills.map((g) => (
            <div key={g.label}>
              <div className="sub">{g.label}</div>
              <ul className="tags">
                {g.items.map((t) => <li key={t}>{t}</li>)}
              </ul>
            </div>
          ))}
        </div>

        <Section id="work" label="Selected work" note={`${projects.length} projects`}>
          <Work />
        </Section>

        <Section id="experience" label="Experience">
          <ol className="timeline">
            {experience.map((x) => (
              <li key={x.role}>
                <div className="when">{x.dates}</div>
                <div className="what">
                  <div className="h"><b>{x.role}</b> <span>· {x.company}</span></div>
                  <ul className="pts">
                    {x.points.map((pt) => <li key={pt}>{pt}</li>)}
                  </ul>
                </div>
              </li>
            ))}
          </ol>
        </Section>

        <Section id="education" label="Education">
          <dl className="kv">
            <dt>Degree</dt>
            <dd>
              {about.education.degree} <em>· {about.education.school} · {about.education.years}</em>
            </dd>
            <dt>Certifications</dt>
            <dd>
              {about.certifications.map((c, i) => (
                <span key={c.name}>
                  {i > 0 && <br />}
                  <a className="u" href={c.url} target="_blank" rel="noopener noreferrer">{c.name}</a> <em>· {c.issuer}</em>
                </span>
              ))}
            </dd>
            <dt>Recognition</dt>
            <dd>
              {about.recognition.title} <em>· {about.recognition.note}</em>
            </dd>
          </dl>
        </Section>

        <Section id="contact" label="Contact">
          <div className="contact-grid">
            <div>
              <h2 className="serif">Let's work together.</h2>
              <p className="lead">
                I'm looking for Data Analyst, Data Scientist, Data Engineer and AI roles. The fastest way to reach me is by email.
              </p>
              <EmailCard />
              <div className="links">
                <a href={profile.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn ↗</a>
                <a href={profile.github} target="_blank" rel="noopener noreferrer">GitHub ↗</a>
                <a href={profile.resume} target="_blank" rel="noopener noreferrer">Resume ↗</a>
                <a href={gmailCompose} target="_blank" rel="noopener noreferrer">Email ↗</a>
              </div>
            </div>
            <NetworkSphere />
          </div>
        </Section>

        <footer>
          <span>© {profile.name}</span>
        </footer>
      </main>
    </>
  );
}

/** Opens a new Gmail message in the browser with the email address already in the "To" field. */
const gmailCompose = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(profile.email)}`;

/** A home-page section: label in the left column, content on the right. */
function Section({ id, label, note, children }: { id: string; label: string; note?: string; children: ReactNode }) {
  return (
    <section id={id} className="sec reveal">
      <div className="label">
        {label}
        {note && <small>{note}</small>}
      </div>
      <div className="body">{children}</div>
    </section>
  );
}

/** Featured projects as image cards, the rest as a list. */
function Work() {
  const featured = projects.filter((p) => p.featured);
  const rest = projects.filter((p) => !p.featured);

  return (
    <>
      <div className="cards">
        {featured.map((p) => <Card key={p.slug} project={p} />)}
      </div>
      <div className="rows">
        {rest.map((p) => (
          <a key={p.slug} className="row" href={`#/work/${p.slug}`}>
            <div className="t">{p.name} <span>· {p.summary}</span></div>
            <div className="year">{p.year} ↗</div>
          </a>
        ))}
      </div>
      <a className="more" href={profile.github} target="_blank" rel="noopener noreferrer">More on GitHub ↗</a>
    </>
  );
}

function Portrait() {
  const tilt = useTilt<HTMLElement>(5);
  return (
    <figure className="portrait tilt" ref={tilt}>
      <img src={profile.photo} alt={`Portrait of ${profile.name}`} width={336} height={470} />
    </figure>
  );
}

function Card({ project: p }: { project: Project }) {
  const f = p.figure;
  const tilt = useTilt<HTMLAnchorElement>(4);
  return (
    <a className="card tilt" href={`#/work/${p.slug}`} ref={tilt}>
      <div className="shot">
        {f.kind === 'image' && (
          <img
            src={f.src}
            srcSet={f.thumb ? `${f.thumb[0]} ${f.thumb[1]}w, ${f.src} 1400w` : undefined}
            sizes="(max-width: 640px) calc(100vw - 48px), 530px"
            alt={f.alt}
            style={{ objectPosition: f.cardPosition ?? f.position }}
            loading="lazy"
          />
        )}
      </div>
      <div className="info">
        <div className="t">{p.name}<span className="year">{p.year} ↗</span></div>
        <p>{p.summary.charAt(0).toUpperCase() + p.summary.slice(1)}</p>
        {p.chart && <MiniChart chart={p.chart} />}
        <div className="stack">{p.stack}</div>
      </div>
    </a>
  );
}

/** Email address with a one-click copy button. */
function EmailCard() {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      window.location.href = `mailto:${profile.email}`;
    }
  };

  return (
    <div className="email">
      <a href={`mailto:${profile.email}`}>{profile.email}</a>
      <button type="button" onClick={copy} aria-live="polite">{copied ? 'Copied ✓' : 'Copy email'}</button>
    </div>
  );
}
