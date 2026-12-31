import { useEffect, useRef, useState } from 'react';
import { Music, VolumeX } from 'lucide-react';

// Soft, dreamy ambient chord progression (warm sine + triangle music box over gentle pad)
// Progression: Fmaj7 -> Dm7 -> Bbmaj7 -> C6 (tender, nostalgic, cinematic New Year mood)
const CHORDS: number[][] = [
  [174.61, 220.0, 261.63, 329.63], // Fmaj7
  [146.83, 220.0, 261.63, 329.63], // Dm9-ish warm
  [233.08, 293.66, 349.23, 440.0], // Bbmaj7
  [196.0, 261.63, 329.63, 440.0],  // C6/G
];

const MELODY_NOTES = [
  523.25, 659.25, 587.33, 440.0,
  523.25, 698.46, 659.25, 523.25,
  466.16, 587.33, 659.25, 523.25,
  587.33, 523.25, 440.0, 392.0,
];

export default function AmbientMusic() {
  const [playing, setPlaying] = useState(false);
  const ctxRef = useRef<AudioContext | null>(null);
  const masterRef = useRef<GainNode | null>(null);
  const timerRef = useRef<number | null>(null);
  const stepRef = useRef(0);

  const stopAudio = () => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    const ctx = ctxRef.current;
    const master = masterRef.current;
    if (ctx && master) {
      try {
        const now = ctx.currentTime;
        master.gain.cancelScheduledValues(now);
        master.gain.setValueAtTime(master.gain.value, now);
        master.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);
      } catch {
        // Ignore ramp edge cases
      }
    }
    setPlaying(false);
  };

  const playNote = (
    ctx: AudioContext,
    destination: AudioNode,
    freq: number,
    duration: number,
    volume: number,
    type: OscillatorType
  ) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    osc.type = type;
    osc.frequency.value = freq;

    filter.type = 'lowpass';
    filter.frequency.value = type === 'triangle' ? 1450 : 900;

    const now = ctx.currentTime;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + (type === 'sine' ? 0.5 : 0.04));
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(destination);

    osc.start(now);
    osc.stop(now + duration + 0.08);
  };

  const startAudio = async () => {
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!ctxRef.current) {
        const ctx = new AudioCtx();
        const master = ctx.createGain();
        master.gain.value = 0.0001;
        master.connect(ctx.destination);
        ctxRef.current = ctx;
        masterRef.current = master;
      }

      const ctx = ctxRef.current;
      const master = masterRef.current!;
      if (ctx.state === 'suspended') {
        await ctx.resume();
      }

      const now = ctx.currentTime;
      master.gain.cancelScheduledValues(now);
      master.gain.setValueAtTime(0.0001, now);
      master.gain.linearRampToValueAtTime(0.28, now + 0.6);

      const triggerBeat = () => {
        const step = stepRef.current;
        stepRef.current += 1;

        // Play warm chord pad every 4 beats
        if (step % 4 === 0) {
          const chord = CHORDS[(step / 4) % CHORDS.length];
          chord.forEach((freq) => {
            playNote(ctx, master, freq, 4.4, 0.085, 'sine');
          });
        }

        // Play delicate music-box chime note
        const melodyFreq = MELODY_NOTES[step % MELODY_NOTES.length];
        playNote(ctx, master, melodyFreq, 2.3, 0.095, 'triangle');
        // Soft harmonic sparkle octave
        if (step % 2 === 0) {
          playNote(ctx, master, melodyFreq * 2, 1.5, 0.025, 'sine');
        }
      };

      triggerBeat();
      if (timerRef.current !== null) window.clearInterval(timerRef.current);
      timerRef.current = window.setInterval(triggerBeat, 920);
      setPlaying(true);
    } catch {
      setPlaying(false);
    }
  };

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearInterval(timerRef.current);
      }
      if (ctxRef.current) {
        ctxRef.current.close().catch(() => {});
      }
    };
  }, []);

  const toggle = () => {
    if (playing) {
      stopAudio();
    } else {
      void startAudio();
    }
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={playing ? 'Mute background music' : 'Play background music'}
      title={playing ? 'Mute music' : 'Play music'}
      className={`fixed right-5 top-5 z-[60] inline-flex h-11 cursor-pointer items-center gap-2 rounded-full border px-4 text-xs font-medium backdrop-blur-md transition-all duration-300 hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7DD3FC] sm:right-8 sm:top-8 ${
        playing
          ? 'border-[#7DD3FC]/85 bg-[#0369A1]/80 text-[#F4F9FF] shadow-[0_0_24px_rgba(125,211,252,0.42)]'
          : 'border-[#7DD3FC]/45 bg-[#0A223D]/75 text-[#BAE6FD] hover:border-[#7DD3FC] hover:bg-[#0C355C]/85'
      }`}
    >
      {playing ? (
        <>
          <Music className="h-4 w-4 text-[#BAE6FD]" aria-hidden="true" />
          <span className="hidden sm:inline">Music On</span>
          <span aria-hidden="true" className="flex items-end gap-[2px] h-3">
            <span className="w-[2px] h-2 rounded-full bg-[#7DD3FC] animate-pulse" />
            <span className="w-[2px] h-3 rounded-full bg-[#E0F2FE] animate-pulse [animation-delay:150ms]" />
            <span className="w-[2px] h-1.5 rounded-full bg-[#7DD3FC] animate-pulse [animation-delay:300ms]" />
          </span>
        </>
      ) : (
        <>
          <VolumeX className="h-4 w-4" aria-hidden="true" />
          <span className="hidden sm:inline">Music</span>
        </>
      )}
    </button>
  );
}
