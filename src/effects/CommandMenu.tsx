import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { profile, projects } from '../data';
import { finePointer } from './motion';

/**
 * ⌘K / Ctrl+K command menu: jump to a section or project, copy the email, download the resume, switch theme.
 * Also opens from the "⌘K" button in the header (it dispatches "open-command-menu").
 */
type Item = { group: string; label: string; hint?: string; run: () => void };


function go(hash: string) {
  if (window.location.hash === hash) {
    // same hash: hashchange won't fire, so scroll ourselves
    document.getElementById(hash.slice(1))?.scrollIntoView();
    if (hash.startsWith('#/')) window.scrollTo({ top: 0 });
  } else {
    window.location.hash = hash;
  }
}

export function CommandMenu({ onToggleTheme, theme }: { onToggleTheme: () => void; theme: string }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const [toast, setToast] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);

  const items = useMemo<Item[]>(() => {
    const flash = (msg: string) => {
      setToast(msg);
      window.setTimeout(() => setToast(''), 1800);
    };
    return [
      ...[
        ['Home', '#top'], ['Work', '#work'], ['Experience', '#experience'], ['Education', '#education'], ['Contact', '#contact'],
      ].map(([label, hash]) => ({ group: 'Go to', label, run: () => go(hash) })),
      ...projects.map((p) => ({ group: 'Projects', label: p.name, hint: p.year, run: () => go(`#/work/${p.slug}`) })),
      {
        group: 'Actions', label: 'Copy email', hint: profile.email,
        run: () => navigator.clipboard.writeText(profile.email).then(() => flash('Email copied'), () => (window.location.href = `mailto:${profile.email}`)),
      },
      {
        group: 'Actions', label: 'Download resume', hint: 'PDF',
        run: () => {
          const a = document.createElement('a');
          a.href = profile.resume;
          a.download = 'Garv_Agarwal_Resume.pdf';
          a.click();
        },
      },
      { group: 'Actions', label: `Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`, run: onToggleTheme },
      { group: 'Actions', label: 'Open GitHub', hint: '↗', run: () => window.open(profile.github, '_blank', 'noopener') },
      { group: 'Actions', label: 'Open LinkedIn', hint: '↗', run: () => window.open(profile.linkedin, '_blank', 'noopener') },
    ];
  }, [onToggleTheme, theme]);

  const q = query.trim().toLowerCase();
  const shown = q ? items.filter((i) => `${i.label} ${i.hint ?? ''} ${i.group}`.toLowerCase().includes(q)) : items;

  // open / close from the keyboard or the header button
  useEffect(() => {
    const onKey = (e: globalThis.KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen((o) => !o);
      }
    };
    const onOpen = () => setOpen(true);
    window.addEventListener('keydown', onKey);
    window.addEventListener('open-command-menu', onOpen);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('open-command-menu', onOpen);
    };
  }, []);

  useEffect(() => {
    if (open) {
      returnFocus.current = document.activeElement as HTMLElement;
      setQuery('');
      setActive(0);
      document.body.style.overflow = 'hidden';
      // on phones, focusing the search box would pop up the keyboard and hide the list
      requestAnimationFrame(() => (finePointer() ? inputRef.current : dialogRef.current)?.focus());
    } else {
      document.body.style.overflow = '';
      returnFocus.current?.focus?.();
    }
  }, [open]);

  useEffect(() => {
    listRef.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' });
  }, [active]);

  const choose = (item: Item | undefined) => {
    if (!item) return;
    setOpen(false);
    // let the menu close and focus return before navigating
    requestAnimationFrame(item.run);
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setActive((a) => (a + 1) % Math.max(shown.length, 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => (a - 1 + shown.length) % Math.max(shown.length, 1)); }
    else if (e.key === 'Enter') { e.preventDefault(); choose(shown[active]); }
    else if (e.key === 'Escape') { e.preventDefault(); setOpen(false); }
    else if (e.key === 'Tab') e.preventDefault(); // keep focus inside the dialog
  };

  return (
    <>
      {open && (
        <div className="cmdk-backdrop" onMouseDown={() => setOpen(false)}>
          <div className="cmdk" ref={dialogRef} tabIndex={-1} role="dialog" aria-modal="true" aria-label="Command menu" onMouseDown={(e) => e.stopPropagation()} onKeyDown={onKeyDown}>
            <input
              ref={inputRef}
              value={query}
              onChange={(e) => { setQuery(e.target.value); setActive(0); }}
              placeholder="Type a command or search…"
              role="combobox"
              aria-expanded="true"
              aria-controls="cmdk-list"
              aria-activedescendant={shown[active] ? `cmdk-${active}` : undefined}
              aria-autocomplete="list"
            />
            <ul id="cmdk-list" role="listbox" ref={listRef}>
              {shown.length === 0 && <li className="empty">No results</li>}
              {shown.map((item, i) => (
                <li key={`${item.group}-${item.label}`} role="presentation">
                  {(i === 0 || shown[i - 1].group !== item.group) && <div className="grp">{item.group}</div>}
                  <div
                    id={`cmdk-${i}`}
                    role="option"
                    aria-selected={i === active}
                    className="opt"
                    onMouseMove={() => setActive(i)}
                    onClick={() => choose(item)}
                  >
                    <span>{item.label}</span>
                    {item.hint && <span className="hint">{item.hint}</span>}
                  </div>
                </li>
              ))}
            </ul>
            <div className="cmdk-foot"><span>↑↓ to move</span><span>↵ to select</span><span>esc to close</span></div>
          </div>
        </div>
      )}
      <div className={`toast${toast ? ' show' : ''}`} role="status" aria-live="polite">{toast}</div>
    </>
  );
}
