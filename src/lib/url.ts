export interface ParsedUrl {
  url: string;
  hostname: string;
  origin: string;
}

/**
 * Normalizes input: trims, prepends https:// if missing scheme, parses with new URL(),
 * and returns normalized url, hostname, and origin. Returns null if invalid.
 */
export function normalizeUrl(input: string): ParsedUrl | null {
  const trimmed = input.trim();
  if (!trimmed) return null;

  let candidate = trimmed;
  // If no protocol is specified, prepend https://
  if (!/^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//.test(candidate)) {
    candidate = `https://${candidate}`;
  }

  try {
    const parsed = new URL(candidate);
    // Only accept http and https protocols
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return null;
    }
    // Must have a hostname containing at least a dot or localhost
    if (!parsed.hostname || (!parsed.hostname.includes('.') && parsed.hostname !== 'localhost')) {
      return null;
    }
    return {
      url: parsed.href,
      hostname: parsed.hostname,
      origin: parsed.origin,
    };
  } catch {
    return null;
  }
}

export function isValidUrl(input: string): boolean {
  return normalizeUrl(input) !== null;
}

/**
 * Derives a clean default name from a URL if the user leaves the name blank.
 * e.g., "https://github.com/foo" -> "Github"
 */
export function getDefaultName(input: string): string {
  const parsed = normalizeUrl(input);
  if (!parsed) return '';

  const cleanHost = parsed.hostname.replace(/^www\./i, '');
  const parts = cleanHost.split('.');
  const base = parts.length > 1 ? parts.slice(0, -1).join('.') : cleanHost;
  if (!base) return cleanHost;

  return base.charAt(0).toUpperCase() + base.slice(1);
}
