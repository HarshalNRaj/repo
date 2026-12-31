const PETALS = [
  { left: '4%', size: 8, delay: '0s', dur: '12.5s', color: '#7DD3FC' },
  { left: '12%', size: 7, delay: '3.2s', dur: '15.2s', color: '#BAE6FD' },
  { left: '22%', size: 9, delay: '1.4s', dur: '13.8s', color: '#38BDF8' },
  { left: '34%', size: 6, delay: '5.5s', dur: '14.4s', color: '#E0F2FE' },
  { left: '46%', size: 8, delay: '2.1s', dur: '16.1s', color: '#7DD3FC' },
  { left: '58%', size: 7, delay: '4.6s', dur: '13.2s', color: '#FFFFFF' },
  { left: '69%', size: 9, delay: '0.8s', dur: '15.6s', color: '#38BDF8' },
  { left: '80%', size: 6, delay: '6.3s', dur: '12.9s', color: '#BAE6FD' },
  { left: '91%', size: 8, delay: '2.8s', dur: '14.8s', color: '#E0F2FE' },
  { left: '96%', size: 6, delay: '7.1s', dur: '16.4s', color: '#7DD3FC' },
];

const FIREFLIES = [
  { left: '9%', top: '20%', delay: '0s', dur: '5.8s', size: 5.5, color: '#E0F2FE' },
  { left: '89%', top: '16%', delay: '1.2s', dur: '6.9s', size: 6, color: '#7DD3FC' },
  { left: '16%', top: '72%', delay: '2.4s', dur: '6.2s', size: 5, color: '#38BDF8' },
  { left: '83%', top: '76%', delay: '0.6s', dur: '7.2s', size: 5.5, color: '#E0F2FE' },
  { left: '42%', top: '12%', delay: '3.1s', dur: '7.8s', size: 4.5, color: '#BAE6FD' },
  { left: '68%', top: '38%', delay: '1.8s', dur: '6.1s', size: 5, color: '#FFFFFF' },
  { left: '25%', top: '44%', delay: '3.8s', dur: '7.4s', size: 4.5, color: '#38BDF8' },
  { left: '55%', top: '84%', delay: '2.0s', dur: '6.7s', size: 5, color: '#7DD3FC' },
];

const DIAMOND_STARS = [
  { left: '7%', top: '30%', delay: '0s', size: 18, color: '#E0F2FE' },
  { left: '92%', top: '32%', delay: '0.9s', size: 20, color: '#7DD3FC' },
  { left: '12%', top: '82%', delay: '1.8s', size: 16, color: '#BAE6FD' },
  { left: '87%', top: '84%', delay: '0.6s', size: 18, color: '#E0F2FE' },
  { left: '49%', top: '8%', delay: '1.4s', size: 15, color: '#7DD3FC' },
  { left: '30%', top: '22%', delay: '2.2s', size: 13, color: '#FFFFFF' },
  { left: '73%', top: '18%', delay: '1.1s', size: 14, color: '#38BDF8' },
];

export default function AmbientMagic() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[2] overflow-hidden">
      {PETALS.map((p, i) => (
        <span
          key={`petal-${i}`}
          style={{
            left: p.left,
            top: '-5vh',
            width: `${p.size}px`,
            height: `${p.size * 1.45}px`,
            backgroundColor: p.color,
            boxShadow: `0 0 12px ${p.color}`,
            borderRadius: '60% 10% 60% 10%',
            animationDelay: p.delay,
            animationDuration: p.dur,
          }}
          className="animate-petal-fall absolute"
        />
      ))}

      {FIREFLIES.map((f, i) => (
        <span
          key={`fly-${i}`}
          style={{
            left: f.left,
            top: f.top,
            width: `${f.size}px`,
            height: `${f.size}px`,
            backgroundColor: f.color,
            boxShadow: `0 0 ${f.size * 3.2}px ${f.color}`,
            animationDelay: f.delay,
            animationDuration: f.dur,
          }}
          className="animate-firefly-drift absolute rounded-full"
        />
      ))}

      {DIAMOND_STARS.map((s, i) => (
        <svg
          key={`star-${i}`}
          viewBox="0 0 24 24"
          style={{
            left: s.left,
            top: s.top,
            width: `${s.size}px`,
            height: `${s.size}px`,
            color: s.color,
            animationDelay: s.delay,
            filter: `drop-shadow(0 0 10px ${s.color})`,
          }}
          className="animate-twinkle-corner absolute"
        >
          <path
            d="M12 0 L14.4 9.6 L24 12 L14.4 14.4 L12 24 L9.6 14.4 L0 12 L9.6 9.6 Z"
            fill="currentColor"
          />
        </svg>
      ))}
    </div>
  );
}
