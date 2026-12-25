<p align="center">
  <img src="./docs/logo.png" alt="Helipad logo" width="96" height="96" />
</p>

<h1 align="center">Helipad</h1>

<p align="center">
  A clean, minimalist macOS/iOS-inspired Chrome New Tab dashboard built with React, TypeScript, and Tailwind CSS.
</p>

---

## Features

- **Curated Wallpapers with Smooth Cross-Fade** — Cycles through 100 high-resolution landscape wallpapers with adaptive resolution (`1920px` / `2560px`), off-thread image decoding, and a 600ms cross-fade transition.
- **Offline-Ready Background** — Bundles a local WebP wallpaper (`offline-wallpaper.webp`) so opening Chrome without internet never leaves a broken background, and automatically upgrades when connectivity returns.
- **Switchable Clock Typography** — Minute-aligned 12-hour clock with 5 curated Latin `.woff2` display fonts (`Syne`, `Space Grotesk`, `Cinzel`, `DM Serif Display`, and `Italiana`). Click the clock to cycle fonts.
- **Frosted-Glass Shortcuts & Drag-and-Drop** — Reorderable shortcut tiles backed by `chrome.storage.local` (with automatic `localStorage` fallback during local dev).
- **Smart Favicon Resolution** — Fetches high-res favicons with automatic fallback to site `/favicon.ico` and deterministic gradient letter avatars.
- **macOS-Style Context Menu & Modal** — Right-click any shortcut to open in a new tab, copy link, edit, or delete, with full keyboard navigation and viewport edge clamping.
- **Fast & Lightweight** — Lean Latin `.woff2`-only font bundle, zero runtime dependencies beyond React, and `prefers-reduced-motion` support.

## Screenshots

### Dashboard
![Helipad Dashboard](./docs/screenshot-dashboard.png)

### Add / Edit Shortcut Modal
![Add Shortcut Modal](./docs/screenshot-modal.png)

### Context Menu
![Shortcut Context Menu](./docs/screenshot-context-menu.png)

### Offline Fallback Mode
![Offline Mode](./docs/screenshot-offline.png)

## Installation (Chrome Extension)

1. Install dependencies and build the extension:
   ```bash
   npm install
   npm run build
   ```
2. Open `chrome://extensions` in Google Chrome.
3. Enable **Developer mode** (top-right toggle).
4. Click **Load unpacked** and select the generated `dist/` directory.
5. Open a new tab to launch **Helipad**.

## Development

```bash
# Start local dev server
npm run dev

# Typecheck and build production extension bundle into dist/
npm run build

# Preview production build
npm run preview
```

After running `npm run build`, click the **Reload** icon on the Helipad card in `chrome://extensions` to pick up changes.

## Project Structure

```text
helipad/
├─ docs/                    # README logo and screenshots
├─ public/
│  ├─ icons/                # Extension icons (16, 48, 128 PNG)
│  ├─ manifest.json         # Chrome Extension Manifest V3
│  └─ offline-wallpaper.webp# Bundled local fallback wallpaper
├─ src/
│  ├─ components/           # Clock, Wallpaper, ShortcutGrid, ShortcutTile, AddTile,
│  │                        # ShortcutModal, ContextMenu, Toast, FaviconImage
│  ├─ hooks/                # useStoredState
│  ├─ lib/                  # url, avatar, wallpapers
│  ├─ App.tsx
│  ├─ index.css
│  ├─ main.tsx
│  └─ types.ts
├─ index.html
├─ package.json
├─ tsconfig.json
└─ vite.config.ts
```
