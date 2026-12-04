import { useEffect, useRef } from 'react';
import { finePointer, themeRGB, useCanvasLoop } from './motion';

/**
 * A slowly rotating 3D point-cloud sphere, wired like a neural network, with signals travelling along the links.
 * Plain canvas and a few lines of 3D maths, so no 3D library is needed. Leans gently toward the mouse.
 */
type V3 = [number, number, number];
type Pulse = { e: number; t: number; speed: number };

const N = 150;
const LINKS = 3; // each point links to its nearest neighbours

function fibonacciSphere(n: number): V3[] {
  const pts: V3[] = [];
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < n; i++) {
    const y = 1 - (i / (n - 1)) * 2;
    const r = Math.sqrt(1 - y * y);
    const a = golden * i;
    pts.push([Math.cos(a) * r, y, Math.sin(a) * r]);
  }
  return pts;
}

function nearestEdges(pts: V3[]): [number, number][] {
  const seen = new Set<string>();
  const edges: [number, number][] = [];
  pts.forEach((p, i) => {
    pts
      .map((q, j) => ({ j, d: (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2 + (p[2] - q[2]) ** 2 }))
      .filter((x) => x.j !== i)
      .sort((a, b) => a.d - b.d)
      .slice(0, LINKS)
      .forEach(({ j }) => {
        const key = i < j ? `${i}-${j}` : `${j}-${i}`;
        if (!seen.has(key)) { seen.add(key); edges.push([i, j]); }
      });
  });
  return edges;
}

const POINTS = fibonacciSphere(N);
const EDGES = nearestEdges(POINTS);

export function NetworkSphere() {
  const ref = useRef<HTMLCanvasElement>(null);
  const s = useRef({
    ry: 0, rx: -0.35, tiltX: 0, tiltY: 0, mx: 0, my: 0, frame: 0,
    text: [237, 237, 237] as number[], accent: [74, 222, 128] as number[],
    pulses: Array.from({ length: 10 }, () => ({ e: Math.floor(Math.random() * EDGES.length), t: Math.random(), speed: 0.4 + Math.random() * 0.6 })) as Pulse[],
  });

  // gentle lean toward the mouse (desktop only)
  useEffect(() => {
    if (!finePointer()) return;
    const onMove = (e: PointerEvent) => {
      s.current.mx = (e.clientX / window.innerWidth - 0.5) * 2;
      s.current.my = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, []);

  useCanvasLoop(
    ref,
    () => {},
    (ctx, w, h, dt) => {
      const st = s.current;
      if (dt === 0 || st.frame++ % 30 === 0) {
        st.text = themeRGB('--text');
        st.accent = themeRGB('--dot');
      }
      st.ry += dt * 0.18;
      st.tiltX += (st.my * 0.25 - st.tiltX) * 0.04;
      st.tiltY += (st.mx * 0.35 - st.tiltY) * 0.04;

      const R = Math.min(w, h) * 0.4;
      const cx = w / 2, cy = h / 2, f = R * 3.2;
      const ay = st.ry + st.tiltY, ax = st.rx + st.tiltX;
      const cyR = Math.cos(ay), syR = Math.sin(ay), cxR = Math.cos(ax), sxR = Math.sin(ax);

      // rotate and project every point; z runs from -1 (back) to 1 (front)
      const proj = POINTS.map(([x, y, z]) => {
        const x1 = x * cyR + z * syR, z1 = -x * syR + z * cyR;
        const y2 = y * cxR - z1 * sxR, z2 = y * sxR + z1 * cxR;
        const scale = f / (f - z2 * R);
        return { x: cx + x1 * R * scale, y: cy + y2 * R * scale, z: z2 };
      });

      const [r, g, b] = st.text;
      ctx.clearRect(0, 0, w, h);
      ctx.lineWidth = 1;
      for (const [i, j] of EDGES) {
        const a = proj[i], c = proj[j];
        const depth = (a.z + c.z + 2) / 4; // 0 back .. 1 front
        ctx.strokeStyle = `rgba(${r},${g},${b},${0.03 + depth * 0.16})`;
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(c.x, c.y); ctx.stroke();
      }
      for (const p of proj) {
        const depth = (p.z + 1) / 2;
        ctx.fillStyle = `rgba(${r},${g},${b},${0.15 + depth * 0.6})`;
        ctx.beginPath(); ctx.arc(p.x, p.y, 0.8 + depth * 1.6, 0, Math.PI * 2); ctx.fill();
      }
      // signals travelling along links
      const [ar, ag, ab] = st.accent;
      for (const pl of st.pulses) {
        pl.t += dt * pl.speed;
        if (pl.t > 1) { pl.t = 0; pl.e = Math.floor(Math.random() * EDGES.length); }
        const [i, j] = EDGES[pl.e];
        const a = proj[i], c = proj[j];
        const depth = (a.z + c.z + 2) / 4;
        const x = a.x + (c.x - a.x) * pl.t, y = a.y + (c.y - a.y) * pl.t;
        ctx.fillStyle = `rgba(${ar},${ag},${ab},${0.25 + depth * 0.75})`;
        ctx.beginPath(); ctx.arc(x, y, 1.6 + depth * 1.2, 0, Math.PI * 2); ctx.fill();
      }
    },
    1,
  );

  return <canvas ref={ref} className="sphere" aria-hidden="true" />;
}
