import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  OFFLINE_WALLPAPER_URL,
  getNewTabWallpaper,
  getRandomWallpaper,
  getNextWallpaper,
  persistLoadedWallpaper,
} from '../lib/wallpapers';

interface WallpaperProps {
  onOfflineNotice?: (message: string) => void;
}

export const Wallpaper: React.FC<WallpaperProps> = ({ onOfflineNotice }) => {
  const [initSession] = useState(() => getNewTabWallpaper());
  const [currentUrl, setCurrentUrl] = useState<string>(initSession.initialUrl);
  const [incomingUrl, setIncomingUrl] = useState<string | null>(null);
  const [isCrossFading, setIsCrossFading] = useState<boolean>(false);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);

  const isMountedRef = useRef(true);
  const loadTokenRef = useRef(0);
  const currentUrlRef = useRef(currentUrl);
  currentUrlRef.current = currentUrl;
  const incomingIndexRef = useRef<number>(initSession.targetIndex);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      loadTokenRef.current += 1;
    };
  }, []);

  const loadWallpaper = useCallback(
    (targetUrl: string, targetIndex: number, retryCount = 0) => {
      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        setIsRefreshing(false);
        return;
      }

      const token = ++loadTokenRef.current;
      setIsRefreshing(true);

      const img = new Image();
      img.decoding = 'async';

      img.onload = async () => {
        // Pre-decode bitmap off the main thread before triggering the opacity transition
        if (typeof img.decode === 'function') {
          try {
            await img.decode();
          } catch {
            // Proceed even if decode throws for already-loaded data
          }
        }
        if (!isMountedRef.current || loadTokenRef.current !== token) return;

        incomingIndexRef.current = targetIndex;
        setIncomingUrl(targetUrl);
        requestAnimationFrame(() => {
          if (!isMountedRef.current || loadTokenRef.current !== token) return;
          setIsCrossFading(true);
        });
      };

      img.onerror = () => {
        if (!isMountedRef.current || loadTokenRef.current !== token) return;
        const isOnline = typeof navigator === 'undefined' ? true : navigator.onLine;

        // Try at most one alternate online photo before falling back to local offline wallpaper
        if (isOnline && retryCount < 1) {
          const fallback = getNextWallpaper(targetUrl);
          loadWallpaper(fallback.url, fallback.index, retryCount + 1);
          return;
        }

        setIsRefreshing(false);
        if (currentUrlRef.current !== OFFLINE_WALLPAPER_URL) {
          // Keep an already-loaded remote wallpaper if valid; otherwise switch to local asset
          const probe = new Image();
          probe.onerror = () => {
            if (isMountedRef.current) {
              setCurrentUrl(OFFLINE_WALLPAPER_URL);
            }
          };
          probe.src = currentUrlRef.current;
        }
      };

      img.src = targetUrl;
    },
    []
  );

  // On startup: if online and we have a fresh target wallpaper, preload & cross-fade smoothly
  useEffect(() => {
    if (initSession.targetUrl && initSession.targetUrl !== initSession.initialUrl) {
      loadWallpaper(initSession.targetUrl, initSession.targetIndex);
    }
  }, [initSession, loadWallpaper]);

  // If opened offline and connectivity later returns, upgrade from offline fallback to online wallpaper
  useEffect(() => {
    const handleOnline = () => {
      if (currentUrlRef.current === OFFLINE_WALLPAPER_URL) {
        const next = getNextWallpaper(null);
        loadWallpaper(next.url, next.index);
      }
    };

    window.addEventListener('online', handleOnline);
    return () => {
      window.removeEventListener('online', handleOnline);
    };
  }, [loadWallpaper]);

  const handleRefreshClick = useCallback(() => {
    if (isRefreshing) return;

    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      if (currentUrlRef.current !== OFFLINE_WALLPAPER_URL) {
        setCurrentUrl(OFFLINE_WALLPAPER_URL);
      }
      onOfflineNotice?.('Offline — using local wallpaper');
      return;
    }

    const next = getRandomWallpaper(incomingUrl || currentUrl);
    loadWallpaper(next.url, next.index);
  }, [isRefreshing, incomingUrl, currentUrl, loadWallpaper, onOfflineNotice]);

  const handleTransitionEnd = useCallback(
    (e: React.TransitionEvent<HTMLImageElement>) => {
      if (e.propertyName !== 'opacity') return;
      if (incomingUrl && isCrossFading) {
        setCurrentUrl(incomingUrl);
        persistLoadedWallpaper(incomingUrl, incomingIndexRef.current);
        setIncomingUrl(null);
        setIsCrossFading(false);
        setIsRefreshing(false);
      }
    },
    [incomingUrl, isCrossFading]
  );

  const handlePrimaryError = useCallback(() => {
    // Instantly fall back to the bundled local wallpaper so the background never breaks
    if (currentUrlRef.current !== OFFLINE_WALLPAPER_URL) {
      setCurrentUrl(OFFLINE_WALLPAPER_URL);
    }
  }, []);

  return (
    <>
      {/* Background Wallpaper Container */}
      <div className="fixed inset-0 w-screen h-screen overflow-hidden -z-10 pointer-events-none select-none bg-[#0b0f17]">
        {/* Base / Current Wallpaper */}
        <img
          src={currentUrl}
          alt=""
          role="presentation"
          decoding="async"
          onError={handlePrimaryError}
          className="absolute inset-0 w-full h-full object-cover"
        />

        {/* Incoming Wallpaper for smooth 600ms cross-fade */}
        {incomingUrl && (
          <img
            src={incomingUrl}
            alt=""
            role="presentation"
            decoding="async"
            onTransitionEnd={handleTransitionEnd}
            className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-600 ease-in-out ${
              isCrossFading ? 'opacity-100' : 'opacity-0'
            }`}
          />
        )}

        {/* Darkening Gradient Overlay for Contrast & Readability */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'linear-gradient(to bottom, rgba(0,0,0,0.35), rgba(0,0,0,0.1) 40%, rgba(0,0,0,0.35))',
          }}
        />
      </div>

      {/* Subtle glass refresh button at bottom-right */}
      <button
        type="button"
        onClick={handleRefreshClick}
        aria-label="Change wallpaper"
        title="Change wallpaper"
        disabled={isRefreshing}
        className="fixed bottom-6 right-6 z-20 flex items-center justify-center w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 active:scale-95 border border-white/20 shadow-lg backdrop-blur-md text-white/80 hover:text-white transition-all duration-200 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed group"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={`w-4 h-4 transition-transform duration-500 ${
            isRefreshing ? 'animate-spin' : 'group-hover:rotate-45'
          }`}
        >
          <path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
          <path d="M3 3v5h5" />
          <path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16" />
          <path d="M16 21h5v-5" />
        </svg>
      </button>
    </>
  );
};
