import { useEffect, useRef } from 'react';

interface FireworksCanvasProps {
  active: boolean;
  intensity?: 'ambient' | 'celebration';
  burstKey?: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
}

const COLORS = ['#38BDF8', '#7DD3FC', '#BAE6FD', '#E0F2FE', '#FFFFFF', '#0EA5E9'];

export default function FireworksCanvas({
  active,
  intensity = 'celebration',
  burstKey = 0,
}: FireworksCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<Particle[]>([]);
  const volleyRef = useRef<((count: number) => void) | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    let width = window.innerWidth;
    let height = window.innerHeight;

    const resize = () => {
      const rect = canvas.parentElement?.getBoundingClientRect();
      width = rect ? rect.width : window.innerWidth;
      height = rect ? rect.height : window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const spawnBurst = (cx: number, cy: number, count = 56) => {
      const primary = COLORS[Math.floor(Math.random() * COLORS.length)];
      for (let i = 0; i < count; i += 1) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.22;
        const speed = 1.4 + Math.random() * 4.4;
        particlesRef.current.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 0,
          maxLife: 46 + Math.random() * 46,
          color: Math.random() > 0.3 ? primary : '#E0F2FE',
          size: 1.4 + Math.random() * 2.4,
        });
      }
    };

    volleyRef.current = (count: number) => {
      for (let i = 0; i < count; i += 1) {
        window.setTimeout(() => {
          spawnBurst(
            width * (0.14 + Math.random() * 0.72),
            height * (0.14 + Math.random() * 0.44),
            58
          );
        }, i * 240);
      }
    };

    if (active) {
      volleyRef.current(intensity === 'celebration' ? 5 : 2);
    }

    let rafId = 0;
    let lastSpawn = performance.now();
    const interval = intensity === 'celebration' ? 1200 : 2800;

    const tick = (now: number) => {
      ctx.clearRect(0, 0, width, height);

      if (active && now - lastSpawn > interval) {
        lastSpawn = now;
        spawnBurst(
          width * (0.14 + Math.random() * 0.72),
          height * (0.14 + Math.random() * 0.48),
          intensity === 'celebration' ? 56 : 36
        );
      }

      const list = particlesRef.current;
      for (let i = list.length - 1; i >= 0; i -= 1) {
        const p = list[i];
        p.life += 1;
        if (p.life >= p.maxLife) {
          list.splice(i, 1);
          continue;
        }
        p.vx *= 0.975;
        p.vy = p.vy * 0.975 + 0.048;
        p.x += p.vx;
        p.y += p.vy;
        const alpha = 1 - p.life / p.maxLife;
        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.color;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * (0.4 + alpha * 0.6), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.shadowBlur = 0;
      ctx.globalAlpha = 1;
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('resize', resize);
      window.cancelAnimationFrame(rafId);
    };
  }, [active, intensity]);

  useEffect(() => {
    if (burstKey > 0 && volleyRef.current) {
      volleyRef.current(6);
    }
  }, [burstKey]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 h-full w-full"
    />
  );
}
