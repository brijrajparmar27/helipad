import React, { useState, useLayoutEffect, useEffect, useRef, useCallback } from 'react';
import type { Shortcut } from '../types';

interface ContextMenuProps {
  isOpen: boolean;
  x: number;
  y: number;
  shortcut: Shortcut | null;
  onClose: () => void;
  onEdit: (shortcut: Shortcut) => void;
  onDelete: (id: string) => void;
  onCopySuccess: () => void;
}

export const ContextMenu: React.FC<ContextMenuProps> = ({
  isOpen,
  x,
  y,
  shortcut,
  onClose,
  onEdit,
  onDelete,
  onCopySuccess,
}) => {
  const menuRef = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState<{ x: number; y: number }>({ x, y });
  const [focusedIndex, setFocusedIndex] = useState<number>(-1);
  const focusedIndexRef = useRef<number>(-1);
  focusedIndexRef.current = focusedIndex;

  // Position clamping with 8px margin
  useLayoutEffect(() => {
    if (!isOpen || !menuRef.current) return;

    const rect = menuRef.current.getBoundingClientRect();
    const margin = 8;
    const maxX = window.innerWidth - rect.width - margin;
    const maxY = window.innerHeight - rect.height - margin;

    const clampedX = Math.max(margin, Math.min(x, maxX));
    const clampedY = Math.max(margin, Math.min(y, maxY));

    setPosition({ x: clampedX, y: clampedY });
    setFocusedIndex(-1);
  }, [isOpen, x, y]);

  const handleOpenInNewTab = useCallback(() => {
    if (!shortcut) return;
    window.open(shortcut.url, '_blank', 'noopener');
    onClose();
  }, [shortcut, onClose]);

  const handleCopyLink = useCallback(async () => {
    if (!shortcut) return;
    let success = false;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      try {
        await navigator.clipboard.writeText(shortcut.url);
        success = true;
      } catch {
        success = false;
      }
    }

    if (!success) {
      const el = document.createElement('textarea');
      el.value = shortcut.url;
      el.setAttribute('readonly', '');
      el.style.position = 'fixed';
      el.style.opacity = '0';
      document.body.appendChild(el);
      el.select();
      try {
        success = document.execCommand('copy');
      } catch {
        success = false;
      }
      document.body.removeChild(el);
    }

    onClose();
    onCopySuccess();
  }, [shortcut, onClose, onCopySuccess]);

  const handleEdit = useCallback(() => {
    if (!shortcut) return;
    onClose();
    onEdit(shortcut);
  }, [shortcut, onClose, onEdit]);

  const handleDelete = useCallback(() => {
    if (!shortcut) return;
    onClose();
    onDelete(shortcut.id);
  }, [shortcut, onClose, onDelete]);

  const triggerActionRef = useRef<(index: number) => void>(() => {});
  triggerActionRef.current = (index: number) => {
    switch (index) {
      case 0:
        handleOpenInNewTab();
        break;
      case 1:
        handleCopyLink();
        break;
      case 2:
        handleEdit();
        break;
      case 3:
        handleDelete();
        break;
    }
  };

  // Close & keyboard listeners without re-binding on focusedIndex changes
  useEffect(() => {
    if (!isOpen) return;

    const handleMouseDown = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        onClose();
      }
    };

    const handleContextMenu = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        onClose();
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }

      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setFocusedIndex((prev) => (prev + 1) % 4);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setFocusedIndex((prev) => (prev - 1 + 4) % 4);
      } else if (e.key === 'Enter') {
        if (focusedIndexRef.current >= 0) {
          e.preventDefault();
          triggerActionRef.current(focusedIndexRef.current);
        }
      }
    };

    const handleScroll = () => {
      onClose();
    };

    const handleBlur = () => {
      onClose();
    };

    document.addEventListener('mousedown', handleMouseDown);
    document.addEventListener('contextmenu', handleContextMenu);
    document.addEventListener('keydown', handleKeyDown);
    window.addEventListener('scroll', handleScroll, true);
    window.addEventListener('blur', handleBlur);

    return () => {
      document.removeEventListener('mousedown', handleMouseDown);
      document.removeEventListener('contextmenu', handleContextMenu);
      document.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('scroll', handleScroll, true);
      window.removeEventListener('blur', handleBlur);
    };
  }, [isOpen, onClose]);

  if (!isOpen || !shortcut) return null;

  const items = [
    { label: 'Open in new tab', action: handleOpenInNewTab },
    { label: 'Copy link', action: handleCopyLink },
    { label: 'Edit', action: handleEdit },
    { label: 'Delete', action: handleDelete },
  ];

  return (
    <div
      ref={menuRef}
      role="menu"
      aria-label="Shortcut actions"
      style={{
        left: `${position.x}px`,
        top: `${position.y}px`,
      }}
      className="fixed z-50 min-w-[168px] rounded-xl bg-black/65 backdrop-blur-2xl border border-white/18 shadow-2xl p-1 text-[13px] text-white/90 select-none animate-scale-in origin-top-left"
    >
      {items.map((item, index) => {
        const isFocused = focusedIndex === index;
        return (
          <React.Fragment key={item.label}>
            {index === 3 && (
              <div className="h-[1px] bg-white/10 my-1 mx-1.5 pointer-events-none" />
            )}
            <div
              role="menuitem"
              tabIndex={-1}
              onClick={item.action}
              onMouseEnter={() => setFocusedIndex(index)}
              className={`px-3 py-1.5 rounded-lg flex items-center justify-between cursor-pointer transition-colors duration-100 ${
                isFocused
                  ? 'bg-blue-600 text-white'
                  : 'hover:bg-blue-600 hover:text-white text-white/90'
              }`}
            >
              <span>{item.label}</span>
            </div>
          </React.Fragment>
        );
      })}
    </div>
  );
};
