import React, { useState, useEffect, useLayoutEffect, useRef, useCallback } from 'react';
import type { Shortcut } from '../types';
import { ShortcutTile } from './ShortcutTile';
import { AddTile } from './AddTile';
import { FaviconImage } from './FaviconImage';

interface ShortcutGridProps {
  shortcuts: Shortcut[];
  isLoaded: boolean;
  onAddClick: () => void;
  onContextMenu: (e: React.MouseEvent, shortcut: Shortcut) => void;
  onReorder: (newShortcuts: Shortcut[]) => void;
}

interface DragSession {
  startX: number;
  startY: number;
  grabOffsetX: number;
  grabOffsetY: number;
  draggedId: string;
  hasMoved: boolean;
}

export const ShortcutGrid: React.FC<ShortcutGridProps> = ({
  shortcuts,
  isLoaded,
  onAddClick,
  onContextMenu,
  onReorder,
}) => {
  const [orderedShortcuts, setOrderedShortcuts] = useState<Shortcut[]>(shortcuts);
  const [draggedItem, setDraggedItem] = useState<Shortcut | null>(null);

  const orderedRef = useRef(orderedShortcuts);
  orderedRef.current = orderedShortcuts;

  const dragSessionRef = useRef<DragSession | null>(null);
  const dragPreviewRef = useRef<HTMLDivElement>(null);
  const dragPosRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const suppressClickRef = useRef(false);
  const tileRefs = useRef<Map<string, HTMLElement>>(new Map());
  const prevRectsRef = useRef<Map<string, DOMRect>>(new Map());
  const slotCentersRef = useRef<{ x: number; y: number }[]>([]);

  // Keep orderedShortcuts in sync with props when not dragging
  useEffect(() => {
    if (!dragSessionRef.current?.hasMoved) {
      setOrderedShortcuts(shortcuts);
    }
  }, [shortcuts]);

  // Position newly mounted floating drag preview without re-rendering per frame
  useLayoutEffect(() => {
    if (draggedItem && dragPreviewRef.current) {
      const { x, y } = dragPosRef.current;
      dragPreviewRef.current.style.transform = `translate3d(${x}px, ${y}px, 0) scale(1.08)`;
    }
  }, [draggedItem]);

  // FLIP animation: Smoothly glide other tiles away when positions change
  useLayoutEffect(() => {
    const prevRects = prevRectsRef.current;
    if (prevRects.size === 0) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!prefersReducedMotion) {
      tileRefs.current.forEach((el, id) => {
        if (!el) return;
        const prevRect = prevRects.get(id);
        const newRect = el.getBoundingClientRect();

        if (prevRect) {
          const dx = prevRect.left - newRect.left;
          const dy = prevRect.top - newRect.top;

          if (dx !== 0 || dy !== 0) {
            el.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;
            el.style.transition = 'none';

            requestAnimationFrame(() => {
              el.style.transition = 'transform 200ms cubic-bezier(0.2, 0, 0, 1)';
              el.style.transform = '';
            });
          }
        }
      });
    }

    const nextMap = new Map<string, DOMRect>();
    tileRefs.current.forEach((el, id) => {
      if (el) nextMap.set(id, el.getBoundingClientRect());
    });
    prevRectsRef.current = nextMap;
  }, [orderedShortcuts]);

  const handlePointerDown = useCallback((e: React.PointerEvent, shortcut: Shortcut) => {
    if (e.button !== 0) return;

    const targetEl = tileRefs.current.get(shortcut.id);
    const rect = targetEl?.getBoundingClientRect();

    const grabOffsetX = rect ? e.clientX - rect.left : 28;
    const grabOffsetY = rect ? e.clientY - rect.top : 28;

    dragSessionRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      grabOffsetX,
      grabOffsetY,
      draggedId: shortcut.id,
      hasMoved: false,
    };

    const onPointerMove = (moveEvt: PointerEvent) => {
      const session = dragSessionRef.current;
      if (!session) return;

      const dist = Math.hypot(
        moveEvt.clientX - session.startX,
        moveEvt.clientY - session.startY
      );

      if (!session.hasMoved) {
        if (dist > 4) {
          session.hasMoved = true;
          suppressClickRef.current = true;
          document.body.style.cursor = 'grabbing';
          document.body.style.userSelect = 'none';

          const centers: { x: number; y: number }[] = [];
          orderedRef.current.forEach((s) => {
            const el = tileRefs.current.get(s.id);
            if (el) {
              const r = el.getBoundingClientRect();
              centers.push({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
            }
          });
          slotCentersRef.current = centers;

          const map = new Map<string, DOMRect>();
          tileRefs.current.forEach((el, id) => {
            if (el) map.set(id, el.getBoundingClientRect());
          });
          prevRectsRef.current = map;

          dragPosRef.current = {
            x: moveEvt.clientX - session.grabOffsetX,
            y: moveEvt.clientY - session.grabOffsetY,
          };

          const item = orderedRef.current.find((s) => s.id === session.draggedId);
          if (item) setDraggedItem(item);
        } else {
          return;
        }
      }

      const nextX = moveEvt.clientX - session.grabOffsetX;
      const nextY = moveEvt.clientY - session.grabOffsetY;
      dragPosRef.current = { x: nextX, y: nextY };

      if (dragPreviewRef.current) {
        dragPreviewRef.current.style.transform = `translate3d(${nextX}px, ${nextY}px, 0) scale(1.08)`;
      }

      const centers = slotCentersRef.current;
      if (centers.length > 1) {
        let bestIndex = 0;
        let minDistance = Infinity;

        for (let i = 0; i < centers.length; i++) {
          const d = Math.hypot(
            moveEvt.clientX - centers[i].x,
            moveEvt.clientY - centers[i].y
          );
          if (d < minDistance) {
            minDistance = d;
            bestIndex = i;
          }
        }

        const currentIndex = orderedRef.current.findIndex(
          (s) => s.id === session.draggedId
        );

        if (currentIndex !== -1 && bestIndex !== currentIndex) {
          const snapshot = new Map<string, DOMRect>();
          tileRefs.current.forEach((el, id) => {
            if (el) snapshot.set(id, el.getBoundingClientRect());
          });
          prevRectsRef.current = snapshot;

          const nextList = [...orderedRef.current];
          const [moved] = nextList.splice(currentIndex, 1);
          nextList.splice(bestIndex, 0, moved);
          setOrderedShortcuts(nextList);
        }
      }
    };

    const onPointerUp = () => {
      const session = dragSessionRef.current;
      if (session && session.hasMoved) {
        onReorder(orderedRef.current);
        setTimeout(() => {
          suppressClickRef.current = false;
        }, 150);
      } else {
        suppressClickRef.current = false;
      }

      dragSessionRef.current = null;
      setDraggedItem(null);
      document.body.style.cursor = '';
      document.body.style.userSelect = '';

      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
    };

    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);
  }, [onReorder]);

  const handleTileClick = useCallback((e: React.MouseEvent) => {
    if (suppressClickRef.current) {
      e.preventDefault();
      e.stopPropagation();
    }
  }, []);

  const registerTileRef = useCallback((id: string, el: HTMLElement | null) => {
    if (el) {
      tileRefs.current.set(id, el);
    } else {
      tileRefs.current.delete(id);
    }
  }, []);

  if (!isLoaded) {
    return null;
  }

  return (
    <>
      <nav
        aria-label="Shortcuts"
        className="w-full flex flex-col items-center justify-between min-h-screen pointer-events-none p-4"
      >
        {/* Top spacer to offset the grid lower on the screen (~68-72vh) */}
        <div className="flex-[72] w-full min-h-[58vh] max-h-[72vh]" />

        {/* Snug shortcuts flex row */}
        <div className="flex flex-wrap items-center justify-center gap-3 max-w-[560px] w-full pointer-events-auto px-4 z-10">
          {orderedShortcuts.map((shortcut) => (
            <ShortcutTile
              key={shortcut.id}
              shortcut={shortcut}
              isPlaceholder={draggedItem?.id === shortcut.id}
              onPointerDown={handlePointerDown}
              onContextMenu={onContextMenu}
              onClick={handleTileClick}
              registerRef={registerTileRef}
            />
          ))}
          <AddTile onClick={onAddClick} />
        </div>

        {/* Bottom spacer to prevent overflow while keeping grid anchored lower */}
        <div className="flex-[28] w-full min-h-[32px] max-h-[72px]" />
      </nav>

      {/* Floating preview directly under cursor during drag (updated via transform for 60/120fps) */}
      {draggedItem && (
        <div
          ref={dragPreviewRef}
          className="fixed top-0 left-0 pointer-events-none z-50 select-none will-change-transform"
          style={{
            width: '56px',
          }}
        >
          <div className="flex flex-col items-center gap-1.5">
            <div className="w-[50px] h-[50px] rounded-[14px] bg-white/30 border border-white/40 backdrop-blur-[24px] shadow-2xl flex items-center justify-center ring-2 ring-white/60">
              <FaviconImage url={draggedItem.url} name={draggedItem.name} size={32} />
            </div>
            <span
              className="w-[56px] text-center text-[11.5px] font-medium text-white truncate tracking-tight"
              style={{
                textShadow: '0 2px 14px rgba(0,0,0,0.6), 0 1px 4px rgba(0,0,0,0.4)',
              }}
            >
              {draggedItem.name}
            </span>
          </div>
        </div>
      )}
    </>
  );
};
