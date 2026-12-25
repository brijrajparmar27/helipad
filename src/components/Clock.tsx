import React, { useState, useEffect, useCallback, useRef } from 'react';

export interface ClockFontOption {
  id: string;
  name: string;
  family: string;
  weight: number;
  letterSpacing: string;
}

export const CLOCK_FONTS: ClockFontOption[] = [
  {
    id: 'syne',
    name: 'Syne (Avant-Garde)',
    family: "'Syne', sans-serif",
    weight: 600,
    letterSpacing: '-0.02em',
  },
  {
    id: 'space-grotesk',
    name: 'Space Grotesk (Tech Geometric)',
    family: "'Space Grotesk', sans-serif",
    weight: 500,
    letterSpacing: '-0.03em',
  },
  {
    id: 'cinzel',
    name: 'Cinzel (Neoclassical Luxury)',
    family: "'Cinzel', serif",
    weight: 600,
    letterSpacing: '0.04em',
  },
  {
    id: 'dm-serif',
    name: 'DM Serif (Modern Editorial)',
    family: "'DM Serif Display', serif",
    weight: 400,
    letterSpacing: '-0.01em',
  },
  {
    id: 'italiana',
    name: 'Italiana (Haute Couture)',
    family: "'Italiana', serif",
    weight: 400,
    letterSpacing: '0.03em',
  },
];

const CLOCK_FONT_STORAGE_KEY = 'helipad_clock_font';
const LEGACY_CLOCK_FONT_KEY = 'minimal_newtab_clock_font';

function getInitialFontIndex(): number {
  try {
    const saved =
      localStorage.getItem(CLOCK_FONT_STORAGE_KEY) ||
      localStorage.getItem(LEGACY_CLOCK_FONT_KEY);
    if (saved) {
      const idx = CLOCK_FONTS.findIndex((f) => f.id === saved);
      if (idx !== -1) return idx;
    }
  } catch {
    // Ignore localStorage errors
  }
  return 0;
}

function getFormattedTime(): string {
  const now = new Date();
  let hours = now.getHours();
  const minutes = now.getMinutes();
  const ampm = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12 || 12;
  const minutesStr = minutes < 10 ? `0${minutes}` : `${minutes}`;
  return `${hours}:${minutesStr} ${ampm}`;
}

export const Clock: React.FC = () => {
  const [time, setTime] = useState<string>(getFormattedTime);
  const [fontIndex, setFontIndex] = useState<number>(getInitialFontIndex);
  const [showIndicator, setShowIndicator] = useState<boolean>(false);
  const indicatorTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    let timeoutId: ReturnType<typeof setTimeout>;

    const scheduleNextMinute = () => {
      const now = new Date();
      const msUntilNextMinute =
        (60 - now.getSeconds()) * 1000 - now.getMilliseconds() + 50;

      timeoutId = setTimeout(() => {
        setTime(getFormattedTime());
        scheduleNextMinute();
      }, msUntilNextMinute);
    };

    scheduleNextMinute();

    return () => {
      clearTimeout(timeoutId);
      if (indicatorTimerRef.current) {
        clearTimeout(indicatorTimerRef.current);
      }
    };
  }, []);

  const handleCycleFont = useCallback(() => {
    setFontIndex((prev) => {
      const nextIndex = (prev + 1) % CLOCK_FONTS.length;
      try {
        localStorage.setItem(CLOCK_FONT_STORAGE_KEY, CLOCK_FONTS[nextIndex].id);
      } catch {
        // Ignore localStorage errors
      }
      return nextIndex;
    });

    setShowIndicator(true);
    if (indicatorTimerRef.current) {
      clearTimeout(indicatorTimerRef.current);
    }
    indicatorTimerRef.current = setTimeout(() => {
      setShowIndicator(false);
    }, 1800);
  }, []);

  const activeFont = CLOCK_FONTS[fontIndex] ?? CLOCK_FONTS[0];

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={handleCycleFont}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleCycleFont();
        }
      }}
      title={`Current font: ${activeFont.name}. Click to switch font.`}
      className="fixed top-[28px] right-[36px] text-white select-none tabular-nums cursor-pointer z-10 group focus:outline-none focus-visible:ring-2 focus-visible:ring-white/50 rounded-2xl p-1 -m-1 transition-transform duration-150 active:scale-98"
    >
      <div
        style={{
          fontFamily: activeFont.family,
          fontWeight: activeFont.weight,
          letterSpacing: activeFont.letterSpacing,
          fontSize: 'clamp(40px, 5vw, 64px)',
          textShadow:
            '0 2px 14px rgba(0,0,0,0.5), 0 1px 4px rgba(0,0,0,0.35)',
          lineHeight: 1,
        }}
        className="transition-all duration-200 group-hover:brightness-110"
      >
        {time}
      </div>

      {/* Floating font badge on hover or after click */}
      <div
        className={`absolute top-full right-1 mt-1.5 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-xl border border-white/20 text-[11px] text-white/90 shadow-xl pointer-events-none transition-all duration-200 whitespace-nowrap ${
          showIndicator
            ? 'opacity-100 translate-y-0'
            : 'opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0'
        }`}
      >
        <span className="font-medium">{activeFont.name}</span>
        <span className="text-white/40 text-[9px]">• click to cycle</span>
      </div>
    </div>
  );
};
