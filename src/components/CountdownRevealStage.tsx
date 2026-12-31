import { useEffect, useState } from 'react';
import FireworksCanvas from './FireworksCanvas';

interface CountdownRevealStageProps {
  onComplete: () => void;
}

type Beat = '3' | '2' | '1' | 'boom' | 'fadeout';

export default function CountdownRevealStage({
  onComplete,
}: CountdownRevealStageProps) {
  const [beat, setBeat] = useState<Beat>('3');

  useEffect(() => {
    const timers = [
      window.setTimeout(() => setBeat('2'), 920),
      window.setTimeout(() => setBeat('1'), 1840),
      window.setTimeout(() => setBeat('boom'), 2760),
      window.setTimeout(() => setBeat('fadeout'), 4600),
      window.setTimeout(() => onComplete(), 5250),
    ];
    return () => {
      for (const id of timers) window.clearTimeout(id);
    };
  }, [onComplete]);

  const isCounting = beat === '3' || beat === '2' || beat === '1';

  return (
    <div
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden bg-[#06111F] px-6 text-center transition-opacity duration-700 ${
        beat === 'fadeout' ? 'opacity-0' : 'opacity-100'
      }`}
    >
      {/* Rich sky-blue radial glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-700"
        style={{
          background: isCounting
            ? 'radial-gradient(circle at 50% 50%, rgba(56, 189, 248, 0.34) 0%, rgba(12, 46, 82, 0.58) 45%, #06111F 85%)'
            : 'radial-gradient(circle at 50% 50%, rgba(186, 230, 253, 0.34) 0%, rgba(56, 189, 248, 0.3) 36%, rgba(10, 40, 72, 0.65) 62%, #06111F 90%)',
        }}
      />

      {/* Full-screen sky-blue & ice-white fireworks bursting right after 3, 2, 1 */}
      <FireworksCanvas active={!isCounting} intensity="celebration" />

      <div className="relative z-10 flex flex-col items-center">
        {isCounting ? (
          <div className="flex flex-col items-center">
            <p className="animate-fade-in-up text-xs font-medium tracking-[0.28em] text-[#7DD3FC]">
              Your surprise begins in...
            </p>

            <div className="relative mt-8 flex h-56 w-56 items-center justify-center sm:h-64 sm:w-64">
              {/* Double expanding shockwave rings on every beat */}
              <span
                key={`ring1-${beat}`}
                aria-hidden="true"
                className="animate-ring-expand-once absolute inset-4 rounded-full border-2 border-[#7DD3FC]/85"
              />
              <span
                key={`ring2-${beat}`}
                aria-hidden="true"
                style={{ animationDelay: '0.16s' }}
                className="animate-ring-expand-once absolute inset-8 rounded-full border border-[#E0F2FE]/70"
              />

              {/* Dual counter-orbiting celestial rings */}
              <span
                aria-hidden="true"
                className="animate-orbit-slow absolute inset-0 rounded-full border border-dashed border-[#7DD3FC]/40"
              />
              <span
                aria-hidden="true"
                className="animate-orbit-reverse absolute inset-5 rounded-full border border-dotted border-[#BAE6FD]/35"
              />

              {/* Glowing core halo */}
              <span
                aria-hidden="true"
                className="animate-gentle-glow absolute inset-8 rounded-full bg-[radial-gradient(circle,rgba(125,211,252,0.36),rgba(56,189,248,0.2)_55%,transparent_76%)] blur-2xl"
              />

              {/* Animated beat number */}
              <span
                key={beat}
                className="animate-countdown-pop font-display tabular-nums text-[7.5rem] font-semibold leading-none text-[#F4F9FF] drop-shadow-[0_0_40px_rgba(125,211,252,0.88)] sm:text-[9.2rem]"
              >
                {beat}
              </span>
            </div>
          </div>
        ) : (
          <div className="animate-reveal-zoom flex flex-col items-center">
            <div className="relative mb-6 flex h-16 w-16 items-center justify-center">
              <span
                aria-hidden="true"
                className="animate-ring-expand absolute inset-0 rounded-full border border-[#7DD3FC]/75"
              />
              <svg
                viewBox="0 0 64 64"
                aria-hidden="true"
                className="h-14 w-14 drop-shadow-[0_0_26px_rgba(125,211,252,0.95)]"
              >
                <path
                  d="M32 2 L37.6 26.4 L62 32 L37.6 37.6 L32 62 L26.4 37.6 L2 32 L26.4 26.4 Z"
                  fill="#E0F2FE"
                />
              </svg>
            </div>

            <p className="text-xs font-medium tracking-[0.28em] text-[#7DD3FC]">
              January 1, 2027 · 12:00 AM
            </p>
            <h2 className="font-display mt-4 text-[clamp(2.8rem,7vw,5.4rem)] font-semibold leading-[1.04] text-[#F4F9FF] drop-shadow-[0_0_42px_rgba(125,211,252,0.45)]">
              Happy New Year, 2027
            </h2>
            <p className="font-hand mt-4 text-3xl text-[#BAE6FD] sm:text-4xl">
              Here is something made just for you
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
