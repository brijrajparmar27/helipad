export interface Shortcut {
  id: string;
  name: string;
  url: string;
}

export interface ContextMenuState {
  isOpen: boolean;
  x: number;
  y: number;
  shortcut: Shortcut | null;
}
