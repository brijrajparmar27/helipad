import React, { useState, useEffect, useMemo } from 'react';
import { normalizeUrl } from '../lib/url';
import { getAvatarGradient, getAvatarLetter } from '../lib/avatar';

interface FaviconImageProps {
  url: string;
  name?: string;
  size?: number;
  className?: string;
}

// In-memory cache of resolved fallback step per origin to avoid repeated failed requests
const resolvedStepCache = new Map<string, number>();

export const FaviconImage: React.FC<FaviconImageProps> = ({
  url,
  name,
  size = 36,
  className = '',
}) => {
  const parsed = useMemo(() => normalizeUrl(url), [url]);
  const cacheKey = parsed?.origin ?? '';

  // fallbackStep: 0 = Google S2, 1 = origin/favicon.ico, 2 = Letter avatar
  const [fallbackStep, setFallbackStep] = useState<number>(
    () => resolvedStepCache.get(cacheKey) ?? 0
  );

  useEffect(() => {
    setFallbackStep(resolvedStepCache.get(cacheKey) ?? 0);
  }, [cacheKey]);

  if (!parsed) {
    return (
      <div
        className={`flex items-center justify-center rounded-xl font-semibold text-white shadow-inner select-none pointer-events-none ${className}`}
        style={{
          width: `${size}px`,
          height: `${size}px`,
          fontSize: `${Math.round(size * 0.45)}px`,
          background: getAvatarGradient(name || 'default'),
          userSelect: 'none',
        }}
        aria-hidden="true"
      >
        {getAvatarLetter(name, '')}
      </div>
    );
  }

  const { hostname, origin } = parsed;

  const advanceFallback = (nextStep: number) => {
    resolvedStepCache.set(cacheKey, nextStep);
    setFallbackStep(nextStep);
  };

  const handleImageLoad = (e: React.SyntheticEvent<HTMLImageElement>) => {
    const img = e.currentTarget;
    // Google s2 returns a generic 16px globe on HTTP 200 when favicon is missing
    if (fallbackStep === 0 && img.naturalWidth <= 16) {
      advanceFallback(1);
      return;
    }
    resolvedStepCache.set(cacheKey, fallbackStep);
  };

  const handleImageError = () => {
    advanceFallback(fallbackStep + 1);
  };

  if (fallbackStep === 0) {
    return (
      <img
        src={`https://www.google.com/s2/favicons?domain=${encodeURIComponent(hostname)}&sz=128`}
        alt=""
        role="presentation"
        loading="lazy"
        decoding="async"
        draggable={false}
        onDragStart={(e) => e.preventDefault()}
        onLoad={handleImageLoad}
        onError={handleImageError}
        className={`rounded-lg object-contain select-none pointer-events-none ${className}`}
        style={{ width: `${size}px`, height: `${size}px` }}
      />
    );
  }

  if (fallbackStep === 1) {
    return (
      <img
        src={`${origin}/favicon.ico`}
        alt=""
        role="presentation"
        loading="lazy"
        decoding="async"
        draggable={false}
        onDragStart={(e) => e.preventDefault()}
        onLoad={handleImageLoad}
        onError={handleImageError}
        className={`rounded-lg object-contain select-none pointer-events-none ${className}`}
        style={{ width: `${size}px`, height: `${size}px` }}
      />
    );
  }

  // Step 2+: Deterministic Letter avatar
  const bgGradient = getAvatarGradient(hostname);
  const letter = getAvatarLetter(name, hostname);

  return (
    <div
      className={`flex items-center justify-center rounded-xl font-semibold text-white shadow-inner select-none pointer-events-none ${className}`}
      style={{
        width: `${size}px`,
        height: `${size}px`,
        fontSize: `${Math.round(size * 0.45)}px`,
        background: bgGradient,
        userSelect: 'none',
      }}
      aria-hidden="true"
    >
      {letter}
    </div>
  );
};
