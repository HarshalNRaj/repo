import { useEffect, useRef } from 'react';

interface StarfieldCanvasProps {
  intensity?: 'calm' | 'vivid';
}

interface StarParticle {
  x: number;
  y: number;
  radius: number;
  alpha: number;
  twinkleSpeed: number;
  twinkleOffset: number;
  tinted: boolean;
}

interface EmberParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  bright: boolean;
}

export default function StarfieldCanvas({ intensity = 'vivid' }: StarfieldCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = window.innerWidth;
    let height = window.innerHeight;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const starCount = intensity === 'vivid' ? 120 : 80;
    const stars: StarParticle[] = Array.from({ length: starCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: Math.random() * 1.45 + 0.35,
      alpha: Math.random() * 0.58 + 0.2,
      twinkleSpeed: Math.random() * 0.016 + 0.005,
      twinkleOffset: Math.random() * Math.PI * 2,
      tinted: Math.random() > 0.4,
    }));

    const embers: EmberParticle[] = Array.from({ length: 28 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.22,
      vy: -Math.random() * 0.34 - 0.08,
      size: Math.random() * 2 + 0.8,
      alpha: Math.random() * 0.4 + 0.14,
      bright: Math.random() > 0.4,
    }));

    let rafId = 0;
    let time = 0;

    const render = () => {
      time += 1;
      ctx.clearRect(0, 0, width, height);

      for (const star of stars) {
        const pulse = prefersReduced
          ? 1
          : 0.65 + 0.35 * Math.sin(time * star.twinkleSpeed + star.twinkleOffset);
        ctx.globalAlpha = star.alpha * pulse;
        ctx.fillStyle = star.tinted ? '#BAE6FD' : '#F4F9FF';
        ctx.beginPath();
        ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
        ctx.fill();
      }

      if (!prefersReduced) {
        for (const ember of embers) {
          ember.x += ember.vx;
          ember.y += ember.vy;
          if (ember.y < -12) {
            ember.y = height + 12;
            ember.x = Math.random() * width;
          }
          if (ember.x < -12) ember.x = width + 12;
          if (ember.x > width + 12) ember.x = -12;

          ctx.globalAlpha = ember.alpha;
          ctx.fillStyle = ember.bright ? '#7DD3FC' : '#38BDF8';
          ctx.beginPath();
          ctx.arc(ember.x, ember.y, ember.size, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      ctx.globalAlpha = 1;
      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);

    return () => {
      window.removeEventListener('resize', resize);
      window.cancelAnimationFrame(rafId);
    };
  }, [intensity]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-full w-full"
    />
  );
}
