import React, { useState, useCallback } from 'react';
import type { Shortcut, ContextMenuState } from './types';
import { useStoredState } from './hooks/useStoredState';
import { Wallpaper } from './components/Wallpaper';
import { Clock } from './components/Clock';
import { ShortcutGrid } from './components/ShortcutGrid';
import { ShortcutModal } from './components/ShortcutModal';
import { ContextMenu } from './components/ContextMenu';
import { Toast } from './components/Toast';

const DEFAULT_SHORTCUTS: Shortcut[] = [
  {
    id: 'github',
    name: 'GitHub',
    url: 'https://github.com',
  },
  {
    id: 'youtube',
    name: 'YouTube',
    url: 'https://www.youtube.com',
  },
  {
    id: 'gmail',
    name: 'Gmail',
    url: 'https://mail.google.com',
  },
  {
    id: 'drive',
    name: 'Google Drive',
    url: 'https://drive.google.com',
  },
];

const STORAGE_KEY = 'helipad_shortcuts';
const LEGACY_STORAGE_KEY = 'minimal_newtab_shortcuts';

export const App: React.FC = () => {
  const [shortcuts, setShortcuts, isLoaded] = useStoredState<Shortcut[]>(
    STORAGE_KEY,
    DEFAULT_SHORTCUTS,
    LEGACY_STORAGE_KEY
  );

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingShortcut, setEditingShortcut] = useState<Shortcut | null>(null);

  const [contextMenu, setContextMenu] = useState<ContextMenuState>({
    isOpen: false,
    x: 0,
    y: 0,
    shortcut: null,
  });

  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const handleOpenAddModal = useCallback(() => {
    setEditingShortcut(null);
    setIsModalOpen(true);
  }, []);

  const handleOpenEditModal = useCallback((shortcut: Shortcut) => {
    setEditingShortcut(shortcut);
    setIsModalOpen(true);
  }, []);

  const handleCloseModal = useCallback(() => {
    setIsModalOpen(false);
    setEditingShortcut(null);
  }, []);

  const handleSaveShortcut = useCallback(
    (shortcutToSave: Shortcut) => {
      setShortcuts((prev) => {
        const exists = prev.some((s) => s.id === shortcutToSave.id);
        if (exists) {
          return prev.map((s) => (s.id === shortcutToSave.id ? shortcutToSave : s));
        }
        return [...prev, shortcutToSave];
      });
    },
    [setShortcuts]
  );

  const handleDeleteShortcut = useCallback(
    (id: string) => {
      setShortcuts((prev) => prev.filter((s) => s.id !== id));
    },
    [setShortcuts]
  );

  const handleReorderShortcuts = useCallback(
    (reordered: Shortcut[]) => {
      setShortcuts(reordered);
    },
    [setShortcuts]
  );

  const handleContextMenu = useCallback(
    (e: React.MouseEvent, shortcut: Shortcut) => {
      setContextMenu({
        isOpen: true,
        x: e.clientX,
        y: e.clientY,
        shortcut,
      });
    },
    []
  );

  const handleCloseContextMenu = useCallback(() => {
    setContextMenu((prev) => ({ ...prev, isOpen: false }));
  }, []);

  const handleCopySuccess = useCallback(() => {
    setToastMessage('Link copied');
  }, []);

  const handleNotify = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  const handleDismissToast = useCallback(() => {
    setToastMessage(null);
  }, []);

  return (
    <main className="relative w-screen h-screen overflow-hidden select-none">
      {/* Background wallpaper and refresh toggle */}
      <Wallpaper onOfflineNotice={handleNotify} />

      {/* Helipad brand mark at top-left */}
      <div
        className="fixed top-[28px] left-[36px] z-10 flex items-center gap-2.5 select-none pointer-events-none"
        aria-label="Helipad"
      >
        <img
          src="./icons/icon128.png"
          alt="Helipad logo"
          className="w-7 h-7 object-contain drop-shadow-[0_2px_10px_rgba(0,0,0,0.45)]"
        />
        <span
          className="text-[15px] font-medium tracking-tight text-white/90"
          style={{
            textShadow: '0 2px 12px rgba(0,0,0,0.45), 0 1px 3px rgba(0,0,0,0.3)',
          }}
        >
          Helipad
        </span>
      </div>

      {/* Clock fixed at top-right */}
      <Clock />

      {/* Main shortcuts grid */}
      <ShortcutGrid
        shortcuts={shortcuts}
        isLoaded={isLoaded}
        onAddClick={handleOpenAddModal}
        onContextMenu={handleContextMenu}
        onReorder={handleReorderShortcuts}
      />

      {/* Add / Edit modal */}
      <ShortcutModal
        isOpen={isModalOpen}
        shortcut={editingShortcut}
        onSave={handleSaveShortcut}
        onClose={handleCloseModal}
      />

      {/* macOS-style context menu */}
      <ContextMenu
        isOpen={contextMenu.isOpen}
        x={contextMenu.x}
        y={contextMenu.y}
        shortcut={contextMenu.isOpen ? contextMenu.shortcut : null}
        onClose={handleCloseContextMenu}
        onEdit={handleOpenEditModal}
        onDelete={handleDeleteShortcut}
        onCopySuccess={handleCopySuccess}
      />

      {/* Toast notifications */}
      <Toast message={toastMessage} onDismiss={handleDismissToast} />
    </main>
  );
};

export default App;
