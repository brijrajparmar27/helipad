const GRADIENTS = [
  'linear-gradient(135deg, #6366f1, #a855f7)',
  'linear-gradient(135deg, #3b82f6, #2dd4bf)',
  'linear-gradient(135deg, #ec4899, #f43f5e)',
  'linear-gradient(135deg, #10b981, #06b6d4)',
  'linear-gradient(135deg, #f59e0b, #ef4444)',
  'linear-gradient(135deg, #8b5cf6, #ec4899)',
  'linear-gradient(135deg, #06b6d4, #3b82f6)',
  'linear-gradient(135deg, #14b8a6, #3b82f6)',
];

export function hashString(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = (hash << 5) - hash + str.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

export function getAvatarGradient(seed: string): string {
  const hash = hashString(seed.toLowerCase());
  return GRADIENTS[hash % GRADIENTS.length];
}

export function getAvatarLetter(name?: string, hostname?: string): string {
  const cleanName = (name || '').trim();
  if (cleanName) {
    return cleanName.charAt(0).toUpperCase();
  }
  const cleanHost = (hostname || '').replace(/^www\./i, '').trim();
  if (cleanHost) {
    return cleanHost.charAt(0).toUpperCase();
  }
  return '?';
}
