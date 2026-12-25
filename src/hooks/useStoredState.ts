import { useState, useEffect, useCallback, useRef } from 'react';

/**
 * Hook to persist state in chrome.storage.local with a fallback to localStorage.
 * Supports an optional legacyKey for seamless migration on upgrade.
 * Returns [state, setState, isLoaded].
 */
export function useStoredState<T>(
  key: string,
  initialValue: T,
  legacyKey?: string
): [T, (value: T | ((prev: T) => T)) => void, boolean] {
  const [state, setState] = useState<T>(initialValue);
  const [isLoaded, setIsLoaded] = useState(false);
  const stateRef = useRef<T>(state);
  stateRef.current = state;
  const initialValueRef = useRef<T>(initialValue);

  const isChromeStorage =
    typeof chrome !== 'undefined' &&
    Boolean(chrome.storage) &&
    Boolean(chrome.storage.local);

  useEffect(() => {
    let isMounted = true;
    const keysToRead = legacyKey ? [key, legacyKey] : [key];

    if (isChromeStorage) {
      chrome.storage.local.get(keysToRead, (result) => {
        if (!isMounted) return;
        if (result && result[key] !== undefined) {
          setState(result[key] as T);
        } else if (legacyKey && result && result[legacyKey] !== undefined) {
          const migrated = result[legacyKey] as T;
          chrome.storage.local.set({ [key]: migrated });
          chrome.storage.local.remove(legacyKey);
          setState(migrated);
        } else {
          chrome.storage.local.set({ [key]: initialValueRef.current });
          setState(initialValueRef.current);
        }
        setIsLoaded(true);
      });
    } else {
      try {
        const item = localStorage.getItem(key);
        if (item !== null) {
          setState(JSON.parse(item) as T);
        } else if (legacyKey) {
          const legacyItem = localStorage.getItem(legacyKey);
          if (legacyItem !== null) {
            localStorage.setItem(key, legacyItem);
            localStorage.removeItem(legacyKey);
            setState(JSON.parse(legacyItem) as T);
          } else {
            localStorage.setItem(key, JSON.stringify(initialValueRef.current));
            setState(initialValueRef.current);
          }
        } else {
          localStorage.setItem(key, JSON.stringify(initialValueRef.current));
          setState(initialValueRef.current);
        }
      } catch (err) {
        console.warn(`Error reading localStorage key "${key}":`, err);
        setState(initialValueRef.current);
      }
      setIsLoaded(true);
    }

    return () => {
      isMounted = false;
    };
  }, [key, legacyKey, isChromeStorage]);

  const updateState = useCallback(
    (valueOrUpdater: T | ((prev: T) => T)) => {
      const nextValue =
        typeof valueOrUpdater === 'function'
          ? (valueOrUpdater as (prev: T) => T)(stateRef.current)
          : valueOrUpdater;

      setState(nextValue);

      if (isChromeStorage) {
        chrome.storage.local.set({ [key]: nextValue });
      } else {
        try {
          localStorage.setItem(key, JSON.stringify(nextValue));
        } catch (err) {
          console.warn(`Error writing to localStorage key "${key}":`, err);
        }
      }
    },
    [key, isChromeStorage]
  );

  return [state, updateState, isLoaded];
}
