import React, { useEffect, useRef } from 'react';

export type LiveCinemaVariant =
  | 'ambient'
  | 'hero'
  | 'prism'
  | 'premium'
  | 'showcase'
  | 'cyber'
  | 'wallet';

interface LiveAmbientBackdropProps {
  variant?: LiveCinemaVariant;
  theme?: 'light' | 'dark';
  className?: string;
}

/**
 * Luxury Obsidian × Molten Champagne Gold × Pearl Platinum live motion backdrop engine:
 * - "ambient": Crisp pure-white pearl (Light Mode) & deep obsidian-gold (Dark Mode),
 *   100% GPU-composited transforms with zero JS overhead.
 * - "premium" | "hero" | "showcase" | "prism" | "cyber": Real-time live cinema canvas (~30fps)
 *   featuring flowing molten champagne gold silk ribbons, orbiting twin architectural halo rings,
 *   volumetric light blooms, shimmering gold-dust bokeh, and sweeping cinema rays.
 *   Automatically pauses when offscreen or hidden and respects prefers-reduced-motion.
 */
export const LiveAmbientBackdrop: React.FC<LiveAmbientBackdropProps> = ({
  variant = 'ambient',
  theme = 'light',
  className = 'absolute inset-0 w-full h-full',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (variant === 'ambient') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let rafId = 0;
    let width = 0;
    let height = 0;
    let paused = document.hidden;
    let inView = true;
    let lastDrawTime = 0;
    let lastRenderT = 2.4;
    const FRAME_INTERVAL_MS = 33; // ~30fps fluid luxury cinema with low power use

    const applySize = (force = false) => {
      const parent = canvas.parentElement;
      const fallbackRect = parent ? parent.getBoundingClientRect() : null;
      const rawW = parent ? parent.clientWidth || fallbackRect?.width || window.innerWidth : window.innerWidth;
      const rawH = parent ? parent.clientHeight || fallbackRect?.height || 300 : 300;
      const nextW = Math.max(1, Math.floor(rawW));
      const nextH = Math.max(1, Math.floor(rawH));
      if (!force && width > 0 && height > 0) {
        if (Math.abs(canvas.width - nextW) <= 4 && Math.abs(canvas.height - nextH) <= 4) {
          return false;
        }
      }
      width = nextW;
      height = nextH;
      const changed = canvas.width !== width || canvas.height !== height;
      if (canvas.width !== width) canvas.width = width;
      if (canvas.height !== height) canvas.height = height;
      return changed;
    };

    applySize(true);

    let drawCinemaFn: ((t: number) => void) | null = null;
    const handleResize = () => {
      if (applySize(false) && drawCinemaFn) {
        drawCinemaFn(lastRenderT);
      }
    };

    const resizeObserver =
      typeof ResizeObserver !== 'undefined' && canvas.parentElement
        ? new ResizeObserver(() => handleResize())
        : null;
    if (resizeObserver && canvas.parentElement) {
      resizeObserver.observe(canvas.parentElement);
    }
    window.addEventListener('resize', handleResize);

    const intersectionObserver =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              inView = entries[0]?.isIntersecting ?? true;
            },
            { threshold: 0.01 },
          )
        : null;
    intersectionObserver?.observe(canvas);

    const drawCinema = (t: number) => {
      lastRenderT = t;
      const baseGrad = ctx.createLinearGradient(0, 0, width, height);

      if (variant === 'wallet') {
        // Luxury Royal Obsidian × Emerald Velvet × 24K Molten Gold Wallet Vault
        baseGrad.addColorStop(0, '#07060b');
        baseGrad.addColorStop(0.32, '#140c21');
        baseGrad.addColorStop(0.66, '#091f1b');
        baseGrad.addColorStop(1, '#1b1307');
      } else if (variant === 'premium') {
        // Signature Jet Obsidian × Molten Champagne Gold VIP Cinema
        baseGrad.addColorStop(0, '#070709');
        baseGrad.addColorStop(0.38, '#171209');
        baseGrad.addColorStop(0.72, '#0c0d12');
        baseGrad.addColorStop(1, '#1a1308');
      } else if (variant === 'prism') {
        // Obsidian Velvet × Warm Rose-Gold × Champagne Pearl
        baseGrad.addColorStop(0, '#09080c');
        baseGrad.addColorStop(0.42, '#1a1216');
        baseGrad.addColorStop(0.76, '#0e1017');
        baseGrad.addColorStop(1, '#1c1510');
      } else if (variant === 'showcase') {
        // Noir Architectural Slate × Brushed Platinum × Warm Gold Edge
        baseGrad.addColorStop(0, '#06070a');
        baseGrad.addColorStop(0.46, '#10141f');
        baseGrad.addColorStop(0.82, '#0b0e16');
        baseGrad.addColorStop(1, '#15120d');
      } else if (variant === 'cyber') {
        // Carbon Obsidian × Deep Emerald-Gold Precision
        baseGrad.addColorStop(0, '#05090a');
        baseGrad.addColorStop(0.46, '#0a191b');
        baseGrad.addColorStop(0.82, '#090e14');
        baseGrad.addColorStop(1, '#14130b');
      } else {
        // Flagship Hero: Deep Obsidian × Molten Gold × Midnight Graphite
        baseGrad.addColorStop(0, '#06070a');
        baseGrad.addColorStop(0.44, '#14110a');
        baseGrad.addColorStop(0.8, '#0c111d');
        baseGrad.addColorStop(1, '#161108');
      }

      ctx.fillStyle = baseGrad;
      ctx.fillRect(0, 0, width, height);

      const maxDim = Math.max(width, height);

      // Volumetric flowing luxury light blooms
      const orbs =
        variant === 'wallet'
          ? [
              {
                x: width * (0.14 + 0.18 * Math.sin(t * 0.62)),
                y: height * (0.22 + 0.22 * Math.cos(t * 0.48)),
                r: maxDim * 0.64,
                c0: 'rgba(16, 185, 129, 0.46)',
                c1: 'rgba(16, 185, 129, 0)',
              },
              {
                x: width * (0.86 + 0.14 * Math.cos(t * 0.56)),
                y: height * (0.24 + 0.20 * Math.sin(t * 0.44)),
                r: maxDim * 0.60,
                c0: 'rgba(245, 158, 11, 0.50)',
                c1: 'rgba(245, 158, 11, 0)',
              },
              {
                x: width * (0.50 + 0.24 * Math.sin(t * 0.46 + 1.3)),
                y: height * (0.86 + 0.14 * Math.cos(t * 0.42)),
                r: maxDim * 0.56,
                c0: 'rgba(168, 85, 247, 0.34)',
                c1: 'rgba(168, 85, 247, 0)',
              },
              {
                x: width * (0.52 + 0.20 * Math.cos(t * 0.52 + 0.7)),
                y: height * (0.44 + 0.18 * Math.sin(t * 0.40)),
                r: maxDim * 0.38,
                c0: 'rgba(254, 240, 138, 0.24)',
                c1: 'rgba(254, 240, 138, 0)',
              },
            ]
          : variant === 'premium'
          ? [
              {
                x: width * (0.16 + 0.16 * Math.sin(t * 0.52)),
                y: height * (0.24 + 0.2 * Math.cos(t * 0.4)),
                r: maxDim * 0.62,
                c0: 'rgba(245, 158, 11, 0.44)',
                c1: 'rgba(245, 158, 11, 0)',
              },
              {
                x: width * (0.84 + 0.14 * Math.cos(t * 0.46)),
                y: height * (0.26 + 0.22 * Math.sin(t * 0.38)),
                r: maxDim * 0.56,
                c0: 'rgba(253, 224, 71, 0.28)',
                c1: 'rgba(253, 224, 71, 0)',
              },
              {
                x: width * (0.52 + 0.22 * Math.sin(t * 0.36 + 1.1)),
                y: height * (0.84 + 0.14 * Math.cos(t * 0.36)),
                r: maxDim * 0.54,
                c0: 'rgba(217, 119, 6, 0.36)',
                c1: 'rgba(217, 119, 6, 0)',
              },
              {
                x: width * (0.5 + 0.24 * Math.cos(t * 0.42 + 0.6)),
                y: height * (0.42 + 0.16 * Math.sin(t * 0.34)),
                r: maxDim * 0.36,
                c0: 'rgba(255, 251, 235, 0.20)',
                c1: 'rgba(255, 251, 235, 0)',
              },
            ]
          : variant === 'prism'
            ? [
                {
                  x: width * (0.18 + 0.16 * Math.sin(t * 0.48)),
                  y: height * (0.24 + 0.18 * Math.cos(t * 0.38)),
                  r: maxDim * 0.58,
                  c0: 'rgba(251, 146, 60, 0.38)',
                  c1: 'rgba(251, 146, 60, 0)',
                },
                {
                  x: width * (0.84 + 0.14 * Math.cos(t * 0.44)),
                  y: height * (0.28 + 0.18 * Math.sin(t * 0.36)),
                  r: maxDim * 0.54,
                  c0: 'rgba(244, 114, 182, 0.26)',
                  c1: 'rgba(244, 114, 182, 0)',
                },
                {
                  x: width * (0.5 + 0.22 * Math.sin(t * 0.34 + 1.4)),
                  y: height * (0.84 + 0.14 * Math.cos(t * 0.34)),
                  r: maxDim * 0.54,
                  c0: 'rgba(251, 191, 36, 0.32)',
                  c1: 'rgba(251, 191, 36, 0)',
                },
                {
                  x: width * (0.48 + 0.22 * Math.cos(t * 0.4 + 0.6)),
                  y: height * (0.42 + 0.16 * Math.sin(t * 0.32)),
                  r: maxDim * 0.34,
                  c0: 'rgba(255, 255, 255, 0.18)',
                  c1: 'rgba(255, 255, 255, 0)',
                },
              ]
            : variant === 'cyber'
              ? [
                  {
                    x: width * (0.2 + 0.18 * Math.sin(t * 0.5)),
                    y: height * (0.26 + 0.18 * Math.cos(t * 0.4)),
                    r: maxDim * 0.58,
                    c0: 'rgba(16, 185, 129, 0.36)',
                    c1: 'rgba(16, 185, 129, 0)',
                  },
                  {
                    x: width * (0.82 + 0.15 * Math.cos(t * 0.44)),
                    y: height * (0.28 + 0.18 * Math.sin(t * 0.38)),
                    r: maxDim * 0.54,
                    c0: 'rgba(245, 158, 11, 0.28)',
                    c1: 'rgba(245, 158, 11, 0)',
                  },
                  {
                    x: width * (0.52 + 0.22 * Math.sin(t * 0.36 + 1.5)),
                    y: height * (0.84 + 0.14 * Math.cos(t * 0.34)),
                    r: maxDim * 0.52,
                    c0: 'rgba(45, 212, 191, 0.24)',
                    c1: 'rgba(45, 212, 191, 0)',
                  },
                  {
                    x: width * (0.48 + 0.2 * Math.cos(t * 0.38 + 0.8)),
                    y: height * (0.4 + 0.16 * Math.sin(t * 0.34)),
                    r: maxDim * 0.34,
                    c0: 'rgba(255, 255, 255, 0.16)',
                    c1: 'rgba(255, 255, 255, 0)',
                  },
                ]
              : [
                  // Signature Noir Platinum × Champagne Gold ("hero" & "showcase")
                  {
                    x: width * (0.18 + 0.16 * Math.sin(t * 0.46)),
                    y: height * (0.24 + 0.18 * Math.cos(t * 0.38)),
                    r: maxDim * 0.58,
                    c0: 'rgba(245, 158, 11, 0.30)',
                    c1: 'rgba(245, 158, 11, 0)',
                  },
                  {
                    x: width * (0.84 + 0.14 * Math.cos(t * 0.42)),
                    y: height * (0.24 + 0.18 * Math.sin(t * 0.36)),
                    r: maxDim * 0.56,
                    c0: 'rgba(148, 163, 184, 0.26)',
                    c1: 'rgba(148, 163, 184, 0)',
                  },
                  {
                    x: width * (0.54 + 0.2 * Math.sin(t * 0.32 + 1.6)),
                    y: height * (0.86 + 0.12 * Math.cos(t * 0.34)),
                    r: maxDim * 0.52,
                    c0: 'rgba(217, 119, 6, 0.24)',
                    c1: 'rgba(217, 119, 6, 0)',
                  },
                  {
                    x: width * (0.48 + 0.22 * Math.cos(t * 0.38 + 0.9)),
                    y: height * (0.4 + 0.16 * Math.sin(t * 0.32)),
                    r: maxDim * 0.34,
                    c0: 'rgba(255, 255, 255, 0.16)',
                    c1: 'rgba(255, 255, 255, 0)',
                  },
                ];

      ctx.save();
      ctx.globalCompositeOperation = 'screen';

      for (const orb of orbs) {
        const g = ctx.createRadialGradient(orb.x, orb.y, 0, orb.x, orb.y, orb.r);
        g.addColorStop(0, orb.c0);
        g.addColorStop(1, orb.c1);
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, width, height);
      }

      // Twin architectural orbital gold halo rings (echoing the circular brand crest)
      const cx = width * (0.78 + 0.06 * Math.sin(t * 0.32));
      const cy = height * (0.48 + 0.08 * Math.cos(t * 0.26));
      const baseRad = Math.min(width, height) * 0.48;
      for (let ring = 0; ring < 3; ring += 1) {
        const rad = baseRad * (0.58 + ring * 0.34);
        const dir = ring % 2 === 0 ? 1 : -1;
        const startAng = t * dir * (0.36 - ring * 0.08) + ring * 2.1;
        ctx.beginPath();
        ctx.arc(cx, cy, rad, startAng, startAng + Math.PI * (1.25 - ring * 0.14));
        ctx.strokeStyle =
          variant === 'cyber' && ring === 1
            ? 'rgba(52, 211, 153, 0.26)'
            : ring === 0
              ? 'rgba(251, 191, 36, 0.34)'
              : ring === 1
                ? 'rgba(255, 255, 255, 0.20)'
                : 'rgba(245, 158, 11, 0.16)';
        ctx.lineWidth = ring === 0 ? 1.8 : 1.05;
        ctx.stroke();
      }

      // Sweeping diagonal champagne & platinum cinema spotlight beams
      const beam1X = width * (0.5 + 0.56 * Math.sin(t * 0.38));
      const beam1 = ctx.createLinearGradient(beam1X - width * 0.22, 0, beam1X + width * 0.22, height);
      beam1.addColorStop(0, 'rgba(255, 255, 255, 0)');
      beam1.addColorStop(0.5, 'rgba(254, 243, 199, 0.13)');
      beam1.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = beam1;
      ctx.fillRect(0, 0, width, height);

      const beam2X = width * (0.5 + 0.48 * Math.cos(t * 0.28 + 1.8));
      const beam2 = ctx.createLinearGradient(beam2X + width * 0.18, 0, beam2X - width * 0.18, height);
      beam2.addColorStop(0, 'rgba(255, 255, 255, 0)');
      beam2.addColorStop(
        0.5,
        variant === 'cyber' ? 'rgba(110, 231, 183, 0.10)' : 'rgba(251, 191, 36, 0.10)',
      );
      beam2.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = beam2;
      ctx.fillRect(0, 0, width, height);

      // 3 flowing liquid-gold & platinum silk aurora ribbons
      const ribbonCount = 3;
      const stepX = 28;
      for (let i = 0; i < ribbonCount; i += 1) {
        const yBase = height * (0.28 + i * 0.24);
        const amp = Math.max(12, height * (0.075 + i * 0.018));
        const freq = 0.0044 + i * 0.0011;
        const speed = t * (0.68 + i * 0.15) + i * 1.85;

        const pts: Array<[number, number]> = [];
        for (let x = 0; x <= width + stepX; x += stepX) {
          const y =
            yBase +
            Math.sin(x * freq + speed) * amp +
            Math.cos(x * freq * 0.62 - speed * 0.78) * (amp * 0.44);
          pts.push([x, y]);
        }

        ctx.beginPath();
        ctx.moveTo(0, height);
        for (let k = 0; k < pts.length; k += 1) {
          ctx.lineTo(pts[k][0], pts[k][1]);
        }
        ctx.lineTo(width, height);
        ctx.closePath();

        const waveGrad = ctx.createLinearGradient(0, yBase - amp, width, yBase + amp * 1.5);
        if (variant === 'wallet') {
          if (i === 0) {
            waveGrad.addColorStop(0, 'rgba(16, 185, 129, 0.16)');
            waveGrad.addColorStop(0.5, 'rgba(253, 224, 71, 0.18)');
            waveGrad.addColorStop(1, 'rgba(245, 158, 11, 0.14)');
          } else if (i === 1) {
            waveGrad.addColorStop(0, 'rgba(192, 132, 252, 0.14)');
            waveGrad.addColorStop(0.5, 'rgba(52, 211, 153, 0.18)');
            waveGrad.addColorStop(1, 'rgba(254, 243, 199, 0.14)');
          } else {
            waveGrad.addColorStop(0, 'rgba(245, 158, 11, 0.15)');
            waveGrad.addColorStop(0.5, 'rgba(255, 255, 255, 0.10)');
            waveGrad.addColorStop(1, 'rgba(16, 185, 129, 0.14)');
          }
        } else if (variant === 'cyber') {
          waveGrad.addColorStop(0, 'rgba(16, 185, 129, 0.10)');
          waveGrad.addColorStop(0.5, 'rgba(254, 243, 199, 0.12)');
          waveGrad.addColorStop(1, 'rgba(245, 158, 11, 0.09)');
        } else if (i === 0) {
          waveGrad.addColorStop(0, 'rgba(245, 158, 11, 0.11)');
          waveGrad.addColorStop(0.5, 'rgba(255, 251, 235, 0.14)');
          waveGrad.addColorStop(1, 'rgba(217, 119, 6, 0.09)');
        } else if (i === 1) {
          waveGrad.addColorStop(0, 'rgba(255, 255, 255, 0.07)');
          waveGrad.addColorStop(0.5, 'rgba(251, 191, 36, 0.15)');
          waveGrad.addColorStop(1, 'rgba(148, 163, 184, 0.08)');
        } else {
          waveGrad.addColorStop(0, 'rgba(217, 119, 6, 0.09)');
          waveGrad.addColorStop(0.5, 'rgba(254, 243, 199, 0.12)');
          waveGrad.addColorStop(1, 'rgba(255, 255, 255, 0.06)');
        }
        ctx.fillStyle = waveGrad;
        ctx.fill();

        // Warm glowing aura along crest
        ctx.beginPath();
        for (let k = 0; k < pts.length; k += 1) {
          if (k === 0) ctx.moveTo(pts[k][0], pts[k][1]);
          else ctx.lineTo(pts[k][0], pts[k][1]);
        }
        ctx.strokeStyle =
          variant === 'cyber' && i === 1
            ? 'rgba(52, 211, 153, 0.16)'
            : i % 2 === 0
              ? 'rgba(251, 191, 36, 0.18)'
              : 'rgba(255, 255, 255, 0.12)';
        ctx.lineWidth = 4;
        ctx.stroke();

        // Razor-sharp champagne gold / pearl silk thread
        ctx.strokeStyle =
          i === 0
            ? 'rgba(253, 224, 71, 0.44)'
            : i === 1
              ? 'rgba(255, 255, 255, 0.34)'
              : 'rgba(251, 191, 36, 0.28)';
        ctx.lineWidth = 1.15;
        ctx.stroke();
      }

      // Shimmering champagne gold dust bokeh + delicate constellation filaments
      const particleCount = variant === 'showcase' ? 14 : 20;
      const starPts: Array<[number, number]> = [];
      for (let p = 0; p < particleCount; p += 1) {
        const seed = p * 73.13;
        const px =
          ((seed * 19.7 + t * (10 + (p % 4) * 4.5) + Math.sin(t * 0.72 + seed) * 16) %
            (width + 36)) -
          18;
        const py =
          height -
          (((seed * 13.7 + t * (12 + (p % 3) * 5)) % (height + 30)) - 15);
        starPts.push([px, py]);
        const pr = 1.1 + (p % 4) * 0.65;
        const alpha = 0.26 + 0.32 * Math.sin(t * 1.9 + seed);

        ctx.beginPath();
        ctx.arc(px, py, pr * 2.9, 0, Math.PI * 2);
        ctx.fillStyle =
          p % 2 === 0
            ? `rgba(251, 191, 36, ${(alpha * 0.30).toFixed(3)})`
            : `rgba(255, 255, 255, ${(alpha * 0.22).toFixed(3)})`;
        ctx.fill();

        ctx.beginPath();
        ctx.arc(px, py, pr, 0, Math.PI * 2);
        ctx.fillStyle =
          p % 3 === 0
            ? `rgba(254, 240, 138, ${alpha.toFixed(3)})`
            : `rgba(255, 255, 255, ${alpha.toFixed(3)})`;
        ctx.fill();
      }

      // Subtle architectural gold constellation links
      const linkDist = Math.min(96, width * 0.2);
      ctx.lineWidth = 0.7;
      for (let i = 0; i < starPts.length; i += 1) {
        for (let j = i + 1; j < starPts.length; j += 1) {
          const dx = starPts[i][0] - starPts[j][0];
          const dy = starPts[i][1] - starPts[j][1];
          const d = Math.hypot(dx, dy);
          if (d < linkDist) {
            const op = ((1 - d / linkDist) * 0.14).toFixed(3);
            ctx.beginPath();
            ctx.moveTo(starPts[i][0], starPts[i][1]);
            ctx.lineTo(starPts[j][0], starPts[j][1]);
            ctx.strokeStyle = `rgba(253, 230, 138, ${op})`;
            ctx.stroke();
          }
        }
      }

      // Periodic golden lens-glint shooting streak
      const streakPhase = (t * 0.38) % 1;
      if (streakPhase < 0.30) {
        const prog = streakPhase / 0.30;
        const sx = width * (0.08 + prog * 0.86);
        const sy = height * (0.16 + prog * 0.38);
        const tail = Math.min(96, width * 0.18);
        const streakGrad = ctx.createLinearGradient(sx - tail, sy - tail * 0.32, sx, sy);
        streakGrad.addColorStop(0, 'rgba(251, 191, 36, 0)');
        streakGrad.addColorStop(0.65, 'rgba(253, 224, 71, 0.32)');
        streakGrad.addColorStop(1, 'rgba(255, 255, 255, 0.65)');
        ctx.beginPath();
        ctx.moveTo(sx - tail, sy - tail * 0.32);
        ctx.lineTo(sx, sy);
        ctx.strokeStyle = streakGrad;
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }

      ctx.restore();
    };

    drawCinemaFn = drawCinema;

    if (reducedMotion) {
      drawCinema(2.4);
      return () => {
        window.removeEventListener('resize', handleResize);
        resizeObserver?.disconnect();
        intersectionObserver?.disconnect();
      };
    }

    drawCinema(0);
    const startTime = performance.now();
    const tick = (now: number) => {
      if (!paused && inView && now - lastDrawTime >= FRAME_INTERVAL_MS) {
        lastDrawTime = now;
        drawCinema((now - startTime) * 0.001);
      }
      rafId = window.requestAnimationFrame(tick);
    };

    const handleVisibility = () => {
      paused = document.hidden;
    };
    document.addEventListener('visibilitychange', handleVisibility);
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('resize', handleResize);
      resizeObserver?.disconnect();
      intersectionObserver?.disconnect();
    };
  }, [variant]);

  if (variant === 'ambient') {
    const isDark = theme === 'dark';
    const videoSrc = isDark ? '/assets/live-dark-theme.mp4' : '/assets/live-white-theme.mp4';
    const posterSrc = isDark
      ? '/src/assets/images/backdrop_obsidian_black_1796730435747.jpg'
      : '/src/assets/images/backdrop_white_theme_1796727864186.jpg';

    return (
      <div
        aria-hidden="true"
        className={`pointer-events-none select-none overflow-hidden transition-colors duration-300 ${className}`}
        style={{
          background: isDark
            ? 'radial-gradient(circle at 50% 0%, #09090b 0%, #030304 52%, #000000 100%)'
            : 'linear-gradient(145deg, #f3f7ff 0%, #ffffff 50%, #f5f1ff 100%)',
        }}
      >
        {/* Dedicated Theme Live Looping Video */}
        <video
          key={videoSrc}
          src={videoSrc}
          poster={posterSrc}
          autoPlay
          loop
          muted
          playsInline
          preload="auto"
          onCanPlay={(e) => {
            void e.currentTarget.play().catch(() => {});
          }}
          className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-500 ${
            isDark ? 'opacity-85' : 'opacity-65'
          }`}
        />

        {/* Calibrated Theme Readability Scrim */}
        <div
          className="absolute inset-0 transition-opacity duration-300"
          style={{
            background: isDark
              ? 'radial-gradient(circle at 50% 10%, rgba(16, 16, 18, 0.24) 0%, rgba(4, 4, 5, 0.62) 56%, rgba(0, 0, 0, 0.84) 100%)'
              : 'radial-gradient(circle at 18% 12%, rgba(255, 255, 255, 0.45) 0%, rgba(244, 248, 255, 0.52) 52%, rgba(248, 250, 255, 0.68) 100%)',
          }}
        />

        {/* Subtle Luminous Ambient Accent Orbs */}
        <div
          className="ambient-orb-1 absolute -top-32 -left-24 w-[48vmax] h-[48vmax] rounded-full opacity-70"
          style={{
            background: isDark
              ? 'radial-gradient(circle, rgba(255, 255, 255, 0.045) 0%, rgba(245, 158, 11, 0.03) 42%, rgba(0, 0, 0, 0) 72%)'
              : 'radial-gradient(circle, rgba(56, 189, 248, 0.18) 0%, rgba(167, 139, 250, 0.10) 48%, rgba(255, 255, 255, 0) 72%)',
          }}
        />
        <div
          className="ambient-orb-2 absolute -bottom-32 -right-24 w-[50vmax] h-[50vmax] rounded-full opacity-70"
          style={{
            background: isDark
              ? 'radial-gradient(circle, rgba(245, 158, 11, 0.055) 0%, rgba(39, 39, 42, 0.08) 46%, rgba(0, 0, 0, 0) 72%)'
              : 'radial-gradient(circle, rgba(251, 191, 36, 0.16) 0%, rgba(52, 211, 153, 0.10) 48%, rgba(255, 255, 255, 0) 72%)',
          }}
        />
      </div>
    );
  }

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none select-none block ${className}`}
    />
  );
};
