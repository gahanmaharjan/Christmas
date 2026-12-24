import {useEffect, useRef} from 'react';

export interface SparkleBurst {
  id: number;
  x: number;
  y: number;
  count?: number;
  color?: 'gold' | 'star' | 'ice';
}

interface SnowCanvasProps {
  intensity: number; // 0..1 calm night -> joyful finale snowfall
  isFinale: boolean;
  burst: SparkleBurst | null;
}

interface Snowflake {
  x: number;
  y: number;
  radius: number;
  speedY: number;
  driftAmp: number;
  driftFreq: number;
  phase: number;
  opacity: number;
  layer: number; // 0 far, 1 mid, 2 near bokeh
}

interface Star {
  x: number;
  y: number;
  radius: number;
  phase: number;
  speed: number;
  baseAlpha: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  radius: number;
  color: string;
  gravity: number;
}

interface Ember {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  phase: number;
  alpha: number;
}

export function SnowCanvas({intensity, isFinale, burst}: SnowCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<Particle[]>([]);
  const intensityRef = useRef(intensity);
  const isFinaleRef = useRef(isFinale);
  const lastBurstIdRef = useRef<number | null>(null);

  intensityRef.current = intensity;
  isFinaleRef.current = isFinale;

  // Spawn burst particles whenever a new sparkle burst arrives
  useEffect(() => {
    if (!burst || burst.id === lastBurstIdRef.current) return;
    lastBurstIdRef.current = burst.id;

    const count = burst.count ?? 28;
    const palette =
      burst.color === 'star'
        ? ['#fff6d6', '#f7d382', '#ffd985', '#ffffff']
        : burst.color === 'ice'
          ? ['#e8f4ff', '#cfe6ff', '#f7dfa8', '#ffffff']
          : ['#ffe7a8', '#f3cb72', '#fff9eb', '#e4b357'];

    for (let i = 0; i < count; i += 1) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45;
      const speed = 1.0 + Math.random() * (burst.color === 'star' ? 4.4 : 3.2);
      particlesRef.current.push({
        x: burst.x,
        y: burst.y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 0.4,
        life: 0,
        maxLife: 46 + Math.random() * 44,
        radius: 1.4 + Math.random() * 2.6,
        color: palette[i % palette.length],
        gravity: 0.025 + Math.random() * 0.02,
      });
    }
  }, [burst]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const totalFlakes = prefersReducedMotion ? 55 : Math.min(185, Math.max(95, Math.floor(width / 8)));
    const flakes: Snowflake[] = Array.from({length: totalFlakes}, () => {
      const rand = Math.random();
      const layer = rand < 0.5 ? 0 : rand < 0.85 ? 1 : 2;
      const radius =
        layer === 0 ? 0.9 + Math.random() * 1.1 : layer === 1 ? 1.7 + Math.random() * 1.5 : 3.2 + Math.random() * 2.6;
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        radius,
        speedY: layer === 0 ? 0.35 + Math.random() * 0.35 : layer === 1 ? 0.72 + Math.random() * 0.55 : 1.1 + Math.random() * 0.7,
        driftAmp: layer === 0 ? 0.25 : layer === 1 ? 0.52 : 0.78,
        driftFreq: 0.004 + Math.random() * 0.006,
        phase: Math.random() * Math.PI * 2,
        opacity: layer === 0 ? 0.28 + Math.random() * 0.26 : layer === 1 ? 0.5 + Math.random() * 0.3 : 0.16 + Math.random() * 0.16,
        layer,
      };
    });

    const starCount = Math.min(85, Math.max(42, Math.floor(width / 20)));
    const stars: Star[] = Array.from({length: starCount}, () => ({
      x: Math.random() * width,
      y: Math.random() * height * 0.52,
      radius: 0.65 + Math.random() * 1.25,
      phase: Math.random() * Math.PI * 2,
      speed: 0.012 + Math.random() * 0.022,
      baseAlpha: 0.22 + Math.random() * 0.55,
    }));

    const embers: Ember[] = Array.from({length: 34}, () => ({
      x: width * (0.28 + Math.random() * 0.44),
      y: height * (0.35 + Math.random() * 0.55),
      vx: (Math.random() - 0.5) * 0.38,
      vy: -0.35 - Math.random() * 0.65,
      radius: 1.2 + Math.random() * 2.1,
      phase: Math.random() * Math.PI * 2,
      alpha: 0.3 + Math.random() * 0.55,
    }));

    let emberBlend = 0;
    let time = 0;
    let rafId = 0;

    const render = () => {
      time += 1;
      ctx.clearRect(0, 0, width, height);

      const targetEmber = isFinaleRef.current ? 1 : 0;
      emberBlend += (targetEmber - emberBlend) * 0.02;

      // Twinkling stars in upper sky
      for (const s of stars) {
        const twinkle = prefersReducedMotion ? 1 : 0.65 + 0.35 * Math.sin(time * s.speed + s.phase);
        const alpha = s.baseAlpha * twinkle * (1 + emberBlend * 0.25);
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(245, 239, 225, ${Math.min(0.95, alpha)})`;
        ctx.fill();
      }

      // Falling multi-layer snow
      const currentIntensity = intensityRef.current;
      const activeFlakeCount = Math.floor(
        flakes.length * (0.64 + currentIntensity * 0.36),
      );
      const speedBoost = 1 + currentIntensity * 0.48;

      for (let i = 0; i < activeFlakeCount; i += 1) {
        const f = flakes[i];
        if (!prefersReducedMotion) {
          f.y += f.speedY * speedBoost;
          f.x += Math.sin(time * f.driftFreq + f.phase) * f.driftAmp + currentIntensity * 0.22;
          if (f.y > height + 12) {
            f.y = -12;
            f.x = Math.random() * width;
          }
          if (f.x > width + 16) f.x = -16;
          if (f.x < -16) f.x = width + 16;
        }

        if (f.layer === 2) {
          // Soft bokeh foreground snowflake
          const rad = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.radius * 1.45);
          rad.addColorStop(0, `rgba(242, 247, 255, ${f.opacity * (1 + emberBlend * 0.22)})`);
          rad.addColorStop(1, 'rgba(242, 247, 255, 0)');
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.radius * 1.45, 0, Math.PI * 2);
          ctx.fillStyle = rad;
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.radius, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(244, 248, 255, ${Math.min(0.95, f.opacity * (1 + emberBlend * 0.16))})`;
          ctx.fill();
        }
      }

      // Rising warm golden embers around the glowing tree during the finale
      if (emberBlend > 0.04) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        for (const e of embers) {
          if (!prefersReducedMotion) {
            e.y += e.vy;
            e.x += Math.sin(time * 0.02 + e.phase) * 0.35 + e.vx;
            if (e.y < height * 0.08) {
              e.y = height * (0.72 + Math.random() * 0.2);
              e.x = width * (0.3 + Math.random() * 0.4);
            }
          }
          const pulse = 0.65 + 0.35 * Math.sin(time * 0.045 + e.phase);
          const a = e.alpha * pulse * emberBlend;
          const eg = ctx.createRadialGradient(e.x, e.y, 0, e.x, e.y, e.radius * 3.4);
          eg.addColorStop(0, `rgba(255, 232, 168, ${a})`);
          eg.addColorStop(0.5, `rgba(240, 194, 102, ${a * 0.4})`);
          eg.addColorStop(1, 'rgba(240, 194, 102, 0)');
          ctx.beginPath();
          ctx.arc(e.x, e.y, e.radius * 3.4, 0, Math.PI * 2);
          ctx.fillStyle = eg;
          ctx.fill();
        }
        ctx.restore();
      }

      // Click sparkle burst particles
      const alive: Particle[] = [];
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (const p of particlesRef.current) {
        p.life += 1;
        if (p.life >= p.maxLife) continue;
        p.vy += p.gravity;
        p.vx *= 0.985;
        p.x += p.vx;
        p.y += p.vy;

        const progress = p.life / p.maxLife;
        const alpha = Math.pow(1 - progress, 1.6);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.color;

        // Soft glowing core
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius * (1 - progress * 0.45), 0, Math.PI * 2);
        ctx.fill();

        // Crisp 4-point glint on larger sparkles
        if (p.radius > 2.2) {
          const arm = p.radius * 2.5 * (1 - progress * 0.4);
          ctx.beginPath();
          ctx.moveTo(p.x - arm, p.y);
          ctx.lineTo(p.x + arm, p.y);
          ctx.moveTo(p.x, p.y - arm);
          ctx.lineTo(p.x, p.y + arm);
          ctx.strokeStyle = p.color;
          ctx.lineWidth = 0.8;
          ctx.stroke();
        }
        alive.push(p);
      }
      ctx.restore();
      particlesRef.current = alive;

      if (!prefersReducedMotion) {
        rafId = window.requestAnimationFrame(render);
      }
    };

    render();

    return () => {
      window.removeEventListener('resize', resize);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-10 h-full w-full"
    />
  );
}
