import React, { useCallback } from 'react';
import type { Shortcut } from '../types';
import { FaviconImage } from './FaviconImage';

interface ShortcutTileProps {
  shortcut: Shortcut;
  isPlaceholder: boolean;
  onPointerDown: (e: React.PointerEvent, shortcut: Shortcut) => void;
  onContextMenu: (e: React.MouseEvent, shortcut: Shortcut) => void;
  onClick: (e: React.MouseEvent) => void;
  registerRef: (id: string, el: HTMLElement | null) => void;
}

const ShortcutTileComponent: React.FC<ShortcutTileProps> = ({
  shortcut,
  isPlaceholder,
  onPointerDown,
  onContextMenu,
  onClick,
  registerRef,
}) => {
  const setRef = useCallback(
    (el: HTMLElement | null) => {
      registerRef(shortcut.id, el);
    },
    [registerRef, shortcut.id]
  );

  if (isPlaceholder) {
    return (
      <div
        ref={setRef}
        style={{ width: '56px', height: '74px' }}
        className="flex flex-col items-center gap-1.5 pointer-events-none select-none"
        aria-hidden="true"
      >
        <div className="w-[50px] h-[50px] rounded-[14px] border-2 border-dashed border-white/40 bg-white/10 backdrop-blur-md shadow-inner" />
        <span className="w-[56px] text-center text-[11.5px] opacity-0">
          {shortcut.name}
        </span>
      </div>
    );
  }

  return (
    <div
      ref={setRef}
      style={{
        width: '56px',
        touchAction: 'none',
        userSelect: 'none',
      }}
      onPointerDown={(e) => onPointerDown(e, shortcut)}
      className="group flex flex-col items-center gap-1.5 cursor-grab active:cursor-grabbing select-none"
    >
      <a
        href={shortcut.url}
        onClick={onClick}
        draggable={false}
        onDragStart={(e) => {
          e.preventDefault();
          return false;
        }}
        onContextMenu={(e) => {
          e.preventDefault();
          e.stopPropagation();
          onContextMenu(e, shortcut);
        }}
        className="flex flex-col items-center gap-1.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/60 rounded-2xl no-underline pointer-events-auto select-none"
        title={shortcut.name}
      >
        {/* Snug 50x50 frosted glass icon box */}
        <div className="w-[50px] h-[50px] rounded-[14px] bg-white/15 border border-white/20 backdrop-blur-[16px] shadow-lg flex items-center justify-center transition-all duration-200 ease-out group-hover:scale-106 group-hover:brightness-110 group-active:scale-95 overflow-hidden pointer-events-none">
          <FaviconImage url={shortcut.url} name={shortcut.name} size={32} />
        </div>

        {/* Name label */}
        <span
          className="w-[56px] text-center text-[11.5px] font-medium text-white truncate tracking-tight pointer-events-none"
          style={{
            textShadow: '0 2px 12px rgba(0,0,0,0.45), 0 1px 3px rgba(0,0,0,0.3)',
          }}
        >
          {shortcut.name}
        </span>
      </a>
    </div>
  );
};

export const ShortcutTile = React.memo(ShortcutTileComponent);
