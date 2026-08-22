/**
 * Helper utility for handling and normalizing public media URLs (Google Drive, Dropbox, etc.)
 */

export function extractGoogleDriveId(url: string): string | null {
  if (!url) return null;
  const match = url.match(/\/file\/d\/([a-zA-Z0-9_-]+)/) ||
                url.match(/id=([a-zA-Z0-9_-]+)/) ||
                url.match(/\/d\/([a-zA-Z0-9_-]+)/);
  return match ? match[1] : null;
}

/**
 * Normalizes an external media URL so that APIs and <img>/<video> can consume it directly
 */
export function normalizeMediaUrl(url: string, type: 'image' | 'video' = 'image'): string {
  if (!url || typeof url !== 'string') return '';
  const trimmed = url.trim();

  // If it's a data URL or blob, return as is
  if (trimmed.startsWith('data:') || trimmed.startsWith('blob:')) {
    return trimmed;
  }

  // Google Drive Link
  if (trimmed.includes('drive.google.com') || trimmed.includes('docs.google.com')) {
    const fileId = extractGoogleDriveId(trimmed);
    if (fileId) {
      if (type === 'image') {
        // lh3.googleusercontent.com works reliably for public images
        return `https://lh3.googleusercontent.com/d/${fileId}`;
      }
      return `https://drive.google.com/uc?export=download&id=${fileId}`;
    }
  }

  // Dropbox Link
  if (trimmed.includes('dropbox.com')) {
    let normalized = trimmed.replace('?dl=0', '?raw=1').replace('&dl=0', '&raw=1');
    if (!normalized.includes('raw=1')) {
      normalized += normalized.includes('?') ? '&raw=1' : '?raw=1';
    }
    return normalized;
  }

  return trimmed;
}

/**
 * Checks if a string is a valid HTTP/HTTPS URL
 */
export function isValidHttpUrl(str: string): boolean {
  if (!str) return false;
  try {
    const url = new URL(str);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}
