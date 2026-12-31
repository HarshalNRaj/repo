import { useCallback, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import AmbientMagic from './components/AmbientMagic';
import AmbientMusic from './components/AmbientMusic';
import CountdownRevealStage from './components/CountdownRevealStage';
import EnvelopeStage from './components/EnvelopeStage';
import NoteRevealStage from './components/NoteRevealStage';
import StarfieldCanvas from './components/StarfieldCanvas';
import TapSparkles from './components/TapSparkles';

type ViewStage = 'envelope' | 'countdown' | 'note';

export default function App() {
  const [stage, setStage] = useState<ViewStage>('envelope');

  const handleOpenEnvelope = useCallback(() => {
    setStage('countdown');
  }, []);

  const handleCountdownComplete = useCallback(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    setStage('note');
  }, []);

  const handleBack = useCallback(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    if (stage === 'envelope') {
      if (window.history.length > 1) {
        window.history.back();
      }
      return;
    }
    setStage('envelope');
  }, [stage]);

  return (
    <div className="relative min-h-screen bg-[#06111F] text-[#F4F9FF]">
      {/* Persistent rich sky-blue ambient animations across every stage */}
      <StarfieldCanvas intensity="vivid" />
      <AmbientMagic />
      <TapSparkles />

      {/* Persistent Back arrow (top-left) */}
      <button
        type="button"
        onClick={handleBack}
        aria-label="Go back"
        title="Back"
        className="fixed left-5 top-5 z-[60] inline-flex h-11 cursor-pointer items-center gap-2 rounded-full border border-[#7DD3FC]/45 bg-[#0A223D]/75 px-4 text-xs font-medium text-[#BAE6FD] backdrop-blur-md transition-all duration-300 hover:scale-105 hover:border-[#7DD3FC] hover:bg-[#7DD3FC] hover:text-[#062038] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7DD3FC] sm:left-8 sm:top-8"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        <span className="hidden sm:inline">Back</span>
      </button>

      {/* Persistent Music toggle (top-right) */}
      <AmbientMusic />

      {stage === 'envelope' && <EnvelopeStage onOpen={handleOpenEnvelope} />}

      {stage === 'countdown' && (
        <CountdownRevealStage onComplete={handleCountdownComplete} />
      )}

      {stage === 'note' && <NoteRevealStage />}
    </div>
  );
}
