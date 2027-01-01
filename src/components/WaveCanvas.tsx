import { useEffect, useRef } from 'react';

interface WaveCanvasProps {
  variant: 'background' | 'hero';
  className?: string;
}

export function WaveCanvas({ variant, className }: WaveCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const pointer = { nx: 0, ny: 0, sx: 0, sy: 0 };
    let scrollPos = window.scrollY || 0;
    let smoothScroll = scrollPos;
    let w = 0;
    let h = 0;
    let raf = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const dpr = Math.min(window.devicePixelRatio || 1, window.innerWidth < 768 ? 1.5 : 2);
      w = rect.width;
      h = rect.height;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const onMouseMove = (e: MouseEvent) => {
      pointer.nx = (e.clientX / window.innerWidth - 0.5) * 2;
      pointer.ny = (e.clientY / window.innerHeight - 0.5) * 2;
    };

    const onScroll = () => {
      scrollPos = window.scrollY || 0;
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('mousemove', onMouseMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });

    const dotColor = (redMix: number, alpha: number) => {
      const isLight = document.body.classList.contains('light-mode');
      if (redMix > 0.62) {
        return isLight
          ? `rgba(239,68,68,${(alpha * 0.72).toFixed(3)})`
          : `rgba(239,68,68,${(alpha * 0.82).toFixed(3)})`;
      }
      if (redMix > 0.42) {
        return isLight
          ? `rgba(99,102,241,${(alpha * 0.65).toFixed(3)})`
          : `rgba(99,102,241,${(alpha * 0.75).toFixed(3)})`;
      }
      return isLight
        ? `rgba(37,99,235,${(alpha * 0.75).toFixed(3)})`
        : `rgba(59,130,246,${(alpha * 0.90).toFixed(3)})`;
    };

    const render = (now: number) => {
      const t = reduced ? 0.6 : now * 0.001;
      pointer.sx += (pointer.nx - pointer.sx) * 0.05;
      pointer.sy += (pointer.ny - pointer.sy) * 0.05;
      smoothScroll += (scrollPos - smoothScroll) * 0.08;

      if (w && h) {
        ctx.clearRect(0, 0, w, h);

        if (variant === 'background') {
          const cols = w < 640 ? 40 : 78;
          const rows = w < 640 ? 9 : 13;
          const sc = smoothScroll * 0.0014;
          const px = pointer.sx * 22;
          const py = pointer.sy * 12;

          for (let band = 0; band < 2; band++) {
            const dir = band === 0 ? 1 : -1;
            const yAnchor = band === 0 ? h * 0.24 : h * 0.78;
            for (let r = 0; r < rows; r++) {
              const vn = r / (rows - 1);
              for (let i = 0; i < cols; i++) {
                const un = i / (cols - 1);
                const x = un * (w + 60) - 30 + px * (0.2 + vn * 0.4) * dir;
                const drift =
                  Math.sin(un * 4.4 * dir - t * 0.55 + sc * 2.1 + vn * 1.9 + band * 2.2) * (h * 0.09) +
                  Math.cos(un * 7.8 + vn * 2.8 - t * 0.35 - sc * 1.3) * (h * 0.03);
                const slope = band === 0 ? (0.5 - un) * h * 0.24 : (un - 0.5) * h * 0.20;
                const spread = (vn - 0.5) * (h * 0.22) * (0.55 + 0.45 * Math.sin(un * Math.PI));
                const y = yAnchor + slope + spread + drift + py * (0.15 + vn * 0.35);

                if (y < -4 || y > h + 4 || x < -4 || x > w + 4) continue;
                const edge = Math.sin(un * Math.PI) * Math.sin(vn * Math.PI);
                const redMix =
                  (Math.sin(vn * Math.PI * 2.5 + un * 3.5 - t * 0.35 + band) * 0.5 + 0.5) *
                  (vn > 0.45 ? 0.85 : 0.2);
                const alpha = Math.max(0.03, Math.min(0.42, edge * 0.40));
                ctx.fillStyle = dotColor(redMix, alpha);
                ctx.fillRect(x, y, 1.4, 1.4);
              }
            }
          }
        } else {
          const cols = w < 640 ? 58 : 104;
          const rows = w < 640 ? 14 : 22;
          const px = pointer.sx * 16;
          const py = pointer.sy * 10;

          for (let r = 0; r < rows; r++) {
            const vn = r / (rows - 1);
            for (let i = 0; i < cols; i++) {
              const un = i / (cols - 1);
              const arch = Math.pow(1 - un, 1.55) * h * 0.6;
              const taper = Math.pow(1 - un, 1.35) * h * 0.85 + 4;
              const ripple =
                Math.sin(un * 5.2 - t * 0.85 + vn * 2.1) * (12 * (1 - un * 0.7)) +
                Math.cos(un * 9.5 + vn * 3.2 - t * 0.5) * (4.5 * (1 - un * 0.6));

              const x = un * (w * 0.94) - (1 - un) * 18 + vn * (1 - un) * 55 + px * (0.25 + vn * 0.5);
              const baseY = h * 0.08 + arch + vn * taper * 0.72 + ripple + py * (0.2 + vn * 0.4);
              if (baseY < -6 || baseY > h + 6 || x < -6 || x > w + 6) continue;

              const edgeFade = Math.sin(Math.min(1, un * 1.15) * Math.PI * 0.88) * (1 - vn * 0.55);
              const redRidge =
                (Math.sin(vn * Math.PI * 3.1 + un * 4.0 - t * 0.4) * 0.5 + 0.5) *
                (vn > 0.32 ? 0.9 : 0.25);
              const alpha = Math.max(
                0.05,
                Math.min(0.88, (0.9 - vn * 0.5) * (0.32 + edgeFade * 0.72) * (1 - un * 0.35))
              );
              const rad = (1.1 - vn * 0.25) * (1 - un * 0.3);
              ctx.fillStyle = dotColor(redRidge, alpha);
              ctx.fillRect(x, baseY, Math.max(0.9, rad * 1.5), Math.max(0.9, rad * 1.5));
            }
          }
        }
      }

      if (!reduced) {
        raf = requestAnimationFrame(render);
      }
    };

    const onVisibility = () => {
      if (document.hidden) {
        if (raf) cancelAnimationFrame(raf);
        raf = 0;
      } else if (!raf && !reduced) {
        raf = requestAnimationFrame(render);
      }
    };

    document.addEventListener('visibilitychange', onVisibility);
    raf = requestAnimationFrame(render);

    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [variant]);

  return <canvas ref={canvasRef} className={className} aria-hidden="true" />;
}
