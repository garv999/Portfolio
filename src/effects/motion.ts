import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';

/** True when the visitor asked their device to reduce motion. */
export const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** True for a mouse or trackpad (not touch). Hover-driven effects only run here. */
export const finePointer = () => window.matchMedia('(hover: hover) and (pointer: fine)').matches;

/** Shows "⌘K" on Apple devices and "Ctrl K" elsewhere. */
export const isMac = () => /Mac|iPhone|iPad/.test(navigator.userAgent);

/** Opens the command menu from anywhere (e.g. the header button). */
export const openCommandMenu = () => window.dispatchEvent(new Event('open-command-menu'));

/** Reads a theme colour from the CSS variables as [r, g, b]. */
export function themeRGB(name: string): [number, number, number] {
  const hex = getComputedStyle(document.documentElement).getPropertyValue(name).trim().replace('#', '');
  const n = parseInt(hex.length === 3 ? hex.replace(/./g, '$&$&') : hex, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

/** Calls back whenever the dark/light theme changes. */
export function onThemeChange(cb: () => void) {
  const mo = new MutationObserver(cb);
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  return () => mo.disconnect();
}

/** Becomes true the first time the element scrolls into view, then stays true. */
export function useSeenOnce<T extends Element>(): [RefObject<T>, boolean] {
  const ref = useRef<T>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || seen) return;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        setSeen(true);
        io.disconnect();
      }
    }, { threshold: 0.3 });
    io.observe(el);
    return () => io.disconnect();
  }, [seen]);
  return [ref, seen];
}

/**
 * Runs a canvas animation loop only while the canvas is on screen and the tab is visible.
 * `draw` gets the 2D context, CSS-pixel size and elapsed seconds. With reduced motion it draws one still frame.
 */
export function useCanvasLoop(
  ref: RefObject<HTMLCanvasElement>,
  setup: (w: number, h: number) => void,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number, dt: number) => void,
  stillFrames = 600,
) {
  const setupRef = useRef(setup);
  const drawRef = useRef(draw);
  setupRef.current = setup;
  drawRef.current = draw;

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    let w = 0, h = 0, raf = 0, last = 0, visible = false;
    const still = reducedMotion();

    const resize = () => {
      const r = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const first = w === 0;
      w = r.width; h = r.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (first) setupRef.current(w, h);
      if (still) {
        // fast-forward the simulation, then paint a single frame
        for (let i = 0; i < stillFrames; i++) drawRef.current(ctx, w, h, 1 / 60);
      }
    };

    const frame = (t: number) => {
      const dt = last ? Math.min((t - last) / 1000, 0.05) : 1 / 60;
      last = t;
      drawRef.current(ctx, w, h, dt);
      raf = requestAnimationFrame(frame);
    };
    const start = () => {
      if (still || raf || !visible || document.hidden) return;
      last = 0;
      raf = requestAnimationFrame(frame);
    };
    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    resize();
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) start(); else stop();
    });
    io.observe(canvas);
    const onVis = () => (document.hidden ? stop() : start());
    document.addEventListener('visibilitychange', onVis);
    const offTheme = onThemeChange(() => still && drawRef.current(ctx, w, h, 0));

    return () => {
      stop();
      ro.disconnect();
      io.disconnect();
      offTheme();
      document.removeEventListener('visibilitychange', onVis);
    };
  }, [ref, stillFrames]);
}

/** 3D tilt toward the mouse, with a soft glare. Returns a ref for the element (mouse/trackpad only). */
export function useTilt<T extends HTMLElement>(max = 6) {
  const cleanup = useRef<() => void>();
  return useCallback(
    (el: T | null) => {
      cleanup.current?.();
      cleanup.current = undefined;
      if (!el || !finePointer() || reducedMotion()) return;
      let raf = 0;
      const move = (e: PointerEvent) => {
        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(() => {
          const r = el.getBoundingClientRect();
          const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
          el.style.setProperty('--rx', `${((0.5 - py) * 2 * max).toFixed(2)}deg`);
          el.style.setProperty('--ry', `${((px - 0.5) * 2 * max).toFixed(2)}deg`);
          el.style.setProperty('--gx', `${(px * 100).toFixed(1)}%`);
          el.style.setProperty('--gy', `${(py * 100).toFixed(1)}%`);
          el.classList.add('tilting');
        });
      };
      const leave = () => {
        cancelAnimationFrame(raf);
        el.classList.remove('tilting');
        el.style.setProperty('--rx', '0deg');
        el.style.setProperty('--ry', '0deg');
      };
      el.addEventListener('pointermove', move);
      el.addEventListener('pointerleave', leave);
      cleanup.current = () => {
        cancelAnimationFrame(raf);
        el.removeEventListener('pointermove', move);
        el.removeEventListener('pointerleave', leave);
      };
    },
    [max],
  );
}
