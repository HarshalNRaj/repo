import { useEffect, useState } from 'react';

interface Spark {
  id: number;
  x: number;
  y: number;
  tx: string;
  ty: string;
  size: number;
  color: string;
  kind: 'burst' | 'trail' | 'ring';
}

const SPARK_COLORS = ['#7DD3FC', '#E0F2FE', '#38BDF8', '#BAE6FD', '#FFFFFF'];

export default function TapSparkles() {
  const [sparks, setSparks] = useState<Spark[]>([]);

  useEffect(() => {
    let counter = 0;
    let lastTrailAt = 0;

    const handlePointerDown = (e: PointerEvent) => {
      const originX = e.clientX;
      const originY = e.clientY;
      const created: Spark[] = [];

      counter += 1;
      created.push({
        id: counter,
        x: originX,
        y: originY,
        tx: '0px',
        ty: '0px',
        size: 56,
        color: '#E8C98A',
        kind: 'ring',
      });

      for (let i = 0; i < 14; i += 1) {
        const angle = (Math.PI * 2 * i) / 14 + (Math.random() - 0.5) * 0.35;
        const dist = 32 + Math.random() * 76;
        counter += 1;
        created.push({
          id: counter,
          x: originX,
          y: originY,
          tx: `${Math.cos(angle) * dist}px`,
          ty: `${Math.sin(angle) * dist}px`,
          size: 3 + Math.random() * 4.5,
          color: SPARK_COLORS[i % SPARK_COLORS.length],
          kind: 'burst',
        });
      }

      const ids = new Set(created.map((s) => s.id));
      setSparks((prev) => [...prev.slice(-80), ...created]);
      window.setTimeout(() => {
        setSparks((prev) => prev.filter((s) => !ids.has(s.id)));
      }, 800);
    };

    const handlePointerMove = (e: PointerEvent) => {
      const now = performance.now();
      if (now - lastTrailAt < 52) return;
      lastTrailAt = now;

      counter += 1;
      const id = counter;
      const trail: Spark = {
        id,
        x: e.clientX + (Math.random() - 0.5) * 8,
        y: e.clientY + (Math.random() - 0.5) * 8,
        tx: '0px',
        ty: '0px',
        size: 2.5 + Math.random() * 3.8,
        color: SPARK_COLORS[id % SPARK_COLORS.length],
        kind: 'trail',
      };

      setSparks((prev) => [...prev.slice(-80), trail]);
      window.setTimeout(() => {
        setSparks((prev) => prev.filter((s) => s.id !== id));
      }, 650);
    };

    window.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointermove', handlePointerMove);
    };
  }, []);

  if (sparks.length === 0) return null;

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-40 overflow-hidden">
      {sparks.map((s) => {
        if (s.kind === 'ring') {
          return (
            <span
              key={s.id}
              style={{
                left: s.x,
                top: s.y,
                width: s.size,
                height: s.size,
                borderColor: 'rgba(125, 211, 252, 0.85)',
              }}
              className="animate-cursor-ring absolute rounded-full border"
            />
          );
        }

        if (s.kind === 'trail') {
          return (
            <span
              key={s.id}
              style={{
                left: s.x,
                top: s.y,
                width: s.size,
                height: s.size,
                backgroundColor: s.color,
                boxShadow: `0 0 10px ${s.color}`,
                animation: 'shimmerTrailFade 0.62s ease-out forwards',
              }}
              className="absolute rounded-full"
            />
          );
        }

        return (
          <span
            key={s.id}
            style={
              {
                left: s.x,
                top: s.y,
                width: s.size,
                height: s.size,
                backgroundColor: s.color,
                boxShadow: `0 0 12px ${s.color}`,
                '--tx': s.tx,
                '--ty': s.ty,
                animation: 'sparkleBurst 0.75s cubic-bezier(0.16, 1, 0.3, 1) forwards',
              } as React.CSSProperties
            }
            className="absolute rounded-full"
          />
        );
      })}
    </div>
  );
}
