const PHOTO_URL = `${import.meta.env.BASE_URL}assets/aistudio/IMG_20261231_232916_c8fcf879.jpg`;

const LETTER_PARAGRAPHS = [
  'As 2026 comes to an end, I just want to wish you a wonderful year ahead filled with happiness, success, good health, peace, and countless reasons to smile.',
  "You were the first guy I ever approached, and I'm genuinely glad I did. I feel so comfortable talking to you — I can share anything from random thoughts to silly stories without hesitation.",
  "Thank you for always being so patient, kind, and understanding. It's rare to find someone you can be so effortlessly yourself around.",
  'Keep shining, keep growing, and always stay the genuine person you are. Wishing you and your family a happy, healthy, and prosperous 2027!',
  'Happy New Year 2027!',
];

export default function NoteRevealStage() {
  return (
    <div className="relative min-h-screen w-full overflow-x-hidden">
      {/* Main focal centerpiece: Photo LEFT + Shortened Handwritten Note RIGHT */}
      <main className="relative z-10 mx-auto flex min-h-screen max-w-6xl items-center px-6 pb-20 pt-24 sm:px-10 sm:py-24">
        <div className="grid w-full grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-12">
          {/* LEFT SIDE: Animated Portrait Polaroid Frame for Rohan */}
          <div className="flex justify-center lg:col-span-5">
            <div className="relative w-full max-w-[380px] animate-polaroid-develop">
              {/* Soft sky-blue radial halo behind photo */}
              <div
                aria-hidden="true"
                className="animate-gentle-glow pointer-events-none absolute -inset-6 rounded-3xl blur-3xl"
                style={{
                  background:
                    'radial-gradient(circle, rgba(56, 189, 248, 0.36) 0%, rgba(186, 230, 253, 0.2) 55%, transparent 78%)',
                }}
              />

              {/* Orbiting twinkle diamond stars around the photo */}
              <svg
                viewBox="0 0 24 24"
                aria-hidden="true"
                className="animate-twinkle-corner pointer-events-none absolute -left-4 -top-4 z-20 h-7 w-7 text-[#E0F2FE] drop-shadow-[0_0_12px_rgba(125,211,252,0.95)]"
              >
                <path d="M12 0 L14.4 9.6 L24 12 L14.4 14.4 L12 24 L9.6 14.4 L0 12 L9.6 9.6 Z" fill="currentColor" />
              </svg>
              <svg
                viewBox="0 0 24 24"
                aria-hidden="true"
                style={{ animationDelay: '0.9s' }}
                className="animate-twinkle-corner pointer-events-none absolute -right-4 top-10 z-20 h-6 w-6 text-[#7DD3FC] drop-shadow-[0_0_10px_rgba(125,211,252,0.95)]"
              >
                <path d="M12 0 L14.4 9.6 L24 12 L14.4 14.4 L12 24 L9.6 14.4 L0 12 L9.6 9.6 Z" fill="currentColor" />
              </svg>
              <svg
                viewBox="0 0 24 24"
                aria-hidden="true"
                style={{ animationDelay: '1.7s' }}
                className="animate-twinkle-corner pointer-events-none absolute -bottom-3 -right-3 z-20 h-7 w-7 text-[#38BDF8] drop-shadow-[0_0_12px_rgba(56,189,248,0.9)]"
              >
                <path d="M12 0 L14.4 9.6 L24 12 L14.4 14.4 L12 24 L9.6 14.4 L0 12 L9.6 9.6 Z" fill="currentColor" />
              </svg>

              {/* Drifting luminous dust motes rising off the frame */}
              <span
                aria-hidden="true"
                className="animate-sparkle-float-up pointer-events-none absolute left-[16%] top-[24%] z-20 h-2 w-2 rounded-full bg-[#E0F2FE] shadow-[0_0_10px_#7DD3FC]"
              />
              <span
                aria-hidden="true"
                style={{ animationDelay: '1.3s' }}
                className="animate-sparkle-float-up pointer-events-none absolute right-[18%] top-[42%] z-20 h-2 w-2 rounded-full bg-[#7DD3FC] shadow-[0_0_10px_#38BDF8]"
              />

              {/* Floating Polaroid card with shimmer light sweep */}
              <div
                style={{ '--base-rot': '-1.6deg' } as React.CSSProperties}
                className="animate-gentle-float"
              >
                <figure className="polaroid-paper relative overflow-hidden rounded-sm p-3.5 pb-7 transition-transform duration-500 hover:scale-[1.02]">
                  <div className="photo-shimmer relative aspect-[3/4] w-full overflow-hidden rounded-[2px] bg-[#081A2E]">
                    <img
                      src={PHOTO_URL}
                      alt="Rohan"
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover object-top transition-transform duration-700 hover:scale-[1.04]"
                    />
                  </div>
                  <figcaption className="mt-4 text-center">
                    <p className="font-hand text-3xl font-semibold text-[#0369A1]">Rohan</p>
                    <p className="mt-0.5 text-xs tracking-wider text-[#3B6487]">
                      Polite and gentle
                    </p>
                  </figcaption>
                </figure>
              </div>
            </div>
          </div>

          {/* RIGHT SIDE: Shortened Animated Handwritten Note */}
          <div className="lg:col-span-7">
            <article className="stationery-paper animate-letter-slide-in relative rounded-2xl px-7 py-10 sm:px-11 sm:py-12">
              {/* Clean embossed sky-blue wax seal (no 27 number) */}
              <div
                aria-hidden="true"
                className="wax-seal animate-seal-heartbeat mx-auto -mt-16 mb-7 flex h-14 w-14 items-center justify-center rounded-full border border-[#E0F2FE]/60 sm:-mt-[4.5rem]"
              >
                <span className="h-5 w-5 rounded-full border border-[#E0F2FE]/70 bg-[#E0F2FE]/15" />
              </div>

              <p
                style={{ animationDelay: '220ms' }}
                className="animate-paragraph-reveal font-hand text-[2.1rem] font-bold leading-snug text-[#0369A1] sm:text-[2.45rem]"
              >
                Heyy Rohan,
              </p>

              <div className="mt-5 space-y-4 font-hand text-[1.52rem] leading-[1.5] text-[#0E253D] sm:text-[1.7rem]">
                {LETTER_PARAGRAPHS.map((paragraph, index) => (
                  <p
                    key={index}
                    style={{ animationDelay: `${360 + index * 150}ms` }}
                    className={`animate-paragraph-reveal ${
                      paragraph === 'Happy New Year 2027!'
                        ? 'font-display pt-3 text-2xl font-semibold italic text-[#0369A1] sm:text-3xl'
                        : ''
                    }`}
                  >
                    {paragraph}
                  </p>
                ))}
              </div>

              <div
                style={{ animationDelay: `${360 + LETTER_PARAGRAPHS.length * 150}ms` }}
                className="animate-paragraph-reveal mt-8 border-t border-[#0284C7]/20 pt-5 text-right"
              >
                <p className="font-hand text-2xl text-[#2F5D82]">With warm wishes,</p>
                <p className="font-hand mt-0.5 text-4xl font-bold text-[#0369A1]">
                  Harshal N Raj
                </p>
              </div>
            </article>
          </div>
        </div>
      </main>
    </div>
  );
}
