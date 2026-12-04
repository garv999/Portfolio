import { useEffect } from 'react';
import { profile, projects } from '../data';
import { Rich } from './Rich';

export function ProjectPage({ slug }: { slug: string }) {
  const index = projects.findIndex((p) => p.slug.toLowerCase() === slug.toLowerCase());
  const project = projects[index];

  useEffect(() => {
    document.title = project ? `${project.name} · ${profile.name}` : profile.name;
    return () => {
      document.title = `${profile.name} · ${profile.role}`;
    };
  }, [project]);

  if (!project) {
    return (
      <main className="col narrow p-head">
        <h1 className="serif">Project not found</h1>
        <p><a className="u" href="#work">Back to all work</a></p>
      </main>
    );
  }

  const next = projects[(index + 1) % projects.length];
  const f = project.figure;

  return (
    <>
      <div className="aurora" aria-hidden="true"><i /><i /><i /></div>
      <header className="p-top">
        <div className="col narrow">
          <a className="name" href="#top">{profile.name}</a>
          <span className="count">Project {index + 1} of {projects.length}</span>
        </div>
      </header>

      <main className="col narrow">
        <div className="p-head">
          <a className="back" href="#work">← All work</a>
          <h1 className="serif">{project.name}</h1>
          <p>{project.tagline}</p>
        </div>

        <dl className="meta">
          <div><dt>Role</dt><dd>{project.role}</dd></div>
          <div><dt>Stack</dt><dd>{project.stack}</dd></div>
          <div><dt>Year</dt><dd>{project.year}</dd></div>
          <div>
            <dt>Links</dt>
            <dd>
              {project.live && (
                <>
                  <a className="u" href={project.live} target="_blank" rel="noopener noreferrer">Live demo ↗</a>{' · '}
                </>
              )}
              <a className="u" href={project.code} target="_blank" rel="noopener noreferrer">Code ↗</a>
            </dd>
          </div>
        </dl>

        <figure>
          <div className="fig">
            {f.kind === 'image' ? (
              <img src={f.src} alt={f.alt} style={{ objectPosition: f.position }} />
            ) : (
              <pre>{f.lines.join('\n')}</pre>
            )}
          </div>
          <figcaption className="cap">{project.caption}</figcaption>
        </figure>

        <dl className="prose">
          <dt>Problem</dt><dd><Rich text={project.problem} /></dd>
          <dt>Approach</dt><dd><Rich text={project.approach} /></dd>
          <dt>Result</dt><dd><Rich text={project.result} /></dd>
        </dl>

        <div className="nums">
          {project.numbers.map((n) => (
            <div key={n.label}><span className="serif">{n.value}</span><span>{n.label}</span></div>
          ))}
        </div>

        <nav className="next" aria-label="Project navigation">
          <a href="#work">← All work</a>
          <a href={`#/work/${next.slug}`}>Next: <b>{next.name}</b> →</a>
        </nav>
      </main>
    </>
  );
}
