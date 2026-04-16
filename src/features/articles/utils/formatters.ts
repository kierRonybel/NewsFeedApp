export function parseDomain(url: string): string {
  try {
    const {hostname} = new URL(url);
    return hostname.replace(/^www\./, '');
  } catch {
    return url;
  }
}

export function faviconUrl(url: string): string {
  const domain = parseDomain(url);
  return `https://www.google.com/s2/favicons?domain=${domain}&sz=64`;
}

export function relativeTime(unixSeconds: number): string {
  const now = Date.now() / 1000;
  const diff = now - unixSeconds;

  if (diff < 60) {
    return 'just now';
  }
  if (diff < 3600) {
    const m = Math.floor(diff / 60);
    return `${m}m ago`;
  }
  if (diff < 86400) {
    const h = Math.floor(diff / 3600);
    return `${h}h ago`;
  }
  const d = Math.floor(diff / 86400);
  return `${d}d ago`;
}
