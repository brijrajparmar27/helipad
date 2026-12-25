import React, { useState, useEffect, useRef } from 'react';
import type { Shortcut } from '../types';
import { normalizeUrl, isValidUrl, getDefaultName } from '../lib/url';
import { FaviconImage } from './FaviconImage';

interface ShortcutModalProps {
  isOpen: boolean;
  shortcut?: Shortcut | null;
  onSave: (shortcut: Shortcut) => void;
  onClose: () => void;
}

export const ShortcutModal: React.FC<ShortcutModalProps> = ({
  isOpen,
  shortcut,
  onSave,
  onClose,
}) => {
  const isEditing = Boolean(shortcut);
  const [name, setName] = useState('');
  const [url, setUrl] = useState('');
  const [debouncedUrl, setDebouncedUrl] = useState('');
  const [urlTouched, setUrlTouched] = useState(false);

  const modalRef = useRef<HTMLDivElement>(null);
  const nameInputRef = useRef<HTMLInputElement>(null);
  const prevFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      setName(shortcut?.name ?? '');
      setUrl(shortcut?.url ?? '');
      setDebouncedUrl(shortcut?.url ?? '');
      setUrlTouched(false);

      prevFocusRef.current = document.activeElement as HTMLElement | null;
      requestAnimationFrame(() => {
        nameInputRef.current?.focus();
      });
    } else {
      prevFocusRef.current?.focus();
    }
  }, [isOpen, shortcut]);

  // Debounce URL for favicon preview by ~300ms
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedUrl(url.trim());
    }, 300);

    return () => {
      clearTimeout(timer);
    };
  }, [url]);

  const isValid = isValidUrl(url);

  const handleSave = () => {
    const parsed = normalizeUrl(url);
    if (!parsed) return;

    const finalName = name.trim() || getDefaultName(parsed.url);
    const id =
      shortcut?.id ||
      (typeof crypto !== 'undefined' && crypto.randomUUID
        ? crypto.randomUUID()
        : `sc_${Date.now()}`);

    onSave({
      id,
      name: finalName,
      url: parsed.url,
    });
    onClose();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      onClose();
      return;
    }

    if (e.key === 'Enter') {
      if (isValid) {
        e.preventDefault();
        handleSave();
      }
      return;
    }

    if (e.key === 'Tab' && modalRef.current) {
      const focusables = modalRef.current.querySelectorAll<HTMLElement>(
        'button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])'
      );
      if (focusables.length === 0) return;

      const first = focusables[0];
      const last = focusables[focusables.length - 1];

      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  };

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
      onKeyDown={handleKeyDown}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-in"
    >
      <div
        ref={modalRef}
        className="w-full max-w-sm rounded-3xl bg-white/20 backdrop-blur-2xl border border-white/25 shadow-2xl p-6 text-white flex flex-col gap-5"
      >
        <div className="flex items-center gap-3">
          {/* Live favicon preview (falls back to Helipad logo before a URL is entered) */}
          <div className="w-12 h-12 rounded-2xl bg-white/20 border border-white/20 shadow-md flex items-center justify-center flex-shrink-0 overflow-hidden">
            {debouncedUrl ? (
              <FaviconImage
                url={debouncedUrl}
                name={name || 'New'}
                size={32}
              />
            ) : (
              <img
                src="./icons/icon128.png"
                alt="Helipad"
                className="w-8 h-8 object-contain"
              />
            )}
          </div>
          <div>
            <h2 id="modal-title" className="text-lg font-semibold tracking-tight text-white">
              {isEditing ? 'Edit Shortcut' : 'Add Shortcut'}
            </h2>
            <p className="text-xs text-white/70">
              {isEditing ? 'Update details below' : 'Enter link details'}
            </p>
          </div>
        </div>

        {/* Form Inputs */}
        <div className="flex flex-col gap-3.5">
          <div>
            <label htmlFor="shortcut-name" className="block text-xs font-medium text-white/80 mb-1">
              Name <span className="text-white/50">(optional)</span>
            </label>
            <input
              id="shortcut-name"
              ref={nameInputRef}
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. GitHub"
              className="w-full px-3.5 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 focus:bg-white/20 border border-white/20 focus:border-white/40 focus:outline-none text-sm text-white placeholder-white/40 transition-colors"
            />
          </div>

          <div>
            <label htmlFor="shortcut-url" className="block text-xs font-medium text-white/80 mb-1">
              URL
            </label>
            <input
              id="shortcut-url"
              type="text"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              onBlur={() => setUrlTouched(true)}
              placeholder="e.g. github.com"
              className={`w-full px-3.5 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 focus:bg-white/20 border ${
                urlTouched && !isValid && url.trim().length > 0
                  ? 'border-rose-400 focus:border-rose-300'
                  : 'border-white/20 focus:border-white/40'
              } focus:outline-none text-sm text-white placeholder-white/40 transition-colors`}
            />
            {urlTouched && !isValid && url.trim().length > 0 && (
              <p className="text-xs text-rose-300 mt-1 pl-1">
                Please enter a valid website address
              </p>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-end gap-2.5 mt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-sm font-medium text-white/80 hover:text-white bg-white/5 hover:bg-white/15 border border-white/10 active:scale-95 transition-all cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={!isValid}
            className="px-4 py-2 rounded-xl text-sm font-medium text-white bg-blue-600/90 hover:bg-blue-500 active:scale-95 border border-blue-400/30 disabled:opacity-40 disabled:cursor-not-allowed disabled:active:scale-100 transition-all shadow-md cursor-pointer"
          >
            Save
          </button>
        </div>
      </div>
    </div>
  );
};
