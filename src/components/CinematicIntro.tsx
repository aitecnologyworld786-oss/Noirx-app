import React, { useEffect, useState } from 'react';
import { NOIRX_ASSETS } from '../data/sampleMedia';

interface CinematicIntroProps {
  onFinish: (rememberSkip: boolean) => void;
}

const PARTICLES = Array.from({ length: 24 }, (_, i) => ({
  id: i,
  left: `${(i * 4.3 + 5) % 94}%`,
  top: `${62 + (i % 5) * 8}%`,
  size: i % 3 === 0 ? 3 : 2,
  delay: `${(i * 0.16) % 2.4}s`,
  duration: `${3 + (i % 4) * 0.7}s`,
  dx: `${((i % 2 === 0 ? 1 : -1) * (10 + (i % 4) * 8))}px`,
  gold: i % 2 === 0,
}));

export const CinematicIntro: React.FC<CinematicIntroProps> = ({ onFinish }) => {
  const [remember, setRemember] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      onFinish(remember);
    }, 3600);
    return () => window.clearTimeout(timer);
  }, [onFinish, remember]);

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden bg-[#070709] text-[#F4F3EF]">
      {/* Drifting atmospheric smoke layers */}
      <div
        className="pointer-events-none absolute inset-0 animate-noirx-smoke opacity-40"
        style={{
          background:
            'radial-gradient(ellipse 65% 48% at 32% 68%, rgba(212,175,55,0.16), transparent 70%), radial-gradient(ellipse 58% 42% at 74% 38%, rgba(200,206,214,0.14), transparent 72%)',
        }}
      />
      <div
        className="pointer-events-none absolute inset-0 opacity-30"
        style={{
          background: 'radial-gradient(circle at 50% 48%, rgba(212,175,55,0.12), transparent 56%)',
        }}
      />

      {/* Diagonal cinematic light sweep */}
      <div
        className="pointer-events-none absolute inset-y-0 w-1/2 animate-noirx-sweep"
        style={{
          background: 'linear-gradient(90deg, transparent, rgba(246,223,150,0.16), rgba(255,255,255,0.12), transparent)',
        }}
      />

      {/* Floating gold and silver particles */}
      <div className="pointer-events-none absolute inset-0">
        {PARTICLES.map((p) => (
          <span
            key={p.id}
            style={{
              left: p.left,
              top: p.top,
              width: p.size,
              height: p.size,
              backgroundColor: p.gold ? '#F0D278' : '#E5E9EF',
              animation: `noirx-particle-float ${p.duration} ease-out ${p.delay} infinite`,
              ['--dx' as string]: p.dx,
            }}
            className="absolute rounded-full opacity-0"
          />
        ))}
      </div>

      {/* Center Emblem */}
      <div className="relative z-10 flex flex-col items-center px-6 text-center">
        <div className="animate-noirx-emblem relative h-32 w-32 overflow-hidden rounded-2xl border border-[#D4AF37]/30 bg-[#070709] shadow-2xl shadow-[#D4AF37]/15 sm:h-40 sm:w-40">
          <img
            src={NOIRX_ASSETS.emblem}
            alt="NOIRX Crown Emblem"
            className="h-full w-full object-cover"
            referrerPolicy="no-referrer"
          />
        </div>

        <h1
          className="animate-noirx-fade-up noirx-gold-text mt-8 font-display text-4xl font-semibold tracking-[0.28em] sm:text-6xl"
          style={{ fontFamily: 'var(--font-display)', animationDelay: '0.35s', opacity: 0 }}
        >
          NOIRX
        </h1>
        <p
          className="animate-noirx-fade-up mt-3 text-sm tracking-[0.22em] text-[#C8CED6]/80"
          style={{ animationDelay: '0.6s', opacity: 0 }}
        >
          All-in-one creative studio
        </p>
      </div>

      {/* Skip & Remember Controls */}
      <div className="absolute bottom-8 inset-x-0 z-20 flex flex-col items-center justify-center gap-3 px-6 sm:flex-row sm:gap-6">
        <label className="flex cursor-pointer items-center gap-2 text-xs text-[#A4A8B2] select-none">
          <input
            type="checkbox"
            checked={remember}
            onChange={(e) => setRemember(e.target.checked)}
            className="h-4 w-4 accent-[#D4AF37]"
          />
          Skip intro on future launches
        </label>
        <button
          type="button"
          onClick={() => onFinish(remember)}
          className="min-h-[40px] rounded-lg border border-[#D4AF37]/40 bg-[#0F0F13]/90 px-5 py-2 text-xs font-medium text-[#F0D278] transition-colors hover:bg-[#D4AF37]/15 whitespace-nowrap shrink-0"
        >
          Skip Intro
        </button>
      </div>
    </div>
  );
};
