// Local bundled fallback used automatically when offline or when remote loads fail
export const OFFLINE_WALLPAPER_URL = './offline-wallpaper.webp';

// Curated collection of 100 unique minimalist landscape photo IDs from Unsplash
const WALLPAPER_IDS: readonly string[] = [
  '1470071459604-3b5ec3a7fe05', '1511497584788-87676104235f', '1448375240586-882707db888b',
  '1518495973542-4542c06a5843', '1447752875215-b2761acb3c5d', '1542273917363-3b1817f69a2d',
  '1502082553048-f009c37129b9', '1425913397330-cf8af2ff40a1', '1473448912268-2022ce9509d8',
  '1441974231531-c6227db76b6e', '1513836279014-a89f7a76ae86', '1476820865390-c52aeebb9891',
  '1473773508845-188df298d2d1', '1465146344425-f00d5f5c8f07', '1426604966848-d7adac402bff',
  '1497436072909-60f360e1d4b1', '1506744038136-46273834b3fb', '1464822759023-fed622ff2c3b',
  '1501785888041-af3ef285b470', '1472214103451-9374bd1c798e', '1519681393784-d120267933ba',
  '1469474968028-56623f02e42e', '1486870591958-9b9d0d1dda99', '1476514525535-07fb3b4ae5f1',
  '1434394354979-a235cd36269d', '1483921020237-2ff51e8e4b22', '1519682577862-22b62b24e493',
  '1454496522488-7a8e488e8606', '1517824806704-9040b037703b', '1508873696983-2df5293cb32f',
  '1491555103944-7c647fd857e6', '1544198365-f5d60b6d8190', '1506905925346-21bda4d32df4',
  '1470770841072-f978cf4d019e', '1465056836041-7f43ac27dcb5', '1433086966358-54859d0ed716',
  '1507525428034-b723cf961d3e', '1518837695005-2083093ee35b', '1505118380757-91f5f5632de0',
  '1439405326854-014607f694d7', '1503756234508-e32369269deb', '1468581264429-2548ef9eb732',
  '1519046904884-53103b34b206', '1520454974749-611b7248ffdb', '1498654896293-37aacf113fd9',
  '1506477331477-33d5d8b3dc85', '1473116763249-2faaef81ccda', '1516815231560-8581ec405382',
  '1544551763-46a013bb70d5', '1493246507139-91e8fad9978e', '1504700610630-ac6aba3536d3',
  '1500530855697-b586d89ba3ee', '1509316975850-ff9c5deb0cd9', '1473580044384-7ba9967e16a0',
  '1469854523086-cc02fe5d8800', '1470240731273-7821a6eeb6bd', '1516214104703-d870798883c5',
  '1547234935-80c7145ec969', '1534447677768-be436bb09401', '1509023464722-18d996393ca8',
  '1494548162494-384bba4ab999', '1500382017468-9049fed747ef', '1506703719100-a0f3a48c0f86',
  '1518709268805-4e9042af9f23', '1507499739999-097706ad8914', '1538370965046-79c0d6907d47',
  '1419242902214-272b3f66ee7a', '1502134249126-9f3755a50d78', '1451187580459-43490279c0fa',
  '1531306728370-e2ebd9d7bb99', '1446776811953-b23d57bd21aa', '1517411032315-54ef2cb783bb',
  '1495616811223-4d98c6e9c869', '1475924156734-496f6cac6ec1', '1504608524841-42fe6f032b4b',
  '1470252649378-9c29740c9fa8', '1422493777033-ef7645f629c4', '1514565131-fce0801e5785',
  '1508739773434-c26b3d09e071', '1517483000871-1dbf64a6e1c6', '1491002052546-bf38f186af56',
  '1482192505345-5655af888cc4', '1516431883659-655d41c09bf9', '1517299321929-e42ee193d69b',
  '1542838132-92c53300491e', '1518241353330-0f7941c2d9b5', '1444464666168-49d633b86797',
  '1502472584811-0a2f2feb8968', '1509114397022-ed747cca3f65', '1518457607834-6e8d80c183c5',
  '1500534314209-a25ddb2bd429', '1500534623283-312aade485b7', '1470246973918-29a93221c455',
  '1490682143684-14369e18dce8', '1510784722466-f2aa9c52fed6', '1489549132488-d00b7eee80f1',
  '1492691527719-9d1e07e534b4', '1511884642898-4c92249e20b6', '1543857778-c4a1a3e0b2eb',
  '1478760329108-5c3ed9d495a0',
];

export const WALLPAPER_STORAGE_KEY = 'helipad_wallpaper';
export const WALLPAPER_INDEX_KEY = 'helipad_wallpaper_index';
const LEGACY_WALLPAPER_KEY = 'minimal_newtab_wallpaper';
const LEGACY_WALLPAPER_INDEX_KEY = 'minimal_newtab_wallpaper_index';

function getOptimalWidth(): number {
  if (typeof window === 'undefined') return 1920;
  const physicalWidth = window.screen.width * Math.min(window.devicePixelRatio || 1, 2);
  return physicalWidth > 1920 ? 2560 : 1920;
}

export function buildWallpaperUrl(index: number): string {
  const safeIndex = ((index % WALLPAPER_IDS.length) + WALLPAPER_IDS.length) % WALLPAPER_IDS.length;
  const id = WALLPAPER_IDS[safeIndex];
  return `https://images.unsplash.com/photo-${id}?w=${getOptimalWidth()}&q=80&auto=format&fit=crop`;
}

function getIndexFromUrl(url: string | null): number {
  if (!url) return -1;
  return WALLPAPER_IDS.findIndex((id) => url.includes(`photo-${id}`));
}

export function persistLoadedWallpaper(url: string, index?: number): void {
  if (url === OFFLINE_WALLPAPER_URL) return;
  try {
    localStorage.setItem(WALLPAPER_STORAGE_KEY, url);
    const resolvedIndex = index ?? getIndexFromUrl(url);
    if (resolvedIndex !== -1) {
      localStorage.setItem(WALLPAPER_INDEX_KEY, String(resolvedIndex));
    }
  } catch {
    // Ignore localStorage quota/disabled errors
  }
}

export interface WallpaperSession {
  initialUrl: string;
  targetUrl: string | null;
  targetIndex: number;
}

/**
 * Computes initial wallpaper to paint immediately (cached or bundled offline fallback)
 * and the next online wallpaper to cross-fade into once loaded.
 * Never overwrites cached wallpaper URLs before the new image finishes loading.
 */
export function getNewTabWallpaper(): WallpaperSession {
  let previousUrl: string | null = null;
  let savedIndex = -1;

  try {
    previousUrl =
      localStorage.getItem(WALLPAPER_STORAGE_KEY) ||
      localStorage.getItem(LEGACY_WALLPAPER_KEY);

    const rawIndex =
      localStorage.getItem(WALLPAPER_INDEX_KEY) ??
      localStorage.getItem(LEGACY_WALLPAPER_INDEX_KEY);

    if (rawIndex !== null) {
      const parsed = parseInt(rawIndex, 10);
      if (!Number.isNaN(parsed) && parsed >= 0) {
        savedIndex = parsed % WALLPAPER_IDS.length;
      }
    } else if (previousUrl) {
      savedIndex = getIndexFromUrl(previousUrl);
    }
  } catch {
    // Ignore localStorage errors
  }

  const isOnline = typeof navigator === 'undefined' ? true : navigator.onLine;
  const nextIndex = savedIndex >= 0 ? (savedIndex + 1) % WALLPAPER_IDS.length : 0;

  if (!isOnline) {
    return {
      initialUrl: previousUrl || OFFLINE_WALLPAPER_URL,
      targetUrl: null,
      targetIndex: savedIndex >= 0 ? savedIndex : 0,
    };
  }

  const nextUrl = buildWallpaperUrl(nextIndex);

  return {
    initialUrl: previousUrl || OFFLINE_WALLPAPER_URL,
    targetUrl: nextUrl,
    targetIndex: nextIndex,
  };
}

export function getRandomWallpaper(currentUrl?: string | null): { url: string; index: number } {
  const currentIndex = getIndexFromUrl(currentUrl ?? null);
  let index = Math.floor(Math.random() * WALLPAPER_IDS.length);
  if (WALLPAPER_IDS.length > 1 && index === currentIndex) {
    index = (index + 1) % WALLPAPER_IDS.length;
  }
  return {
    url: buildWallpaperUrl(index),
    index,
  };
}

export function getNextWallpaper(currentUrl?: string | null): { url: string; index: number } {
  const currentIndex = getIndexFromUrl(currentUrl ?? null);
  const nextIndex = currentIndex === -1 ? 0 : (currentIndex + 1) % WALLPAPER_IDS.length;
  return {
    url: buildWallpaperUrl(nextIndex),
    index: nextIndex,
  };
}
