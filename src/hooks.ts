import { useCallback, useEffect, useState } from 'react';

export type Theme = 'dark' | 'light';

const STORAGE_KEY = 'theme';

function currentTheme(): Theme {
  // index.html sets data-theme before React loads, so the page never flashes the wrong colours.
  return document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
}

/** Dark/light theme: remembers the visitor's choice, otherwise follows their device setting. */
export function useTheme() {
  const [theme, setTheme] = useState<Theme>(currentTheme);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#0b0b0c' : '#fafaf9');
  }, [theme]);

  useEffect(() => {
    // Follow live changes to the device setting until the visitor picks a theme themselves.
    const media = window.matchMedia('(prefers-color-scheme: light)');
    const onChange = (e: MediaQueryListEvent) => {
      if (!localStorage.getItem(STORAGE_KEY)) setTheme(e.matches ? 'light' : 'dark');
    };
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, []);

  const toggle = useCallback(() => {
    setTheme((t) => {
      const next = t === 'dark' ? 'light' : 'dark';
      try {
        localStorage.setItem(STORAGE_KEY, next);
      } catch {
        /* private browsing: the choice just isn't remembered */
      }
      return next;
    });
  }, []);

  return { theme, toggle };
}

/**
 * Tiny hash router, so project pages work on GitHub Pages without server rewrites.
 * "#/work/<slug>" opens a project page; anything else (e.g. "#work") is the home page,
 * scrolled to that section.
 */
export type Route = { page: 'project'; slug: string } | { page: 'home'; section: string };

function readRoute(): Route {
  const m = window.location.hash.match(/^#\/work\/([^/?#]+)/);
  return m ? { page: 'project', slug: decodeURIComponent(m[1]) } : { page: 'home', section: window.location.hash.slice(1) };
}

export function useRoute() {
  const [route, setRoute] = useState<Route>(readRoute);

  useEffect(() => {
    const onHash = () => setRoute(readRoute());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  useEffect(() => {
    if (route.page === 'project') {
      window.scrollTo({ top: 0 });
    } else if (route.section) {
      // wait one frame so the home page has rendered before scrolling to the section
      requestAnimationFrame(() => document.getElementById(route.section)?.scrollIntoView());
    }
  }, [route]);

  return route;
}

/**
 * Fades each ".reveal" element in the first time it scrolls into view.
 * index.html adds "reveal-on" to <html> before paint, so nothing flashes; the CSS turns it off for reduced motion.
 */
export function useReveal() {
  useEffect(() => {
    const items = document.querySelectorAll('.reveal:not(.in)');
    if (!('IntersectionObserver' in window)) {
      items.forEach((el) => el.classList.add('in'));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add('in');
            io.unobserve(e.target);
          }
        }
      },
      { threshold: 0.05, rootMargin: '0px 0px -40px 0px' },
    );
    items.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
}
