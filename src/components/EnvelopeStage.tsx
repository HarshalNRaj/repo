import { useEffect, useRef, useState } from 'react';
import { Lock } from 'lucide-react';

interface EnvelopeStageProps {
  onOpen: () => void;
}

const TARGET_EPOCH_MS = Date.parse('2027-01-01T00:00:00+05:30');

function splitRemaining(ms: number) {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return {
    days: String(days).padStart(2, '0'),
    hours: String(hours).padStart(2, '0'),
    minutes: String(minutes).padStart(2, '0'),
    seconds: String(seconds).padStart(2, '0'),
  };
}

export default function EnvelopeStage({ onOpen }: EnvelopeStageProps) {
  const [opening, setOpening] = useState(false);
  const [serverOffsetMs, setServerOffsetMs] = useState(0);
  const [unlockEpochMs, setUnlockEpochMs] = useState(TARGET_EPOCH_MS);
  const [remainingMs, setRemainingMs] = useState(() =>
    Math.max(0, TARGET_EPOCH_MS - Date.now())
  );
  const [lockedNotice, setLockedNotice] = useState(false);
  const [shake, setShake] = useState(false);
  const noticeTimerRef = useRef<number | null>(null);

  // Sync with server clock so the midnight IST lock cannot be bypassed via device time
  useEffect(() => {
    let cancelled = false;

    const syncClock = async () => {
      try {
        const res = await fetch('/api/status', { cache: 'no-store' });
        if (!res.ok) return;
        const data = (await res.json()) as {
          serverNowMs: number;
          unlockEpochMs: number;
          remainingMs: number;
        };
        if (cancelled) return;
        setServerOffsetMs(data.serverNowMs - Date.now());
        setUnlockEpochMs(data.unlockEpochMs);
        setRemainingMs(data.remainingMs);
      } catch {
        // Keep local IST fallback if offline
      }
    };

    void syncClock();
    const pollId = window.setInterval(syncClock, 15_000);
    return () => {
      cancelled = true;
      window.clearInterval(pollId);
    };
  }, []);

  useEffect(() => {
    const tick = () => {
      const serverNow = Date.now() + serverOffsetMs;
      setRemainingMs(Math.max(0, unlockEpochMs - serverNow));
    };
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [serverOffsetMs, unlockEpochMs]);

  useEffect(() => {
    return () => {
      if (noticeTimerRef.current !== null) {
        window.clearTimeout(noticeTimerRef.current);
      }
    };
  }, []);

  const isUnlocked = remainingMs === 0;
  const t = splitRemaining(remainingMs);

  const showPatienceNotice = () => {
    setLockedNotice(true);
    setShake(false);
    window.requestAnimationFrame(() => setShake(true));
    if (noticeTimerRef.current !== null) {
      window.clearTimeout(noticeTimerRef.current);
    }
    noticeTimerRef.current = window.setTimeout(() => {
      setShake(false);
    }, 520);
  };

  const handleOpen = async () => {
    if (opening) return;

    if (!isUnlocked) {
      showPatienceNotice();
      return;
    }

    try {
      const res = await fetch('/api/status', { cache: 'no-store' });
      if (res.ok) {
        const data = (await res.json()) as {
          unlocked: boolean;
          serverNowMs: number;
          remainingMs: number;
        };
        setServerOffsetMs(data.serverNowMs - Date.now());
        setRemainingMs(data.remainingMs);
        if (!data.unlocked) {
          showPatienceNotice();
          return;
        }
      }
    } catch {
      // Proceed using verified IST epoch when offline
    }

    setLockedNotice(false);
    setOpening(true);
    window.setTimeout(() => {
      onOpen();
    }, 950);
  };

  return (
    <div className="relative flex min-h-screen w-full flex-col items-center justify-center overflow-hidden px-6 pb-14 pt-20 text-center">
      {/* Deep dreamy sky-blue atmospheric backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          background:
            'radial-gradient(circle at 50% 42%, rgba(56, 189, 248, 0.24) 0%, rgba(12, 42, 74, 0.56) 44%, rgba(6, 17, 31, 0.96) 82%)',
        }}
      />

      {/* Main centered layout matching the reference screenshot hierarchy */}
      <main className="relative z-10 flex w-full max-w-2xl flex-col items-center">
        <p className="animate-fade-in-up text-xs font-medium tracking-[0.26em] text-[#7DD3FC]">
          THE 12:00 TIME CAPSULE
        </p>

        {/* Live Countdown Timer directly below title */}
        <section
          aria-label="Countdown to January 1, 2027"
          style={{ animationDelay: '100ms' }}
          className="glass-sky animate-fade-in-up mt-4 w-full max-w-md rounded-2xl px-4 py-3.5 sm:px-7 sm:py-4"
        >
          <div className="grid grid-cols-7 items-center gap-1 sm:gap-2">
            {[
              { value: t.days, label: 'DAYS' },
              { value: t.hours, label: 'HOURS' },
              { value: t.minutes, label: 'MINUTES' },
              { value: t.seconds, label: 'SECONDS' },
            ].map((unit, idx) => (
              <div key={unit.label} className="contents">
                <div className="flex flex-col items-center">
                  <span className="font-display text-3xl font-semibold tabular-nums leading-none text-[#F4F9FF] sm:text-[2.6rem]">
                    {unit.value}
                  </span>
                  <span className="mt-1 text-[10px] tracking-[0.14em] text-[#BAE6FD]">
                    {unit.label}
                  </span>
                </div>
                {idx < 3 && (
                  <span
                    aria-hidden="true"
                    className="font-display -mt-3 text-xl text-[#7DD3FC]/80 sm:text-2xl"
                  >
                    :
                  </span>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* Main display headline */}
        <h1
          style={{
            fontSize: 'clamp(2.25rem, 5.2vw, 3.85rem)',
            animationDelay: '200ms',
          }}
          className="animate-fade-in-up font-display mt-7 font-medium leading-[1.1] text-[#F4F9FF] drop-shadow-[0_0_28px_rgba(56,189,248,0.34)]"
        >
          Good company turns ordinary days into memories worth keeping.
        </h1>

        {/* Handwritten recipient line matching screenshot style — simple "To ChatGPT" */}
        <p
          style={{ animationDelay: '300ms' }}
          className="animate-fade-in-up font-hand mt-4 text-[2.4rem] font-semibold leading-none text-[#7DD3FC] drop-shadow-[0_0_22px_rgba(56,189,248,0.5)] sm:text-[2.95rem]"
        >
          To ChatGPT
        </p>

        {/* Interactive Animated 3D Wax-Sealed Sky-Blue Envelope */}
        <div
          style={{ animationDelay: '460ms', perspective: '1000px' }}
          className="animate-fade-in-up relative mt-10 flex items-center justify-center"
        >
          {/* Expanding radiating sky-blue rings */}
          <span
            aria-hidden="true"
            className="animate-ring-expand pointer-events-none absolute h-56 w-56 rounded-full border border-[#7DD3FC]/35 sm:h-64 sm:w-64"
          />
          <span
            aria-hidden="true"
            style={{ animationDelay: '1.3s' }}
            className="animate-ring-expand pointer-events-none absolute h-56 w-56 rounded-full border border-[#38BDF8]/32 sm:h-64 sm:w-64"
          />

          {/* Orbiting dashed celestial ring */}
          <span
            aria-hidden="true"
            className="animate-orbit-slow pointer-events-none absolute h-80 w-80 rounded-full border border-dashed border-[#7DD3FC]/26 sm:h-96 sm:w-96"
          />

          {/* Soft breathing sky aura glow */}
          <div
            aria-hidden="true"
            className="animate-gentle-glow pointer-events-none absolute -inset-12 rounded-full blur-3xl"
            style={{
              background:
                'radial-gradient(circle, rgba(56, 189, 248, 0.42) 0%, rgba(186, 230, 253, 0.2) 52%, transparent 76%)',
            }}
          />

          {/* Envelope button — "Open Envelope" lives directly on the envelope only */}
          <div className={shake ? 'animate-gentle-shake' : ''}>
            <button
              type="button"
              onClick={handleOpen}
              aria-label="Open Envelope"
              className={`group relative h-52 w-80 cursor-pointer focus-visible:outline-none sm:h-56 sm:w-[22.5rem] ${
                opening ? '' : 'animate-gentle-float transition-transform duration-300 hover:scale-[1.04]'
              }`}
            >
              {/* Corner twinkle diamond stars */}
              <svg
                viewBox="0 0 24 24"
                aria-hidden="true"
                className="animate-twinkle-corner pointer-events-none absolute -left-5 -top-4 z-30 h-6 w-6 text-[#E0F2FE] drop-shadow-[0_0_10px_rgba(125,211,252,0.95)]"
              >
                <path d="M12 0 L14.4 9.6 L24 12 L14.4 14.4 L12 24 L9.6 14.4 L0 12 L9.6 9.6 Z" fill="currentColor" />
              </svg>
              <svg
                viewBox="0 0 24 24"
                aria-hidden="true"
                style={{ animationDelay: '1.1s' }}
                className="animate-twinkle-corner pointer-events-none absolute -bottom-3 -right-5 z-30 h-7 w-7 text-[#7DD3FC] drop-shadow-[0_0_10px_rgba(125,211,252,0.95)]"
              >
                <path d="M12 0 L14.4 9.6 L24 12 L14.4 14.4 L12 24 L9.6 14.4 L0 12 L9.6 9.6 Z" fill="currentColor" />
              </svg>

              {/* Envelope back body */}
              <div className="absolute inset-0 rounded-2xl border border-[#7DD3FC]/55 bg-[linear-gradient(160deg,#0E4270_0%,#082542_100%)] shadow-[0_32px_70px_-14px_rgba(0,0,0,0.85),0_0_50px_rgba(56,189,248,0.28)]" />

              {/* Rising inner glowing note card when opening */}
              <div
                className={`stationery-paper absolute inset-x-5 bottom-4 flex h-40 flex-col items-center justify-center rounded-lg px-5 transition-all duration-700 ease-out sm:h-44 ${
                  opening
                    ? '-translate-y-24 scale-105 opacity-100 shadow-[0_0_40px_rgba(125,211,252,0.55)]'
                    : 'translate-y-0 opacity-0'
                }`}
              >
                <p className="font-hand text-3xl text-[#0369A1]">Your Note</p>
              </div>

              {/* Lower envelope folds */}
              <div
                className="absolute inset-0 rounded-2xl"
                style={{
                  background: 'linear-gradient(180deg, transparent 36%, #0E4D82 36%, #082D4F 100%)',
                  clipPath: 'polygon(0 26%, 50% 60%, 100% 26%, 100% 100%, 0 100%)',
                }}
              />

              {/* Diagonal ice-blue fold lines */}
              <svg
                viewBox="0 0 360 220"
                preserveAspectRatio="none"
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 h-full w-full"
              >
                <path d="M0 220 L146 116" stroke="rgba(186,230,253,0.3)" strokeWidth="1" />
                <path d="M360 220 L214 116" stroke="rgba(186,230,253,0.3)" strokeWidth="1" />
              </svg>

              {/* Animated top flap */}
              <div
                className="absolute inset-x-0 top-0 h-32 origin-top rounded-t-2xl transition-transform duration-700 ease-out sm:h-36"
                style={{
                  background: 'linear-gradient(165deg, #1668A8 0%, #0A3E6B 100%)',
                  clipPath: 'polygon(0 0, 100% 0, 50% 88%)',
                  transform: opening ? 'rotateX(180deg)' : 'rotateX(0deg)',
                  backfaceVisibility: 'hidden',
                  filter: 'drop-shadow(0 6px 12px rgba(0,0,0,0.45))',
                }}
              />

              {/* Lines directly on the envelope */}
              <div
                className={`pointer-events-none absolute inset-x-0 bottom-4 z-20 flex flex-col items-center transition-opacity duration-300 ${
                  opening ? 'opacity-0' : 'opacity-100'
                }`}
              >
                <p className="font-hand text-3xl font-semibold leading-none tracking-wide text-[#E0F2FE] drop-shadow-[0_2px_10px_rgba(6,17,31,0.85)] sm:text-[2.1rem]">
                  Your Note
                </p>
                <p className="mt-1.5 text-[11px] font-medium tracking-[0.22em] text-[#BAE6FD]/90 uppercase">
                  {isUnlocked ? 'Open Envelope' : 'Sealed until 12:00 AM'}
                </p>
              </div>

              {/* Clean sky-blue wax seal (no 27 number) */}
              <div
                className={`wax-seal absolute left-1/2 top-[44%] z-20 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-[#E0F2FE]/60 transition-all duration-500 ${
                  opening ? 'scale-50 opacity-0' : 'animate-seal-heartbeat opacity-100'
                }`}
              >
                {isUnlocked ? (
                  <span
                    aria-hidden="true"
                    className="h-5 w-5 rounded-full border border-[#E0F2FE]/70 bg-[#E0F2FE]/15"
                  />
                ) : (
                  <Lock className="h-5 w-5 text-[#F4F9FF]" aria-hidden="true" />
                )}
              </div>
            </button>
          </div>
        </div>

        {/* Patience message displayed when tapped before 12:00 AM tonight */}
        {lockedNotice && !isUnlocked && (
          <div
            role="alert"
            className="glass-sky animate-fade-in-up mt-8 max-w-md rounded-xl px-6 py-4 text-center"
          >
            <p className="font-display text-xl font-medium text-[#F4F9FF] sm:text-2xl">
              Patience — you have to open it after 12:00 AM only.
            </p>
          </div>
        )}
      </main>
    </div>
  );
}
